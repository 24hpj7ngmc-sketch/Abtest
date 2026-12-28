// ---------------------------------------------------------------- une grande scène du Direct (une ville, une île) se parcourt comme une carte
// de Clash of Clans (26/12, sa demande : « c'est chiant de zoomer à 2 doigts ») :
// - un doigt fait glisser la carte (le point touché reste sous le doigt), elle continue sur sa lancée ;
// - un toucher : la caméra vole jusque-là et s'approche ; tout près, elle se recentre seulement ; « Centrer » revient à la vue entière ;
// - pincer zoome là où sont les doigts, les tourner pivote : jamais obligé ;
// - la caméra plonge de loin et se couche de près, toute seule ; les bords et le zoom résistent, puis reviennent.
// Les mêmes réglages que la page de la ville. Un objet plus petit ou tout en hauteur garde « un doigt tourne » (12-direct.js).
const CARTE = {
  rayon: 60,
  loin: 46,
  pres: 36,
  elan: 0.32,
  vol: 900,
  approche: 3,
  tour: 14,
  // la distance de la vue entière (tenue à jour par boucleChantier), l'élan, le vol, le geste en cours
  tout: 0,
  vx: 0,
  vz: 0,
  v: null,
  g: null
};
function carteDirect() {
  const B = CH.boite;
  return !!(CH.on && B && !(CH.joue && CH.joue.s.cadre) && DI.vue.R > CARTE.rayon && B.max[1] - B.min[1] < 0.6 * Math.max(B.max[0] - B.min[0], B.max[2] - B.min[2]));
}
const minCarte = () => Math.max(18, DI.vue.R * 0.05);
const maxCarte = () => Math.max(minCarte() * 2, CARTE.tout);
// l'inclinaison, d'après la distance
function pencheCarte(d) {
  const m = minCarte(),
    u = Math.log(d / m) / Math.log((maxCarte() * 0.6) / m);
  return CARTE.pres + (CARTE.loin - CARTE.pres) * Math.max(0, Math.min(1, u));
}
// le point du sol sous un point de l'écran (à la hauteur du regard)
function solSous(x, y) {
  const v = DI.vue,
    q = $('#dicv').getBoundingClientRect(),
    k = Math.tan((DI.cam.fov * Math.PI) / 360) / Math.max(1, q.height / 2),
    px = (x - q.left - q.width / 2 + CH.ox) * k,
    py = (y - q.top - q.height / 2 + CH.oy) * k,
    az = (v.az * Math.PI) / 180,
    el = (v.el * Math.PI) / 180,
    [sa, ca, se, ce] = [Math.sin(az), Math.cos(az), Math.sin(el), Math.cos(el)],
    // (vers l'horizon, le rayon ne descend plus : on s'arrête avant)
    s = (v.d * se) / Math.max(0.12, se + py * ce);
  return [v.tx + sa * ce * v.d + s * (-sa * ce + ca * px + se * sa * py), v.tz + ca * ce * v.d + s * (-ca * ce - sa * px + se * ca * py)];
}
// jusqu'où va le regard : de loin, il reste vers le milieu de la carte
function bordsCarte(d) {
  const B = CH.boite;
  return [0, 2].map(i => {
    const c = (B.min[i] + B.max[i]) / 2,
      r = (B.max[i] - B.min[i]) / 2,
      l = Math.max(r * 0.15, r - d * 0.08);
    return [c - l, c + l];
  });
}
const borne = (x, [a, b]) => Math.max(a, Math.min(b, x));
// le point a de la carte revient sous (x, y) ; au-delà du bord, elle résiste
function tenirCarte(a, x, y) {
  const v = DI.vue,
    p = solSous(x, y),
    B = bordsCarte(v.d);
  ['tx', 'tz'].forEach((n, i) => {
    const t = v[n] + a[i] - p[i],
      l = borne(t, B[i]);
    v[n] = l + (t - l) * 0.35;
  });
}
// (t : l'heure du doigt, pas celle où la page la traite : un téléphone occupé ne rate pas un toucher)
function poserCarte(m, t) {
  CARTE.v = null;
  CARTE.vx = CARTE.vz = 0;
  const avant = CARTE.g;
  if (!m) return (CARTE.g = null);
  // un doigt de plus ou de moins : le même geste continue depuis ici, ce n'est plus un toucher
  CARTE.g = { m, a: solSous(m.cx, m.cy), n: m.n, x0: m.cx, y0: m.cy, t0: t, dist: m.dist, angle: m.angle, d: 0, tourne: false, toucher: m.n === 1 && !(avant && avant.n > 1), suivi: [] };
}
function glisserCarte(m) {
  const g = CARTE.g,
    v = DI.vue;
  if (!g || m.n !== g.n) return;
  const der = g.m;
  g.m = m;
  if (g.toucher) {
    if (Math.hypot(m.cx - g.x0, m.cy - g.y0) < 10) return;
    g.toucher = false;
    g.a = solSous(m.cx, m.cy);
  }
  if (m.n > 1) {
    const ecart = a => ((a + 540) % 360) - 180;
    if (!g.d && Math.abs(m.dist - g.dist) > 12) {
      g.d = v.d;
      g.dist = m.dist;
    }
    if (!g.tourne && Math.abs(ecart(m.angle - g.angle)) > 12) g.tourne = true;
    else if (g.tourne) v.az += ecart(m.angle - der.angle);
    if (g.d) {
      const d = (g.d * g.dist) / Math.max(1, m.dist),
        l = borne(d, [minCarte(), maxCarte()]);
      v.d = l * Math.pow(d / l, 0.3);
    }
  }
  tenirCarte(g.a, m.cx, m.cy);
  const t = performance.now();
  g.suivi.push([t, v.tx, v.tz]);
  while (g.suivi.length > 2 && t - g.suivi[0][0] > 100) g.suivi.shift();
}
// tous les doigts sont levés
function lacherCarte(annule, t) {
  const g = CARTE.g,
    v = DI.vue;
  CARTE.g = null;
  if (!g || annule) return;
  if (g.toucher) {
    if (t - g.t0 < 350) volerCarte(g.a);
    return;
  }
  const a = g.suivi[0],
    b = g.suivi[g.suivi.length - 1];
  if (g.n === 1 && a !== b && performance.now() - b[0] < 60) {
    const dt = Math.max(16, b[0] - a[0]) / 1000,
      x = (b[1] - a[1]) / dt,
      z = (b[2] - a[2]) / dt,
      f = Math.min(1, (2.5 * v.d) / Math.max(1e-6, Math.hypot(x, z)));
    CARTE.vx = x * f;
    CARTE.vz = z * f;
  }
  CH.sol = solChantier(v.tx + CARTE.vx * CARTE.elan, v.tz + CARTE.vz * CARTE.elan);
}
function volerCarte(p) {
  const v = DI.vue,
    d = v.d < minCarte() * 1.3 ? v.d : Math.max(minCarte(), v.d / CARTE.approche),
    B = bordsCarte(d);
  CARTE.v = { t: performance.now(), x0: v.tx, z0: v.tz, d0: v.d, az: v.az, x: borne(p[0], B[0]), z: borne(p[1], B[1]), d };
  CH.sol = solChantier(CARTE.v.x, CARTE.v.z);
}
// une image de la carte (après le cadrage de boucleChantier) ; dt en secondes
function pasCarte(dt) {
  const v = DI.vue,
    C = CARTE,
    vers = k => 1 - Math.exp(-dt * k);
  if (C.v) {
    const w = C.v,
      u = Math.min(1, (performance.now() - w.t) / C.vol),
      s = u * u * u * (u * (u * 6 - 15) + 10),
      d = w.d0 * Math.pow(w.d / w.d0, s),
      // l'endroit touché se rapproche du milieu aussi vite que la carte grandit
      r = Math.abs(w.d0 - w.d) > 1e-3 ? (d - w.d) / (w.d0 - w.d) : 1 - s;
    v.d = d;
    v.tx = w.x + (w.x0 - w.x) * r;
    v.tz = w.z + (w.z0 - w.z) * r;
    v.az = w.az + (w.d < w.d0 ? C.tour * s : 0);
    if (u === 1) C.v = null;
  }
  v.el += (pencheCarte(v.d) - v.el) * vers(CH.auto ? 1.6 : 7);
  if (CH.auto) return;
  if (CH.sol !== null) v.ty += (CH.sol - v.ty) * vers(4);
  if (C.g) {
    // la caméra se penche encore : ce qu'on tient reste sous les doigts
    if (!C.g.toucher) tenirCarte(C.g.a, C.g.m.cx, C.g.m.cy);
    return;
  }
  if (C.v) return;
  v.tx += C.vx * dt;
  v.tz += C.vz * dt;
  C.vx *= Math.exp(-dt / C.elan);
  C.vz *= Math.exp(-dt / C.elan);
  v.d += (borne(v.d, [minCarte(), maxCarte()]) - v.d) * vers(9);
  const B = bordsCarte(v.d);
  v.tx += (borne(v.tx, B[0]) - v.tx) * vers(9);
  v.tz += (borne(v.tz, B[1]) - v.tz) * vers(9);
}
// la molette, sur un ordinateur
function moletteCarte(x, y, f) {
  const a = solSous(x, y);
  DI.vue.d = borne(DI.vue.d * f, [minCarte(), maxCarte()]);
  CARTE.v = null;
  tenirCarte(a, x, y);
}
window.CHANTIER.carte = { CARTE, pas: pasCarte, sol: solSous };
