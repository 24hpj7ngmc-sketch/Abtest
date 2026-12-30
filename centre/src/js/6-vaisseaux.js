// Les vaisseaux (29/12, « comme des vaisseaux sanguins », « fiou, fiou, fiou ») : chaque branche de l'arbre est un vaisseau souple. Au repos, un flux doux part de
// Synapse au rythme d'un cœur : il dit seulement que les bulles se tiennent. Les éclairs, blancs et rapides, ne partent que quand Claude lit ou écrit
// vraiment un fichier (6-lumiere.js) ; ils suivent tout le chemin, et le vaisseau s'ouvre sur leur passage.
// toum-toum, puis un silence ; de 0 à 1, la phase va de 0 à 1
const battement = q => ((q -= Math.floor(q)), Math.exp(-Math.pow((q - 0.12) * 13, 2)) + 0.6 * Math.exp(-Math.pow((q - 0.34) * 13, 2)));
// le chemin d'un vaisseau, à cet instant : des points de l'écran, de l'étage du dessus vers la bulle
function tracer(f, S) {
  const { a: A, b: B } = f,
    [cx, cy] = S.cen,
    // de Synapse, il part tout droit vers le chef, de l'intérieur de son gaz : il ne le traverse jamais
    r0 = A.centre ? (BON.vide * 0.6) / (Math.hypot(B.px - cx, B.py - cy) || 1) : 0,
    ax = A.centre ? cx + (B.px - cx) * r0 : A.px,
    ay = A.centre ? cy + (B.py - cy) * r0 : A.py,
    sx = B.px - ax,
    sy = B.py - ay,
    droit = Math.hypot(sx, sy) || 1,
    k0 = Math.max(0, Math.min(1, ((cx - ax) * sx + (cy - ay) * sy) / (droit * droit))),
    pres = !A.centre && Math.hypot(ax + sx * k0 - cx, ay + sy * k0 - cy) < BON.vide * 2.6,
    N = pres ? 24 : Math.max(3, Math.min(18, Math.round(droit / S.dp / 8))),
    // il ondule un peu, sans jamais quitter ses deux bulles
    amp = Math.min(droit * 0.08, 11 * S.dp),
    o = (B.ph % 2 > 1 ? 1 : -1) * 0.75,
    P = f.pts && f.pts.length === (N + 1) * 3 ? f.pts : (f.pts = new Float64Array((N + 1) * 3));
  for (let i = 0; i <= N; i++) {
    const k = i / N,
      e = (Math.sin(Math.PI * k) * amp * (o + Math.sin(S.t * 0.9 * B.r + B.ph + k * 3) * 0.5)) / droit;
    let x = ax + sx * k - sy * e,
      y = ay + sy * k + sx * e;
    if (pres && i && i < N) [x, y] = ecarter(x, y, 4 * S.dp);
    P[i * 3] = x;
    P[i * 3 + 1] = y;
  }
  // ce que le détour a plié redevient souple
  if (pres)
    for (let q = 0; q < 4; q++)
      for (let i = 1; i < N; i++) for (const j of [i * 3, i * 3 + 1]) P[j] = P[j] * 0.5 + (P[j - 3] + P[j + 3]) * 0.25;
  let l = 0;
  P[2] = 0;
  for (let i = 1; i <= N; i++) P[i * 3 + 2] = l += Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2]);
  f.long = l;
  // la distance depuis Synapse, pour que le battement s'éloigne de lui
  B.loin = (A.centre ? 0 : A.loin || 0) + l;
}
// un point du vaisseau, k de 0 à 1 sur sa longueur
function surVaisseau(f, k) {
  const P = f.pts,
    N = P.length / 3 - 1,
    l = Math.max(0, Math.min(1, k)) * f.long;
  let i = 1;
  while (i < N && P[i * 3 + 2] < l) i++;
  const a = P[i * 3 - 1],
    q = (l - a) / (P[i * 3 + 2] - a || 1);
  return [P[i * 3 - 3] + (P[i * 3] - P[i * 3 - 3]) * q, P[i * 3 - 2] + (P[i * 3 + 1] - P[i * 3 - 2]) * q];
}
// ses deux bords, en triangles ; d : la mémoire des sommets, n : le premier libre
const SANG = { gros: 1, vite: 0.6 };
function dessinerVaisseaux(S, dt, d, n) {
  const ajoute = (x, y, u, w, c, a) => {
    if (n >= 47990) return;
    const i = n++ * 8;
    d[i] = x;
    d[i + 1] = y;
    d[i + 2] = u;
    d[i + 3] = w;
    d[i + 4] = c[0];
    d[i + 5] = c[1];
    d[i + 6] = c[2];
    d[i + 7] = a;
  };
  for (const f of LUM.fils) {
    const { a: A, b: B } = f,
      v = Math.min(A.a, B.a);
    f.l *= Math.exp(-dt * 1.6);
    // il vient de porter un vrai fichier : tout le vaisseau reste allumé, puis s'éteint en deux secondes (30/12, « une lueur, une surbrillance »)
    f.feu = (f.feu || 0) * Math.exp(-dt * 1.3);
    // tout entier hors de l'écran : rien à tracer
    f.vu = v >= 0.02 && !(Math.max(A.px, B.px) < -60 || Math.min(A.px, B.px) > S.w + 60 || Math.max(A.py, B.py) < -60 || Math.min(A.py, B.py) > S.h + 60);
    if (!f.vu) {
      f.imps = null;
      continue;
    }
    tracer(f, S);
    const P = f.pts,
      N = P.length / 3 - 1,
      vif = Math.min(1, f.l),
      // gros selon le travail fait, rapide selon ce qui se passe, rempli jusqu'où il en est (6-arbre.js, nourrir)
      V = B.sang || SANG,
      // de 0, au repos, à 3 : on y travaille en ce moment (6-lumiere.js, FIL_F : gouttes plus grosses, plus claires, queue plus longue)
      actif = f.feu > 0.12 || V.vite > 2 ? 3 : V.vite > 1 ? 2 : V.vite > 0.5 ? 1 : 0,
      // une branche qui ne travaille pas s'efface un peu devant celles qui travaillent (29/12, « un petit peu moins visibles ») ; un fichier qui y passe la rallume
      al = Math.min(1, f.base * (1 + S.en * 0.4) + vif * 0.5) * Math.min(1, v * 1.5) * v * Math.max([0.5, 0.55, 0.68, 0.95][actif], vif, 2.2 * (f.feu || 0)),
      // la goutte gonfle le vaisseau : la paroi au repos n'en prend que la moitié
      large = [5.6, 4.6, 3.7, 3.1][B.niv] * V.gros * S.dp * Math.min(1.5, Math.sqrt(B.f * Math.max(1, VUE.z * 0.8))) * (VUE.z < 1 ? Math.max(0.3, Math.pow(VUE.z, 0.7)) : 1),
      cA = A.centre ? [0.62, 0.78, 1] : A.c,
      cB = B.c,
      loin = B.loin - f.long,
      // les gouttes : une tous les 50 points, plus serrées quand on y travaille ; le compte repart de zéro à chaque vaisseau, pour rester précis sur tous les téléphones
      pas = (actif > 2 ? 40 : 50) * S.dp,
      flux0 = B.ph - (f.flot = ((f.flot || 0) + dt * (0.26 + 0.48 * V.vite)) % 4096),
      base = Math.floor(flux0) - flux0,
      // il sort du gaz de Synapse, et de celui d'un chef, sans bord net
      brume = A.centre ? f.long * 0.3 : A.niv === 0 ? A.rr * 1.5 : 0,
      // au bord d'un chef il s'éteint ; dans une bulle translucide, il se devine jusqu'au cœur
      arrive = B.niv === 0 ? B.rr * 1.4 : B.rr * 0.9;
    let o = null;
    for (let i = 0; i <= N; i++) {
      const x = P[i * 3],
        y = P[i * 3 + 1],
        l = P[i * 3 + 2],
        k = l / (f.long || 1),
        j = i < N ? i : N - 1,
        tx = P[j * 3 + 3] - P[j * 3],
        ty = P[j * 3 + 4] - P[j * 3 + 1],
        tl = Math.hypot(tx, ty) || 1,
        coup = battement((f.coeur = i ? f.coeur : ((f.coeur || 0) + dt * 0.62 * Math.sqrt(V.vite)) % 1000) - (loin + l) / (520 * S.dp));
      let eclair = 0;
      if (f.imps) for (const q of f.imps) {
        // le fichier gonfle le vaisseau là où il passe : net devant, long derrière
        const e = ((k - q.k) * f.long * q.s) / S.dp;
        eclair = Math.max(eclair, Math.exp(-Math.pow(e / (e > 0 ? 11 : 34), 2)));
      }
      // l'avancement, quand il est connu : plein jusque-là, un liseré clair au bout, pâle au-delà
      const plein = V.avance === undefined ? 1 : k < V.avance ? 1.25 : 0.55,
        front = V.avance > 0 && V.avance < 1 ? Math.max(0, 1 - Math.abs(k - V.avance) / 0.09) : 0;
      const L = large * (V.avance === undefined ? 1 : plein > 1 ? 1.12 : 0.72) * (1.12 - 0.3 * k) * (0.88 + coup * 0.3 + eclair * 0.9),
        a = al * (0.8 * plein + coup * 0.35 + eclair * 0.1 + front * 0.7) * (brume ? Math.min(1, l / brume) : 1) * (arrive ? Math.min(1, (f.long - l) / arrive + (B.niv ? 0.25 : 0.05)) : 1),
        c = [0, 1, 2].map(j => (cA[j] + (cB[j] - cA[j]) * Math.min(1, k * 1.4)) * (1 - Math.max(eclair * 0.12, front) * 0.6) + Math.max(eclair * 0.12, front) * 0.6),
        // le sens du flux est dans le signe et la valeur de w ; les bords dans u
        m = { x1: x - (ty / tl) * L, y1: y + (tx / tl) * L, x2: x + (ty / tl) * L, y2: y - (tx / tl) * L, w: l / pas - base, c, a: Math.min(3.9, a) + actif * 4 };
      if (o) {
        ajoute(o.x1, o.y1, 1, o.w, o.c, o.a);
        ajoute(o.x2, o.y2, -1, o.w, o.c, o.a);
        ajoute(m.x1, m.y1, 1, m.w, c, m.a);
        ajoute(m.x1, m.y1, 1, m.w, c, m.a);
        ajoute(o.x2, o.y2, -1, o.w, o.c, o.a);
        ajoute(m.x2, m.y2, -1, m.w, c, m.a);
      }
      o = m;
    }
    f.imps = null;
  }
  return n;
}
// ---------------------------------------------------------------- les éclairs : une vraie lecture, une vraie écriture
// route : les bulles, du projet au fichier ; retour : il revient vers Synapse ; attente : secondes avant le départ ; fin : à l'arrivée
LUM.eclairs = [];
function eclair(route, c, o) {
  // un téléphone réglé sur « moins d'animations » : pas d'éclair, seulement la bulle qui s'allume et le nom
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return o.fin && o.fin();
  if (LUM.eclairs.length > 24) return;
  // pour les tests : combien sont partis
  $('#sphere').dataset.eclairs = LUM.partis = (LUM.partis || 0) + 1;
  LUM.eclairs.push({ route, c, s: 0, attente: 0, ...o });
  // Synapse prend son élan avant de lancer (6-spectacle.js)
  // (un geste à la fois : le suivant attend que son bras soit libre)
  if (!o.retour) {
    // parfois, le fichier passe de main en main (6-scenes.js)
    if (o.ecrit && confierFichier(LUM.eclairs[LUM.eclairs.length - 1])) return void LUM.eclairs.pop();
    if (!o.ecrit) laisserPlace(route);
    const e = LUM.eclairs[LUM.eclairs.length - 1],
      t = performance.now() / 1000;
    // une avalanche de fichiers : ceux de trop partent tout de suite, sans geste, pour ne jamais montrer une chose passée
    if ((BON.libre || 0) - t < 4) {
      e.geste = choisirGeste();
      BON.libre = Math.max(t, BON.libre || 0) + e.geste.elan + 0.4;
      e.attente += BON.libre - 0.4 - t;
    }
  }
}
// de Synapse à la bulle, étage par étage ; une branche fermée s'arrête à la dernière bulle visible
function routeVers(p) {
  const R = [];
  for (let q = p; q; q = q.par) R.unshift(q);
  const n = R.findIndex(q => (q.voir1 || 0) < 0.3);
  return n < 0 ? R : R.slice(0, Math.max(1, n));
}
function avancerEclairs(dt) {
  souffler(dt);
  LUM.eclairs = LUM.eclairs.filter(e => {
    if ((e.attente -= dt) > 0) {
      if (!e.retour && !e.pris && e.geste && e.attente <= e.geste.elan) (e.pris = 1), prendreElan(e);
      return true;
    }
    // la bulle entre dans le vaisseau là où son geste l'a menée, sans saut
    if (!e.lance) {
      e.lance = 1;
      const f = e.route[0] && e.route[0].fil,
        E = BON.envoi;
      if (!e.retour && E && f && f.long) e.s = nette(((E.bout || 0) * BON.H - BON.vide * 0.6) / f.long, 0, 0.5);
      if (E) (E.t = Math.max(E.t, E.elan)), (BON.go = [0, 0, 0, 0]);
    }
    const n = e.route.length;
    // un étage en un cinquième de seconde ; un étage retiré entre-temps l'éteint
    if (e.route.some(p => !ARB.N.includes(p))) return false;
    const avant = e.s;
    e.s += dt * 4.6;
    if (avant < n && e.s >= n && e.fin) e.fin();
    if (e.s > n + 0.6) return false;
    const i = Math.floor(e.s);
    if (i < n) {
      const p = e.route[e.retour ? n - 1 - i : i],
        k = e.s - i;
      // il entre dans un vaisseau : celui qui le tient, Synapse ou un chef, bat la mesure vers lui (dirige)
      if (e.i !== i) {
        // « boum, centre de contrôle, boum, image 3D, boum, retour » (30/12) : chaque bulle atteinte dit son nom, l'une après l'autre, puis il s'efface
        const la = e.dit && i > 0 && e.route[e.retour ? n - 1 - i : i - 1];
        if (la && la.niv > 0) nommer(la, la.nom), (la.eclat = Math.max(la.eclat, 0.45));
        e.i = i;
        const chef = !p.par ? BON : p.par.niv === 0 ? p.par : null;
        if (chef) chef.bat = { p, t: performance.now(), n: ((chef.bat && chef.bat.n) || 0) + 1 };
      }
      if (p.fil) {
        (p.fil.imps = p.fil.imps || []).push({ k: e.retour ? 1 - k : k, s: e.retour ? -1 : 1 });
        p.fil.l = p.fil.feu = 1;
      }
      // il passe par un chef : le chef le sent (6-chefs.js)
      if (p.niv === 0) p.senti = performance.now();
    }
    return true;
  });
}
// il travaille, même sans toucher de fichier (30/12, « quand tu travailles normalement, ça s'affiche normalement ») : tant que le signal du chantier est vivant,
// sa branche reste allumée et une vague de lumière à sa couleur la remonte sans cesse, de Synapse à son sujet. Ce n'est pas un fichier : pas de bulle, pas de nom.
const enTravail = p => p.niv === 1 && p.g.actif && !!p.g.s && !signalPerdu(champChantier(p.g.s, 'fiche'));
function souffler(dt) {
  for (const p of ARB.N) {
    if (!enTravail(p)) {
      p.vague = undefined;
      continue;
    }
    const R = routeVers(p);
    for (const q of R) if (q.fil) q.fil.feu = Math.max(q.fil.feu || 0, 0.34);
    if (calme.matches) continue;
    const avant = p.vague === undefined ? R.length + 0.2 : p.vague;
    p.vague = avant + dt * 1.15;
    if (avant < R.length && p.vague >= R.length) (p.eclat = Math.max(p.eclat, 0.55)), ($('#sphere').dataset.vagues = LUM.vagues = (LUM.vagues || 0) + 1);
    // arrivée, elle reprend son souffle, puis repart
    if (p.vague > R.length + 0.7) p.vague = 0;
    const i = Math.floor(p.vague);
    if (i < R.length && R[i].fil) (R[i].fil.imps = R[i].fil.imps || []).push({ k: p.vague - i, s: 1 });
  }
}
function dessinerVagues(S, som) {
  for (const p of ARB.N) {
    if (p.vague === undefined) continue;
    const R = routeVers(p);
    for (let j = 30; j >= 0; j--) {
      const s = p.vague - j * 0.022,
        f = s >= 0 && s < R.length && R[Math.floor(s)].fil;
      if (!f || !f.vu || !f.pts) continue;
      const [x, y] = surVaisseau(f, s % 1),
        q = 1 - j / 31;
      som(x, y, (5 + 15 * q) * S.dp, 3, p.c.map(v => v + (1 - v) * 0.45 * q), 0.34 * q * q * p.a);
    }
  }
}
// la tête blanche, et sa traînée le long du vaisseau
function dessinerEclairs(S, som) {
  dessinerVagues(S, som);
  for (const e of LUM.eclairs) {
    if (e.attente > 0) continue;
    const n = e.route.length;
    for (let j = 42; j >= 0; j--) {
      const s = e.s - j * 0.026;
      if (s < 0 || s >= n) continue;
      const i = Math.floor(s),
        p = e.route[e.retour ? n - 1 - i : i],
        f = p.fil;
      if (!f || !f.vu || !f.pts) continue;
      const [x, y] = surVaisseau(f, e.retour ? 1 - (s - i) : s - i),
        q = 1 - j / 43;
      if (!j) (e.x = x), (e.y = y);
      // le fichier : une bulle de verre à la couleur du projet, qui roule dans le vaisseau, et sa traîne
      const a = Math.min(1, p.a + 0.3),
        c = e.route[0].c;
      // le cœur lumineux du vaisseau, presque blanc derrière la bulle, puis à la couleur du projet, qui s'éteint derrière elle
      if (j) som(x, y, (3.5 + 9 * q * q) * S.dp, 3, c.map(v => v + (1 - v) * 0.75 * q * q * q), (0.1 + 0.5 * q * q) * a);
      if (!j) som(x, y, 54 * S.dp, 0, c, a), som(x, y, 17 * S.dp, 1, c, a);
    }
  }
}
