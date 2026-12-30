// Les scènes (30/12, « crée-moi des scènes entre eux, fais-les bouger, fais-les voler dans l'espace… Fais-moi rêver ») : de petites histoires sans un mot, avec un
// début, un moment fort et une fin. Peu, mais jouées pour de vrai : chacun quitte sa place, vole la tête devant avec sa traîne de vapeur, prend la main de l'autre,
// puis rentre chez lui. Pendant ce temps, une petite lumière garde sa place et tient ses vaisseaux.
// VRAI : « confier » et « porter » sont une vraie écriture (le fichier passe de main en main jusqu'à sa bulle), « ronde » fête un chantier validé, « berceuse » va à un
// chef qui dort vraiment. « vol », « calin », « poursuite » et « boucle » sont de l'ambiance ; un vrai fichier les arrête aussitôt, et chacun rentre.
const SCENE = { s: null, dans: 9, fumee: [], avant: [], confie: -1e9 };
const TAU = Math.PI * 2,
  chez = q => (q === BON ? [BON.x0, BON.y0] : [q.px, q.py]),
  // (en scène, ils s'avancent vers nous : leurs visages se lisent)
  avance = q => 1 + 0.34 * (q.vol ? q.vol.g || 0 : 0),
  haut1 = q => (q === BON ? BON.H : (q.rr / 0.55 / 2.05) * avance(q)),
  // le milieu de son corps, à l'instant
  corps = q => (q === BON ? [BON.cx, BON.cy] : [q.px + (q.vol ? q.vol.x : 0), q.py + ((q.v ? q.v.y : 0) + 0.1) * haut1(q) + (q.vol ? q.vol.y : 0)]),
  teinte = q => (q === BON ? [0.5, 0.72, 1] : q.c),
  tourDe = x => x - TAU * Math.round(x / TAU);
// il va là : un ressort, jamais un saut. Lancé, il se couche dans le sens du vol, la tête devant ; immobile, il se redresse
function voler(q, dt) {
  const v = (q.vol = q.vol || { x: 0, y: 0, vx: 0, vy: 0, ro: 0, w: 0, loin: 0 }),
    H = haut1(q) || 1,
    [hx, hy] = chez(q),
    but = q.but,
    bx = but ? but[0] - hx : 0,
    by = but ? but[1] - hy : 0,
    o = but ? but[2] || 8 : 4.2;
  v.g = (v.g || 0) + ((q.jeu ? 1 : 0) - (v.g || 0)) * (1 - Math.exp(-dt * 2.4));
  if (v.g < 0.002) v.g = 0;
  if (!but && !v.loin && !v.ro) return;
  const n = Math.max(1, Math.ceil(dt / 0.012)),
    h = Math.min(dt, 0.1) / n;
  for (let i = 0; i < n; i++) {
    v.vx += ((bx - v.x) * o * o - v.vx * 2 * o) * h;
    v.vy += ((by - v.y) * o * o - v.vy * 2 * o) * h;
    v.x += v.vx * h;
    v.y += v.vy * h;
  }
  if (!isFinite(v.x + v.y + v.vx + v.vy + v.ro)) Object.assign(v, { x: 0, y: 0, vx: 0, vy: 0, ro: 0, w: 0 });
  const s = Math.hypot(v.vx, v.vy),
    w = doucement(s / H, 0.8, 4.2) * (q.droit === undefined ? 1 : 1 - q.droit);
  v.w += (w - v.w) * (1 - Math.exp(-dt * 7));
  const ux = (v.w * v.vx) / (s || 1),
    uy = 1 - v.w + (v.w * v.vy) / (s || 1),
    vise = Math.hypot(ux, uy) > 0.05 ? Math.atan2(-ux, uy) : v.ro;
  v.ro = tourDe(v.ro + tourDe(vise + (q.penche || 0) - v.ro) * (1 - Math.exp(-dt * 8)));
  v.loin = nette(Math.hypot(v.x, v.y) / H, 0, 9);
  if (!but && v.loin < 0.004 && s < H * 0.02 && Math.abs(v.ro) < 0.004) Object.assign(v, { x: 0, y: 0, vx: 0, vy: 0, ro: 0, w: 0, loin: 0 });
  // sa traîne de vapeur
  if (calme.matches || s / H < 1.3) return void (q.trace = null);
  const [cx, cy] = corps(q),
    // elle sort du bout de sa queue
    X = cx + Math.sin(v.ro) * H * 0.75,
    Y = cy - Math.cos(v.ro) * H * 0.75,
    T = q.trace || [X, Y],
    l = Math.hypot(X - T[0], Y - T[1]),
    pas = H * 0.085,
    m = Math.min(24, Math.floor(l / pas));
  for (let i = 1; i <= m; i++) SCENE.fumee.push({ x: T[0] + ((X - T[0]) * i) / m, y: T[1] + ((Y - T[1]) * i) / m, h: H, c: teinte(q), t: 0, f: nette((s / H - 1.3) / 2, 0.15, 1), d: Math.random() });
  if (m || !q.trace) q.trace = [X, Y];
  if (SCENE.fumee.length > 640) SCENE.fumee.splice(0, SCENE.fumee.length - 640);
}
// la main vers un point de l'écran, dans son corps à lui (qui peut être couché dans le vol)
function versLui(q, X, Y, max = 0.95) {
  const [cx, cy] = corps(q),
    H = haut1(q) || 1,
    ro = q.vol ? q.vol.ro : 0,
    dx = (X - cx) / H,
    dy = (Y - cy) / H,
    x = Math.cos(ro) * dx + Math.sin(ro) * dy,
    y = -Math.sin(ro) * dx + Math.cos(ro) * dy,
    l = Math.hypot(x, y) || 1,
    k = Math.min(1, max / l);
  return [x * k, y * k];
}
// la main du bon côté prend ce point ; l'autre reste libre
function prendre(P, q, X, Y, max) {
  const m = versLui(q, X, Y, max);
  P[m[0] > 0 ? 'd' : 'g'] = m;
}
function regarder(P, q, X, Y, ouvert = 1.12) {
  const [x, y] = versLui(q, X, Y, 1);
  P.yeux = [x * 0.12, y * 0.09, ouvert];
  P.tete = [P.tete[0] + x * 0.04, P.tete[1], P.tete[2] - x * 0.07];
}
const milieu = (a, b, k = 0.5) => ((A = corps(a), B = corps(b)) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k])(),
  aller = (q, X, Y, o) => (q.but = [X, Y, o]),
  // ils se tiennent la main, l'un et l'autre au même point
  mainDans = (P, q, o, max) => prendre(P, q, ...milieu(q, o), max),
  // les deux mains
  deuxMains = (P, q, o, e = 0.24) => {
    const [x, y] = milieu(q, o),
      [cx, cy] = corps(q),
      H = haut1(q),
      l = Math.hypot(x - cx, y - cy) || 1,
      n = [(-(y - cy) / l) * e * H, ((x - cx) / l) * e * H],
      a = versLui(q, x + n[0], y + n[1]),
      b = versLui(q, x - n[0], y - n[1]);
    (P.d = a[0] > b[0] ? a : b), (P.g = a[0] > b[0] ? b : a);
  },
  // serré contre l'autre : les bras autour, la tête posée, les yeux fermés
  serrer = (P, q, o, a, k = 1) => {
    const [x, y] = corps(o),
      [cx] = corps(q),
      s = x > cx ? 1 : -1,
      H = haut1(o);
    P.d = mele(P.d, versLui(q, x + s * H * 0.12, y + (s > 0 ? 0.08 : -0.26) * H, 0.86), k);
    P.g = mele(P.g, versLui(q, x + s * H * 0.12, y + (s > 0 ? -0.26 : 0.08) * H, 0.86), k);
    P.tete = mele(P.tete, [s * 0.1, 0.41 + Math.sin(a * 1.7) * 0.012, -s * 0.27], k);
    P.yeux = mele(P.yeux, [s * 0.05, -0.03, 0], k);
    P.clavier = P.baton = 0;
  };
// ---------------------------------------------------------------- les histoires
// chacune : dure (secondes), et joue(s, a, Z), qui dit à chaque instant où va chacun (aller) et ce qu'il fait (q.jeu, posé sur sa pose de tous les jours)
const HISTOIRES = {
  // l'invitation, la main tendue ; un grand huit dans l'espace, main dans la main ; ils tournent l'un autour de l'autre et leurs traînes font une galaxie ; un câlin ; au revoir
  vol: {
    dure: 16.5,
    joue(s, a, Z) {
      const [A, B] = s.qui,
        H = haut1(A),
        h = haut1(B),
        [ax, ay] = chez(A),
        [bx, by] = chez(B),
        ec = (H + h) * 0.45,
        sx = bx > ax ? 1 : -1;
      if (a < 2.1) {
        const k = doucement(a, 0.35, 1.5);
        aller(A, ax + (bx - ax) * 0.3 * k, ay + (by - ay) * 0.3 * k + H * 0.12 * k, 5);
        if (a > 1.1) aller(B, bx + (ax - bx) * 0.12, by + h * 0.3 * Math.abs(Math.sin((a - 1.1) * 7)), 9);
        A.jeu = P => (regarder(P, A, ...corps(B)), prendre(P, A, ...corps(B), 0.62 + 0.3 * k + Math.sin(a * 7) * 0.05), (P.baton = 0), (P.y = 0));
        B.jeu = P => (regarder(P, B, ...corps(A), 1.3), a > 1 && (prendre(P, B, ...corps(A), 0.8), (P.clavier = 0)));
        return;
      }
      if (a < 9.2) {
        // le grand huit, l'un à côté de l'autre, et ils s'échangent leur place
        const t = a - 2.1,
          k = doucement(t, 0, 1.5),
          th = s.sens * (t * 0.98 - 0.35 * Math.sin(Math.min(t, 1.6))) + (sx > 0 ? 0 : Math.PI),
          ou = q => [Z.cx + Math.sin(q) * Z.rx * 0.8, Z.cy + Z.ry * (0.12 + 0.62 * Math.sin(2 * q))],
          [x, y] = ou(th),
          [x2, y2] = ou(th + 0.02 * s.sens),
          l = Math.hypot(x2 - x, y2 - y) || 1,
          c = Math.cos(t * 1.15) * ec * (0.98 + 0.12 * Math.sin(t * 2)),
          nx = (-(y2 - y) / l) * c,
          ny = ((x2 - x) / l) * c,
          [mx, my] = milieu(A, B);
        aller(A, x + nx, y + ny, 3 + 5 * k);
        aller(B, x - nx, y - ny, 3 + 5 * k);
        const joie = Math.sin(t * 2.3) > 0.72 ? 0 : 1.15;
        A.jeu = P => (regarder(P, A, ...corps(B), 1.1), prendre(P, A, mx, my), (P[versLui(A, mx, my)[0] > 0 ? 'g' : 'd'] = [versLui(A, mx, my)[0] > 0 ? -0.72 : 0.72, -0.1 + Math.sin(t * 5) * 0.09]), (P.y = P.baton = P.clavier = 0));
        B.jeu = P => (regarder(P, B, ...corps(A), joie), prendre(P, B, mx, my), (P[versLui(B, mx, my)[0] > 0 ? 'g' : 'd'] = [versLui(B, mx, my)[0] > 0 ? -0.74 : 0.74, -0.05 + Math.sin(t * 5 + 1) * 0.12]), (P.y = P.clavier = 0));
        return;
      }
      if (a < 14.3) {
        // le moment fort : face à face, les deux mains, ils tournent de plus en plus vite, puis se serrent et la lumière respire
        const t = a - 9.2,
          v = doucement(t, 0.3, 1.3) * (1 - doucement(t, 2.1, 3)),
          x = Z.cx,
          y = Z.cy + Z.ry * 0.2;
        if (s.th === undefined) ((p = corps(A), q = corps(B)) => (s.th = Math.atan2(p[1] - q[1], p[0] - q[0])))(), (s.a0 = a);
        s.th += (a - s.a0) * s.sens * (0.9 + 6.2 * v) * (1 - doucement(t, 2.6, 3.1));
        s.a0 = a;
        const serre = doucement(t, 2.6, 3.3),
          // pour le câlin, côte à côte
          q = serre > 0 ? (s.fin = s.fin === undefined ? Math.cos(s.th) >= 0 : s.fin) : 0,
          an = serre > 0 ? s.th + tourDe((q ? 0 : Math.PI) - s.th) * serre : s.th,
          r = (H + h) * (0.52 + 0.26 * v - 0.11 * serre);
        aller(A, x + (Math.cos(an) * r * h) / (H + h) * 1.15, y + (Math.sin(an) * r * h) / (H + h) * 1.15, 11);
        aller(B, x - (Math.cos(an) * r * H) / (H + h) * 1.15, y - (Math.sin(an) * r * H) / (H + h) * 1.15, 11);
        A.droit = B.droit = 1;
        // ils se penchent en arrière dans la valse
        A.penche = Math.cos(an) * -0.34 * v;
        B.penche = Math.cos(an) * 0.34 * v;
        s.lueur = [x, y, serre * (1 - doucement(t, 4.5, 5.1))];
        A.jeu = P => (serre < 0.5 ? (regarder(P, A, ...corps(B), 1.1), deuxMains(P, A, B)) : serrer(P, A, B, a), (P.y = P.baton = P.clavier = 0));
        B.jeu = P => (serre < 0.5 ? (regarder(P, B, ...corps(A), v > 0.6 ? 0 : 1.2), deuxMains(P, B, A)) : serrer(P, B, A, a + 0.4), (P.y = P.clavier = 0));
        return;
      }
      // chacun rentre ; un dernier regard, un signe
      auRevoir(A, B, a - 14.3);
      auRevoir(B, A, a - 14.3);
    }
  },
  // il vient, il serre l'autre dans ses bras, ils se balancent ; leurs lumières se mêlent ; un front contre l'autre, et il repart
  calin: {
    dure: 9.4,
    joue(s, a) {
      const [A, B] = s.qui,
        H = haut1(A),
        h = haut1(B),
        [bx, by] = chez(B),
        [ax] = chez(A),
        c = (s.cote = s.cote || (ax > bx ? 1 : -1)),
        k = doucement(a, 1.5, 2.5) * (1 - doucement(a, 6.9, 7.6)),
        bal = Math.sin((a - 2) * 1.9) * 0.09 * k,
        r = (H + h) * (0.56 - 0.1 * k);
      if (a > 0.5 && a < 7.9) aller(A, bx + c * r * 0.86 + bal * h, by + h * 0.1, a < 1.8 ? 4.4 : 7);
      if (a > 1 && a < 7.9) aller(B, bx - c * r * 0.14 + bal * h, by + h * 0.03, 7);
      A.droit = B.droit = k > 0.1 ? 1 : undefined;
      A.penche = B.penche = -bal * 1.3;
      s.lueur = [bx + c * r * 0.4, by + h * 0.1, k];
      const front = doucement(a, 6.6, 7) * (1 - doucement(a, 7.7, 8.1));
      A.jeu = P => {
        regarder(P, A, ...corps(B));
        // il ouvre les bras en arrivant
        const o = doucement(a, 0.2, 0.9) * (1 - doucement(a, 7.4, 8.2));
        P.d = mele(P.d, [0.66, 0.2], o);
        P.g = mele(P.g, [-0.66, 0.2], o);
        P.baton *= 1 - o;
        P.y *= 1 - o;
        if (k > 0) serrer(P, A, B, a, k);
        if (front > 0) (P.tete[0] = -c * 0.12 * front), (P.yeux[2] *= 1 - front);
        if (a > 8.2) prendre(P, A, ...corps(B), 0.8);
      };
      B.jeu = P => {
        regarder(P, B, ...corps(A), 1.3);
        const o = doucement(a, 0.9, 1.5) * (1 - doucement(a, 7.4, 8.2));
        P.d = mele(P.d, [0.62, 0.24], o);
        P.g = mele(P.g, [-0.62, 0.24], o);
        P.y *= 1 - o;
        P.clavier *= 1 - o;
        if (k > 0) serrer(P, B, A, a + 0.3, k);
        if (front > 0) (P.tete[0] = c * 0.12 * front), (P.yeux[2] *= 1 - front);
        if (a > 8.2) P.d = [0.6 + Math.sin(a * 11) * 0.12, 0.54];
      };
    }
  },
  // un chef dort pour de vrai : Synapse arrive sans bruit, le couvre d'un voile de vapeur, lui caresse la tête, et s'en va sans le réveiller
  berceuse: {
    dure: 11,
    joue(s, a) {
      const [A, B] = s.qui,
        H = haut1(A),
        h = haut1(B),
        [bx, by] = chez(B),
        [ax] = chez(A),
        c = (s.cote = s.cote || (ax > bx ? 1 : -1)),
        [Bx, By] = corps(B),
        voile = doucement(a, 2.4, 4),
        main = doucement(a, 4.2, 4.8) * (1 - doucement(a, 8.3, 8.9)),
        x = bx + c * (H * 0.62 + h * 0.34),
        y = by + h * 0.34;
      if (a > 0.3 && a < 8.9) aller(A, x, y + Math.sin(a * 1.2) * H * 0.03, 2.9);
      A.droit = 1;
      A.penche = c * 0.16 * doucement(a, 1.6, 2.6) * (1 - doucement(a, 8.4, 9));
      // le voile : il se pose, monte et descend avec son souffle
      s.voile = [Bx, By - h * 0.36, h, voile * (1 - doucement(a, 9.6, 10.9)), c, 1 - voile];
      A.jeu = P => {
        regarder(P, A, Bx, By + h * 0.2, 0.85 - 0.5 * main);
        P.y = P.baton = P.clavier = 0;
        if (a < 4.1 && a > 1.8) {
          const k = doucement(a, 1.8, 2.5),
            y = By + h * (0.75 - 1.05 * voile);
          P.d = mele(P.d, versLui(A, Bx + h * 0.45, y), k);
          P.g = mele(P.g, versLui(A, Bx - h * 0.45, y), k);
        }
        // la caresse : du front vers la joue, quatre fois
        if (main > 0) {
          const q = (a - 4.4) * 1.05,
            f = q - Math.floor(q),
            m = f < 0.68 ? doucement(f, 0, 0.68) : 1 - doucement(f, 0.68, 1);
          P[-c > 0 ? 'd' : 'g'] = mele(P[-c > 0 ? 'd' : 'g'], versLui(A, Bx + c * h * (0.04 + 0.42 * m), By + h * (0.78 - 0.3 * m)), main);
          P[-c > 0 ? 'g' : 'd'] = [c * 0.2, -0.1];
        }
        // sur la pointe des pieds, un doigt devant la bouche
        if (a > 9) P[-c > 0 ? 'd' : 'g'] = mele([-c * 0.1, 0.16], P[-c > 0 ? 'd' : 'g'], doucement(a, 10, 10.8));
      };
      // il sourit en dormant, la tête vers la main
      B.jeu = P => main > 0 && ((P.tete[2] = mele([P.tete[2]], [-c * 0.24], main)[0]), (P.tete[0] += c * 0.05 * main));
    }
  },
  // un chantier vient d'être validé : tous se donnent la main autour de Synapse, la lumière monte, elle éclate, et tout le monde se serre
  ronde: {
    dure: 14,
    joue(s, a, Z) {
      const L = s.qui.filter(q => q !== BON),
        n = L.length,
        H = BON.H,
        h = Math.max(...L.map(haut1)),
        k = doucement(a, 0.2, 1.9),
        serre = doucement(a, 8.7, 9.7) * (1 - doucement(a, 11.6, 12)),
        r = Math.min(Z.rx - h * 0.4, Math.max(H * 1.75, (h * 1.5 * n) / TAU)) * (1 - 0.13 * Math.sin(a * 3.1) * doucement(a, 2, 3)) * (1 - serre) + serre * (H * 0.6 + h * 0.46),
        mont = doucement(a, 3, 7.6) * (1 - doucement(a, 7.8, 8.4)),
        ici = a < 12.1;
      s.th = (s.th === undefined ? Math.atan2(chez(L[0])[1] - Z.cy, chez(L[0])[0] - Z.cx) : s.th) + (a - (s.a0 || 0)) * s.sens * (0.35 + 1.5 * mont) * (1 - serre);
      s.a0 = a;
      if (ici) aller(BON, Z.cx, Z.cy + H * 0.25 * mont + (a > 7.8 && a < 8.7 ? Math.sin(((a - 7.8) / 0.9) * Math.PI) * H * 0.5 : 0), 5);
      BON.droit = 1;
      BON.plein = 0.75 * mont;
      s.lueur = [Z.cx, Z.cy, Math.max(mont * 0.8, serre)];
      if (a > 7.8 && !s.eclate) (s.eclate = 1), eclore(s, Z.cx, Z.cy + H * 0.2, L);
      BON.jeu = P => {
        P.baton = P.clavier = 0;
        const m = Math.sin(a * 4) * 0.05;
        P.d = mele([0.5, 0.1 + m], [0.52, 0.8 + m], mont);
        P.g = mele([-0.5, 0.1 + m], [-0.52, 0.8 + m], mont);
        P.yeux = [0, 0.03, serre > 0.3 || mont > 0.75 ? 0 : 1.1];
        P.tete[2] = Math.sin(a * 2.6) * 0.1;
        if (serre > 0) (P.d = mele(P.d, [0.8, -0.05], serre)), (P.g = mele(P.g, [-0.8, -0.05], serre));
        P.y = 0;
      };
      L.forEach((q, i) => {
        const an = s.th + (i / n) * TAU,
          x = Z.cx + Math.cos(an) * r,
          y = Z.cy + Math.sin(an) * r * (0.92 - 0.2 * serre),
          saut = a > 7.7 && a < 8.7 ? Math.sin(((a - 7.7) / 1) * Math.PI) * h * 0.5 : 0;
        if (ici) aller(q, x, y + saut, 2.6 + 5 * k);
        q.droit = k > 0.8 ? 1 : 0.3;
        // penchés vers le milieu
        q.penche = Math.cos(an) * 0.16 * k * (1 - serre);
        const g = L[(i + 1) % n],
          d = L[(i + n - 1) % n];
        q.jeu = P => {
          regarder(P, q, ...corps(BON), mont > 0.55 || saut ? 0 : 1.15);
          P.y = P.clavier = 0;
          if (!ici) return void (P.d = [0.62 + Math.sin(a * 11 + i) * 0.13, 0.56]);
          if (serre > 0.4) return serrer(P, q, BON, a + i, 1);
          if (saut) return void ((P.d = [0.5, 0.66]), (P.g = [-0.5, 0.66]));
          if (n > 2) {
            const u = versLui(q, ...milieu(q, g)),
              w = versLui(q, ...milieu(q, d));
            (P.d = mele(P.d, u[0] > w[0] ? u : w, k)), (P.g = mele(P.g, u[0] > w[0] ? w : u, k));
          } else {
            // deux chefs, ou un seul : ils donnent aussi la main à Synapse
            prendre(P, q, ...milieu(q, BON), 0.9 * k + 0.1);
          }
        };
      });
    }
  },
  // deux chefs se courent après autour de Synapse, qui les suit des yeux ; l'un se retourne, et la poursuite finit dans ses bras
  poursuite: {
    dure: 11.5,
    joue(s, a, Z) {
      const [A, B] = s.qui,
        h = (haut1(A) + haut1(B)) / 2,
        [cx, cy] = [BON.x0, BON.y0],
        [ax, ay] = chez(A),
        t = a - 0.9,
        R = Math.min(Z.rx - h * 0.4, BON.H * 1.75),
        lui = q => (BON.jeu = P => (regarder(P, BON, ...corps(q)), (P.yeux[2] = Math.sin(a * 2) > 0.6 ? 0 : 1.1)));
      if (s.th === undefined) s.th = Math.atan2(ay - cy, ax - cx);
      if (a < 0.9) {
        // une petite tape, et il file
        A.jeu = P => (regarder(P, A, ...corps(B), 1.3), prendre(P, A, ...corps(B), 0.85));
        B.jeu = P => regarder(P, B, ...corps(A), 1.35);
        return;
      }
      if (a < 7.4) {
        const u = 1.75 * t - 0.35 * Math.sin(t * 1.4),
          tour = (q, d, m) => {
            const an = s.th + s.sens * (u - d);
            aller(q, cx + Math.cos(an) * R * (1 + 0.12 * Math.sin(an * 3 + m)), cy + Math.sin(an) * R * (1.02 + 0.14 * Math.cos(an * 2 + m)), 3 + 4 * doucement(t, 0, 1.2));
          };
        // il gagne du terrain, tour après tour
        tour(A, 0, 0);
        tour(B, 1.45 - 0.75 * doucement(t, 1.5, 6), 1);
        A.jeu = P => (Math.sin(t * 2.1) > 0.3 && regarder(P, A, ...corps(B), 0), (P.d = [0.5, -0.45 + Math.sin(t * 13) * 0.08]), (P.g = [-0.5, -0.45 - Math.sin(t * 13) * 0.08]), (P.y = P.clavier = 0));
        B.jeu = P => (regarder(P, B, ...corps(A), 1.25), (P.d = versLui(B, ...corps(A), 0.9)), (P.g = [-0.34, 0.55]), (P.y = P.clavier = 0));
        lui(A);
        return;
      }
      if (a < 10.3) {
        const q = a - 7.4,
          k = doucement(q, 0.2, 0.8) * (1 - doucement(q, 2.4, 2.9)),
          an = s.th + s.sens * (1.75 * 6.5 - 0.35 * Math.sin(6.5 * 1.4)),
          x = cx + Math.cos(an) * R,
          y = cy + Math.sin(an) * R,
          bal = Math.sin(q * 3) * 0.1 * k,
          e = h * (0.56 - 0.1 * k),
          c = Math.sin(an) * s.sens > 0 ? 1 : -1;
        aller(A, x - c * e + bal * h, y, 7);
        aller(B, x + c * e + bal * h, y, 7);
        A.droit = B.droit = 1;
        A.penche = B.penche = -bal * 1.4;
        s.lueur = [x, y, k * 0.8];
        A.jeu = P => (serrer(P, A, B, a, k), (P.y = P.clavier = 0), (P.tete[1] += Math.sin(q * 15) * 0.02 * (1 - doucement(q, 1, 1.6))));
        B.jeu = P => (serrer(P, B, A, a, k), (P.y = P.clavier = 0));
        return void lui(A);
      }
      auRevoir(A, B, a - 10.3);
      auRevoir(B, A, a - 10.3);
    }
  },
  // personne d'autre n'est là : il danse tout seul dans l'espace, une grande boucle, une vrille, et revient s'asseoir dans sa lumière
  boucle: {
    dure: 9,
    joue(s, a, Z) {
      const H = BON.H,
        [x, y] = chez(BON),
        t = a - 0.8;
      if (a < 0.8) {
        aller(BON, x, y - H * 0.3 * doucement(a, 0, 0.7), 8);
        BON.jeu = P => ((P.d = [0.3, -0.5]), (P.g = [-0.3, -0.5]), (P.yeux = [0, 0.1, 1.1]), (P.baton = 0));
        return;
      }
      if (a < 7) {
        const u = doucement(t, 0, 6.2),
          th = u * TAU * 2 * s.sens,
          r = Math.sin(u * Math.PI);
        aller(BON, x + Math.sin(th) * Z.rx * 0.78 * Math.min(1, r * 1.5), y + (1 - Math.cos(th * 0.5)) * Z.ry * 0.36 * Math.min(1, r * 1.6) - Math.sin(th * 1.5) * Z.ry * 0.16 * r, 7);
        const bras = Math.sin(t * 2.4);
        BON.jeu = P => ((P.d = [0.72, 0.05 + bras * 0.2]), (P.g = [-0.72, 0.05 - bras * 0.2]), (P.yeux = [0, 0.04, Math.sin(t * 1.3) > 0.5 ? 0 : 1.05]), (P.y = P.baton = 0));
        return;
      }
      const k = 1 - doucement(a, 8.2, 9);
      BON.jeu = P => ((P.d = mele(P.d, [0.26, -0.12], k)), (P.g = mele(P.g, [-0.26, -0.12], k)), (P.yeux[2] *= 1 - k));
    }
  },
  // VRAI : le fichier qu'il vient d'écrire naît dans ses mains, il le confie à son chef, qui le serre contre lui et l'emporte à sa bulle
  confier: {
    dure: 7.6,
    vrai: 1,
    joue(s, a) {
      const [A, B] = s.qui,
        H = haut1(A),
        h = haut1(B),
        [ax, ay] = chez(A),
        [bx, by] = chez(B),
        l = Math.hypot(bx - ax, by - ay) || 1,
        ux = (bx - ax) / l,
        uy = (by - ay) / l,
        c = Math.abs(ux) > 0.35 ? Math.sign(ux) : s.sens,
        // ils se retrouvent côte à côte, entre leurs deux places
        rx = ax + ux * H * 0.55 + c * (H * 0.55 + h * 0.5),
        ry = ay + uy * H * 0.7,
        [Ax, Ay] = corps(A),
        [Bx, By] = corps(B),
        don = doucement(a, 1.75, 2.35),
        [tx, ty] = boutDe(s.e),
        part = doucement(a, 2.75, 4.9),
        f = freine(a, 0.1, 1);
      if (a > 0.5 && a < 2.7) aller(B, rx, ry, 5.5);
      if (a > 1.3 && a < 2.6) aller(A, ax + ux * H * 0.35, ay + uy * H * 0.35, 6);
      if (a >= 2.7 && a < 5.5) {
        // il vole jusqu'à la bulle, par une belle courbe, et s'arrête juste avant
        const d = Math.hypot(tx - rx, ty - ry) || 1,
          e = Math.max(0, d - h * 0.75) / d,
          q = part * e,
          arc = Math.sin(part * Math.PI) * d * 0.2 * s.sens;
        aller(B, rx + (tx - rx) * q - ((ty - ry) / d) * arc, ry + (ty - ry) * q + ((tx - rx) / d) * arc, 8);
      }
      // la bulle : au creux de ses mains, puis dans les siennes, puis dans l'arbre
      const m1 = [Ax + c * H * 0.42 * don, Ay - H * 0.2 + H * 0.16 * don],
        // contre son ventre, puis au bout de ses bras, devant lui : son visage reste libre
        ro = B.vol ? B.vol.ro : 0,
        devant = mele([Bx - c * h * 0.08, By - h * 0.3], [Bx - Math.sin(ro) * h * 1.02, By + Math.cos(ro) * h * 1.02], doucement(a, 2.6, 3.2)),
        pose = vite(a, 4.95, 5.35);
      let o = mele(m1, devant, doucement(a, 2.05, 2.6));
      if (pose > 0) o = mele(devant, [tx, ty], pose);
      s.balle = pose < 1 ? [o[0], o[1], H * (0.44 - 0.08 * don) * f * (1 - 0.45 * pose)] : null;
      if (pose >= 1) poserFichier(s);
      A.jeu = P => {
        P.baton = P.clavier = 0;
        if (a < 2.5) {
          const [x, y] = o,
            e = H * (0.2 + 0.05 * Math.sin(a * 6));
          (P.d = versLui(A, x + e, y - H * 0.1)), (P.g = versLui(A, x - e, y - H * 0.1));
          a < 1.1 ? (P.yeux = [0, -0.07, 0.75]) : regarder(P, A, Bx, By);
          P.tete[1] -= 0.03 * (1 - don);
        } else {
          regarder(P, A, Bx, By);
          if (a < 4) prendre(P, A, Bx, By, 0.62 + Math.sin(a * 9) * 0.1);
        }
      };
      B.jeu = P => {
        P.clavier = P.y = 0;
        if (a < 1.75) return regarder(P, B, o[0], o[1], 1.3), a > 0.9 && ((P.d = [0.5, 0.05]), (P.g = [-0.5, 0.05]));
        if (a < 5.3) {
          const [x, y] = o,
            [X, Y] = versLui(B, x, y, 1);
          (P.d = [X + 0.2, Y - 0.1]), (P.g = [X - 0.2, Y - 0.1]);
          // il le serre contre lui avant de partir
          part < 0.1 && a > 2.3 ? ((P.yeux = [0, -0.05, 0]), (P.tete[2] = Math.sin(a * 5) * 0.1)) : regarder(P, B, tx, ty, 1.2);
          return;
        }
        // c'est fait : les deux bras en l'air
        a < 6.3 ? ((P.d = [0.46, 0.64]), (P.g = [-0.46, 0.64]), (P.yeux[2] = 0)) : prendre(P, B, Ax, Ay, 0.8);
      };
    }
  },
  // VRAI : plusieurs fichiers d'un coup, ou un gros : trop lourd pour un seul, ils le portent à deux jusqu'à sa bulle, puis se tapent dans la main
  porter: {
    dure: 8.4,
    vrai: 1,
    joue(s, a) {
      const [A, B] = s.qui,
        H = haut1(A),
        h = haut1(B),
        [ax, ay] = chez(A),
        [bx, by] = chez(B),
        [tx, ty] = boutDe(s.e),
        l = Math.hypot(bx - ax, by - ay) || 1,
        dx = (bx - ax) / l,
        dy = (by - ay) / l,
        c = Math.abs(dx) > 0.35 ? Math.sign(dx) : s.sens,
        mx = ax + dx * H * 0.4,
        my = ay + dy * H * 0.7 + H * 0.2,
        f = freine(a, 0.1, 1.2),
        leve = doucement(a, 1.8, 2.6),
        part = doucement(a, 2.6, 5.2),
        d = Math.hypot(tx - mx, ty - my) || 1,
        e = Math.max(0, d - H * 0.7) / d,
        arc = Math.sin(part * Math.PI) * d * 0.16 * s.sens,
        // il pèse : il tangue, et eux aussi
        X = mx + (tx - mx) * part * e - ((ty - my) / d) * arc,
        Y = my + (ty - my) * part * e + ((tx - mx) / d) * arc - H * 0.25 * (1 - leve) + Math.sin(a * 4.2) * H * 0.05 * leve,
        g = H * 0.36 * f,
        pose = vite(a, 5.4, 5.8),
        libre = a > 5.85,
        r = g + (H + h) * 0.2;
      if (!libre) {
        if (a > 1) aller(A, X - c * (r + H * 0.16), Y - H * 0.1, 7);
        if (a > 0.4) aller(B, X + c * (r + h * 0.16), Y - h * 0.08, a < 1.6 ? 5 : 7);
        A.droit = B.droit = 0.72;
        A.penche = c * 0.12 * leve;
        B.penche = -c * 0.12 * leve;
      } else if (a < 7.1) {
        // ils se retrouvent et se tapent dans la main
        const [x, y] = [tx + (mx - tx) * (H / d) * 1.1, ty + (my - ty) * (H / d) * 1.1],
          k = doucement(a, 5.9, 6.4);
        aller(A, x - c * (H + h) * (0.62 - 0.16 * k), y + H * 0.2 * k, 7);
        aller(B, x + c * (H + h) * (0.62 - 0.16 * k), y + H * 0.2 * k, 7);
        A.droit = B.droit = 1;
        if (a > 6.45 && !s.tape) ((s.tape = 1), eclore(s, ...((q = milieu(A, B)) => [q[0], q[1] + H * 0.35])(), [B], 14));
      }
      // la bulle naît chez Synapse, grandit, puis se pose entre eux
      // (elle tient à leurs mains, pas à la courbe : en plein vol, elle ne les devance pas)
      const mi = milieu(A, B, 0.52),
        o = mele(mele([corps(A)[0], corps(A)[1] - H * 0.1], [mi[0], mi[1] - H * 0.12], doucement(a, 1.1, 1.9)), [tx, ty], pose);
      s.balle = pose < 1 ? [o[0], o[1], g * 2 * (1 - 0.6 * pose)] : null;
      if (pose >= 1) poserFichier(s);
      const jeu = (q, o2, si) => P => {
        P.baton = P.clavier = P.y = 0;
        if (a < 5.5) {
          if (q === B && a < 1.2) return regarder(P, q, ...o, 1.35);
          // une main dessous, une main sur le côté
          const w = versLui(q, o[0] - si * g * 0.72, o[1] + g * 0.35, 1),
            z = versLui(q, o[0] - si * g * 0.5, o[1] - g * 0.8, 1);
          (P.d = w[0] > z[0] ? w : z), (P.g = w[0] > z[0] ? z : w);
          part > 0 && part < 0.75 ? regarder(P, q, tx, ty, 0.95) : regarder(P, q, ...corps(o2), 1.1);
          return;
        }
        if (a < 7.1) {
          const [x, y] = milieu(q, o2);
          regarder(P, q, ...corps(o2), a > 6.4 ? 0 : 1.2);
          if (a > 5.9) prendre(P, q, x, y + H * 0.42 * doucement(a, 5.9, 6.4), 0.98);
          return;
        }
        prendre(P, q, ...corps(o2), 0.8);
      };
      A.jeu = jeu(A, B, c);
      B.jeu = jeu(B, A, -c);
    }
  }
};
// il rentre chez lui, se retourne, et fait signe
function auRevoir(q, o, t) {
  q.jeu = P => {
    if (t < 0.7) return regarder(P, q, ...corps(o)), prendre(P, q, ...corps(o), 0.95);
    regarder(P, q, ...corps(o), 1.15);
    if (t < 2.1) (P.d = [0.6 + Math.sin(t * 11) * 0.13, 0.55]), (P.baton = P.clavier = 0);
  };
}
// là où va le fichier : la bulle visée, ou la dernière de sa branche encore à l'écran
function boutDe(e) {
  const W = LUM.toile || [innerWidth * LUM.dpr, innerHeight * LUM.dpr],
    L = e.route.filter(p => p.niv > 0 && p.px > 20 && p.py > 20 && p.px < W[0] - 20 && p.py < W[1] - 20),
    p = L[L.length - 1] || e.route[0];
  return [p.px, p.py, p];
}
function poserFichier(s) {
  if (s.pose) return;
  s.pose = 1;
  // sa bulle l'avale, et dit son nom
  for (const p of s.e.route) if (p.fil) p.fil.l = p.fil.feu = 1;
  if (ARB.N.includes(s.e.route[s.e.route.length - 1]) && s.e.fin) s.e.fin();
}
// de la lumière qui s'ouvre, comme une fleur, aux couleurs de ceux qui sont là
function eclore(s, x, y, L, n = 54) {
  if (calme.matches) return;
  s.fleur = s.fleur || [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + Math.random() * 0.1;
    s.fleur.push({ x, y, a, r: (0.55 + (i % 3) * 0.22) * (n > 20 ? 1 : 0.32), k: 0, v: 0.42 + (i % 3) * 0.05 + Math.random() * 0.05, c: teinte(L[i % L.length]) });
  }
}
// ---------------------------------------------------------------- la régie
function jouerScene(nom, qui, o) {
  finirScene();
  const s = (SCENE.s = { nom, qui, a: 0, h: HISTOIRES[nom], sens: Math.random() < 0.5 ? -1 : 1, ...o });
  for (const q of qui) q.geste = null;
  SCENE.avant = [nom, ...SCENE.avant].slice(0, 2);
  // pour les tests : ce qui se joue
  $('#dicmur').classList.add('scene');
  $('#sphere').dataset.scene = nom;
  $('#sphere').dataset.scenes = (($('#sphere').dataset.scenes || '') + ' ' + nom).slice(-200);
  return s;
}
function finirScene() {
  const s = SCENE.s;
  if (!s) return;
  SCENE.s = null;
  // un vrai fichier en route n'est jamais perdu
  if (s.h.vrai) poserFichier(s);
  for (const q of s.qui.concat(BON)) q.but = q.jeu = q.droit = q.penche = undefined;
  SCENE.reste = s.fleur;
  $('#dicmur').classList.remove('scene');
  $('#sphere').dataset.scene = '';
  SCENE.dans = 16 + Math.random() * 20;
}
// le vrai travail passe avant l'ambiance : qui est concerné rentre tout de suite
function laisserPlace(route) {
  const s = SCENE.s;
  if (s && !s.h.vrai && (s.qui.includes(BON) || s.qui.some(q => route.includes(q)))) finirScene();
}
// un vrai fichier part (6-vaisseaux.js, eclair) : de temps en temps, c'est de la main à la main. Rend vrai si la scène s'en charge
function confierFichier(e) {
  const p = e.route[0] && [...e.route].reverse().find(q => q.niv === 0 && !q.sc),
    t = performance.now(),
    libre = regieLibre();
  laisserPlace(e.route);
  if (!p || !e.dit || SCENE.s || !libre || t - SCENE.confie < 38000 || BON.envoi || p.voir < 0.9 || e.route.length < 2 || (p.vol && p.vol.loin > 0.3) || (BON.vol && BON.vol.loin > 0.3)) return false;
  SCENE.confie = t;
  const g = e.route[e.route.length - 1].g,
    lourd = (g && g.file && g.file.length > 1) || SCENE.der === 'confier';
  SCENE.der = lourd ? 'porter' : 'confier';
  jouerScene(SCENE.der, [BON, p], { e });
  // ceux qui suivent attendent qu'il ait les mains libres
  BON.libre = t / 1000 + (lourd ? 6.4 : 3);
  return true;
}
const regieLibre = () => !calme.matches && !CC.pack && !ARB.chemin.length && !!ARB.zone && VUE.z < 1.35 && VUE.z > 0.6 && LUM.intro > 0.95 && !$('#suivi').classList.contains('ouvert') && !document.hidden;
function choisirScene() {
  const L = ARB.projets.filter(p => p.car && !p.sc && p.voir > 0.9 && p.etat !== 'attend' && p.etat !== 'sent' && p !== SCENE.doigt),
    S = BON.etat !== 'attend' && BON.etat !== 'dirige' && SCENE.doigt !== BON,
    // ceux dont on voit la place
    dedans = L.filter(p => p.px > 0 && p.px < LUM.toile[0] && p.py > 0 && p.py < LUM.toile[1]),
    dort = dedans.filter(p => p.etat === 'dort'),
    debout = dedans.filter(p => p.etat !== 'dort'),
    calmes = debout.filter(p => p.etat === 'calme'),
    joueurs = calmes.length > 1 ? calmes : dedans.filter(p => p.etat !== 'travaille'),
    C = [];
  // tout le monde dort (la nuit, le dimanche) : il vient quand même en réveiller un, et le recouche
  if (S && dedans.length) C.push('vol', 'calin');
  if (S && debout.length) C.push('vol');
  if (S && dort.length) C.push('berceuse');
  if (joueurs.length > 1 && S) C.push('poursuite');
  if (joueurs.length > 1) C.push('amis');
  if (S && !dedans.length) C.push('boucle');
  const N = C.filter(n => !SCENE.avant.includes(n)),
    n = tirer1(N.length ? N : C);
  if (!n) return;
  // celui qui n'est pas venu depuis longtemps passe devant
  const tour = L => [...L].sort((a, b) => (a.scene || 0) - (b.scene || 0) || Math.random() - 0.5),
    pris = q => ((q.scene = performance.now()), q);
  if (n === 'boucle') return jouerScene(n, [BON]);
  if (n === 'berceuse') return jouerScene(n, [BON, pris(tour(dort)[0])]);
  if (n === 'poursuite') return jouerScene(n, tour(joueurs).slice(0, 2).map(pris));
  if (n === 'amis') return jouerScene('calin', tour(joueurs).slice(0, 2).map(pris)), (SCENE.avant[0] = 'amis');
  jouerScene(n, [BON, pris(tour(debout.length ? debout : dedans)[0])]);
}
function animerScenes(S, dt) {
  LUM.toile = [S.w, S.h];
  // un téléphone qui rame dessine plus gros (LUM.dpr change) : ceux qui sont en l'air, leurs traînes et la lumière suivent, sans à-coup
  const zz = SCENE.dpr ? LUM.dpr / SCENE.dpr : 1;
  SCENE.dpr = LUM.dpr;
  if (zz !== 1) {
    for (const q of [BON, ...ARB.projets]) {
      if (q.vol) for (const k of ['x', 'y', 'vx', 'vy']) q.vol[k] *= zz;
      q.trace = null;
    }
    for (const o of [...SCENE.fumee, ...((SCENE.s && SCENE.s.fleur) || []), ...(SCENE.reste || [])]) (o.x *= zz), (o.y *= zz), o.h && (o.h *= zz);
    if (SCENE.ou) SCENE.ou = SCENE.ou.map(v => v * zz);
  }
  const M = ARB.maison || { x0: 8, x1: innerWidth - 8, y0: 150, y1: innerHeight - 20 },
    d = S.dp,
    H = BON.H || 40,
    // la place où ils volent : l'écran entier en largeur, entre les onglets et les panneaux en hauteur
    y0 = S.h - M.y1 * d + H * 0.9,
    y1 = S.h - M.y0 * d - H * 0.7,
    x0 = M.x0 * d + H * 0.6,
    x1 = M.x1 * d - H * 0.6,
    Z = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: Math.max(H, (x1 - x0) / 2), ry: Math.max(H, (y1 - y0) / 2) };
  let s = SCENE.s;
  if (s && (!regieLibre() || s.qui.some(q => q !== BON && (!ARB.N.includes(q) || q.voir1 < 0.3)))) finirScene(), (s = null);
  BON.plein = 0;
  // un chantier vient d'être validé (6-vie.js, feter) : le temps de le dire, puis tous autour de Synapse
  if (SCENE.ronde && performance.now() - SCENE.ronde[1] > 3200) {
    const [L, t] = SCENE.ronde,
      la = L.filter(q => ARB.N.includes(q) && q.voir1 > 0.3);
    if (performance.now() - t > 15000 || !la.length) SCENE.ronde = null;
    else if (regieLibre() && !(s && s.h.vrai) && !BON.envoi) (SCENE.ronde = null), (s = jouerScene('ronde', [BON, ...la]));
  }
  if (s) {
    s.a += dt;
    for (const q of s.qui.concat(BON)) q.but = q.jeu = q.droit = q.penche = undefined;
    s.lueur = s.voile = s.balle = null;
    if (s.a >= s.h.dure) finirScene();
    else {
      // une histoire qui se passe mal s'arrête, elle ne fige jamais l'écran
      try {
        s.h.joue(s, s.a, Z);
      } catch (e) {
        console.warn('scène', s.nom, e);
        $('#sphere').dataset.scenerate = s.nom;
        finirScene();
      }
    }
  } else if (regieLibre() && !LUM.eclairs.length && !BON.envoi && (SCENE.dans -= dt) < 0) {
    SCENE.dans = 4;
    choisirScene();
  }
  if (SCENE.doigt) sousLeDoigt(SCENE.doigt);
  for (const q of [BON, ...ARB.projets]) voler(q, dt);
}
// dessous : les traînes, la lumière qui garde la place, la chaleur d'un câlin ; dessus (devant) : la bulle qu'on porte, le voile
function dessinerScenes(S, som, dt) {
  const u = S.dp,
    s = SCENE.s;
  SCENE.fumee = SCENE.fumee.filter(o => (o.t += dt / 2.6) < 1);
  for (const o of SCENE.fumee) {
    const k = o.t,
      x = o.x + Math.sin(S.t * 0.8 + o.d * 6) * o.h * 0.1 * k,
      y = o.y + Math.cos(S.t * 0.6 + o.d * 9) * o.h * 0.1 * k;
    som(x, y, o.h * (0.42 + 0.8 * Math.sqrt(k)), 0, o.c, 0.3 * o.f * Math.pow(1 - k, 1.6) * Math.min(1, k * 14 + 0.2) * S.vu);
    // un fil clair au milieu, qui s'éteint le premier
    if (k < 0.45) som(x, y, o.h * 0.3, 3, o.c.map(v => v + (1 - v) * 0.4), 0.085 * o.f * Math.pow(1 - k / 0.45, 2) * S.vu);
  }
  for (const q of [BON, ...ARB.projets]) {
    const l = q.vol ? doucement(q.vol.loin, 0.5, 1.6) : 0;
    if (l < 0.02) continue;
    const [x, y] = chez(q),
      H = haut1(q),
      a = l * (q === BON ? 1 : q.a) * S.vu,
      b = 1 + 0.12 * Math.sin(S.t * 2.2 + (q.ph || 0));
    som(x, y, H * 1.5 * b, 0, teinte(q), 0.7 * a);
    som(x, y, H * 0.42 * b, 3, teinte(q).map(v => v + (1 - v) * 0.4), 0.8 * a);
  }
  const F = (s && s.fleur) || SCENE.reste;
  if (F) {
    let vit = 0;
    for (const o of F) {
      if ((o.k += dt * o.v) >= 1) continue;
      vit = 1;
      const e = 1 - Math.pow(1 - o.k, 3),
        R = BON.H * 3.1 * o.r * e;
      for (let j = 0; j < 4; j++) {
        const r = R * (1 - j * 0.05 * (1 - o.k));
        som(o.x + Math.cos(o.a) * r, o.y + Math.sin(o.a) * r - o.k * o.k * BON.H * 0.5, (9 - j * 1.6) * u * (1 - 0.4 * o.k), 3, o.c, (0.75 - j * 0.16) * Math.pow(1 - o.k, 1.4) * S.vu);
      }
    }
    if (!vit) s ? (s.fleur = null) : (SCENE.reste = null);
  }
  if (!s) return;
  if (s.lueur && s.lueur[2] > 0.01) {
    const [x, y, k] = s.lueur,
      b = 1 + 0.07 * Math.sin(s.a * 3.4),
      c = mele(teinte(s.qui[0]), teinte(s.qui[s.qui.length - 1]), 0.5);
    som(x, y, Math.min(500, BON.H * 5.4 * b), 0, mele(c, [1, 0.72, 0.5], 0.45), 0.5 * k * S.vu);
    // la chaleur s'en va dans toutes les branches, à chaque battement
    if (k > 0.6) for (const f of LUM.fils) if (s.qui.includes(f.b) || s.qui.includes(f.a)) f.feu = Math.max(f.feu || 0, 0.2);
  }
  if (s.voile && s.voile[3] > 0.01) {
    const [x, y, h, k, c, tombe] = s.voile;
    for (let i = 0; i < 13; i++) {
      const q = i / 12 - 0.5,
        yy = y + (tombe * 0.95 + 0.16 * Math.cos(q * 3) + 0.03 * Math.sin(S.t * 1.6 + q * 5)) * h;
      for (let j = 0; j < 3; j++) BON.devant.push([x + q * h * (0.95 + j * 0.1), yy - j * h * 0.14, h * (0.62 - Math.abs(q) * 0.3), 0, mele([0.62, 0.78, 1], [1, 0.86, 0.75], j * 0.25), 0.3 * k * S.vu]);
    }
  }
  if (s.balle) {
    const [x, y, t] = s.balle,
      c = s.e.route[0].c,
      p = boutDe(s.e)[2].c;
    BON.devant.push([x, y, t * 3, 0, p || c, 0.85 * S.vu], [x, y, t * (1 + 0.03 * Math.sin(S.t * 5)), 1, p || c, S.vu], [x, y, t * 0.55, 3, [1, 1, 1], 0.28 * S.vu]);
  }
}
// ---------------------------------------------------------------- le doigt : une caresse
// on garde le doigt sur lui : il ferme les yeux, se blottit dessous et le suit ; lâché, il rentre chez lui et fait un petit saut (6-sphere.js)
function caresser(x, y) {
  if (calme.matches || CC.pack) return null;
  const p = surBonhomme(x, y) ? BON : bulleSous(x, y),
    d = LUM.dpr;
  if (!p || (p !== BON && (p.niv !== 0 || !p.v)) || (SCENE.s && SCENE.s.h.vrai)) return null;
  finirScene();
  SCENE.doigt = p;
  SCENE.depuis = performance.now();
  $('#sphere').dataset.caresse = p === BON ? MOI : p.nom;
  suivreDoigt(x, y);
  return p;
}
const suivreDoigt = (x, y) => (SCENE.ou = [x * LUM.dpr, LUM.toile[1] - y * LUM.dpr]);
function lacher() {
  const q = SCENE.doigt;
  if (!q) return;
  SCENE.doigt = null;
  q.but = q.jeu = q.droit = undefined;
  $('#sphere').dataset.caresse = '';
  gester(q, tirer1(['saute', 'rit', 'salue']));
}
function sousLeDoigt(q) {
  const [X, Y] = SCENE.ou,
    H = haut1(q),
    [hx, hy] = chez(q),
    l = Math.hypot(X - hx, Y - hy) || 1,
    k = Math.min(1, (H * 3.2) / l);
  if (q !== BON && !ARB.N.includes(q)) return lacher();
  aller(q, hx + (X - hx) * k, hy + (Y - hy) * k - H * 0.55, 7);
  q.droit = 0.7;
  const t = (performance.now() - SCENE.depuis) / 1000;
  q.jeu = P => {
    P.baton = P.clavier = 0;
    P.d = [0.24, 0.02 + Math.sin(t * 5) * 0.03];
    P.g = [-0.24, 0.02 - Math.sin(t * 5) * 0.03];
    P.tete = [Math.sin(t * 2.6) * 0.07, 0.45, Math.sin(t * 2.6) * 0.17];
    P.yeux = [0, 0.03, t < 0.25 ? 1.3 : 0];
    P.y = 0.02 * Math.sin(t * 9);
  };
}
