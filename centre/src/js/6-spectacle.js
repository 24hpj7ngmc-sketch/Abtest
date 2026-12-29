// Le grand jeu de Synapse (29/12, « une animation impressionnante ») : lui seul, pas les chefs. Rien ne part sans une vraie lecture ou écriture :
// il aspire la lumière (BON.elan), son corps se ramasse, puis il la lance : une onde, des étincelles vers le vaisseau, et un anneau à la couleur du
// projet se met à tourner autour de lui. Trois projets au travail : trois anneaux. Plus ça travaille, plus il grandit et s'embrase (BON.feu) ; ça retombe seul.
const ELAN = 0.36;
Object.assign(BON, { feu: 0, elan: -1e9, anneaux: [], ondes: [], grains: [], res: 0, vres: 0, devant: [], vuBat: 0 });
const calme = matchMedia('(prefers-reduced-motion: reduce)');
// un éclair va partir : il prend son élan, une fois pour ceux qui partent ensemble
function prendreElan() {
  const t = performance.now();
  if (t - BON.elan < 300) return;
  BON.elan = t;
  for (let i = 0; i < 26; i++) BON.grains.push({ g: 0, k: -Math.random() * 0.35, v: 1 / ELAN, a: Math.random() * 6.283, r: 1.7 + Math.random() * 1.1, s: 0.6 + Math.random() });
}
// l'éclair est parti : tout se relâche, vers ce vaisseau
function lacher(b) {
  const B = BON,
    c = b.p.c,
    a = Math.atan2(b.p.py - B.cy, b.p.px - B.cx);
  B.vres += 5.2;
  B.feu = Math.min(1, B.feu + 0.38);
  if (B.ondes.length < 5) B.ondes.push({ k: 0, a, c });
  for (let i = 0; i < 20 && B.grains.length < 120; i++) B.grains.push({ g: 1, k: -Math.random() * 0.12, v: 0.8 + Math.random() * 0.9, a: a + (Math.random() - 0.5) * 1.5, r: 0.9 + Math.random() * 1.7, s: 0.5 + Math.random(), t: (Math.random() - 0.5) * 2.4, c });
  // l'anneau de ce projet : il se ravive, ou prend la place du plus éteint
  let o = B.anneaux.find(o => o.cle === b.p.cle);
  if (!o) {
    if (B.anneaux.length > 2) B.anneaux.splice(B.anneaux.reduce((m, q, i, L) => (q.vie < L[m].vie ? i : m), 0), 1);
    const libre = [0, 1, 2].find(i => !B.anneaux.some(q => q.i === i));
    B.anneaux.push((o = { cle: b.p.cle, i: libre, vie: 0, f: 0, a: a }));
  }
  Object.assign(o, { c, vie: 1 });
}
function animerSpectacle(dt) {
  const B = BON,
    e = (performance.now() - B.elan) / 1000,
    charge = e < ELAN ? e / ELAN : 0;
  if (B.bat && B.bat.t !== B.vuBat) {
    B.vuBat = B.bat.t;
    if (!calme.matches) lacher(B.bat);
  }
  B.charge = charge;
  // un ressort : il se ramasse, bondit, puis se pose
  const pas = Math.min(dt, 0.05) / 4;
  for (let i = 0; i < 4; i++) {
    B.vres += ((-0.2 * charge - B.res) * 170 - B.vres * 11) * pas;
    B.res += B.vres * pas;
  }
  B.res = Math.max(-0.26, Math.min(0.3, B.res));
  const but = B.etat === 'code' ? 0.5 : 0;
  B.feu += (but - B.feu) * (1 - Math.exp(-dt * (but > B.feu ? 2 : 0.32)));
  for (const o of B.anneaux) {
    o.vie -= dt / 9;
    o.f += (Math.min(1, Math.max(0, o.vie * 2.5)) - o.f) * (1 - Math.exp(-dt * 5));
    o.a += dt * (1.5 + 2.6 * B.feu) * (o.i === 1 ? -1 : 1);
  }
  B.anneaux = B.anneaux.filter(o => o.vie > -0.4);
  B.ondes = B.ondes.filter(o => (o.k += dt * 1.15) < 1);
  B.grains = B.grains.filter(o => (o.k += dt * o.v) < 1);
}
// S : la scène ; som : poser un point de lumière. Ce qui passe devant lui est gardé dans BON.devant, et dessiné après lui
const INCLINE = [[0.34, -0.32], [0.3, 0.62], [0.42, 1.62]];
function dessinerSpectacle(S, som) {
  const B = BON,
    { cx, cy, H } = B,
    dp = S.dp,
    vu = S.vu;
  B.devant.length = 0;
  for (const o of B.anneaux) {
    const [pl, an] = INCLINE[o.i],
      ca = Math.cos(an),
      sa = Math.sin(an),
      R = (1.22 + o.i * 0.16) * (0.55 + 0.45 * o.f) * (1 - 0.16 * B.charge),
      pose = (a, u, c, al) => {
        const w = 1 + 0.035 * Math.sin(a * 5 + B.t * 2.2 + o.i * 2),
          x = Math.cos(a) * R * w,
          z = Math.sin(a),
          y = z * R * pl * w,
          pres = 1 - z * 0.28,
          L = [cx + (x * ca - y * sa) * H, cy + (x * sa + y * ca - 0.12) * H, u * pres * dp, 3, c, al * o.f * vu * (0.72 + 0.28 * -z)];
        z < 0 ? B.devant.push(L) : som(...L);
      };
    for (let i = 0; i < 72; i++) pose((i / 72) * 6.2832, 4.6, o.c, 0.26 + 0.14 * Math.sin(i * 0.52 - B.t * 3));
    // deux têtes de lumière, opposées, avec leur traîne
    const sens = o.i === 1 ? -1 : 1;
    for (let h = 0; h < 2; h++)
      for (let j = 26; j >= 0; j--) {
        const q = 1 - j / 27;
        pose(o.a + h * 3.1416 - sens * j * 0.055, 3 + 5.5 * q * q, o.c.map(v => v + (1 - v) * 0.6 * Math.pow(q, 6)), q * q * 0.7);
      }
  }
  // l'onde : un cercle de vapeur, plus fort du côté où il lance
  for (const o of B.ondes) {
    const k = 1 - (1 - o.k) * (1 - o.k),
      R = (0.55 + 2.2 * k) * H,
      n = 84;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832,
        v = 0.35 + 0.65 * Math.max(0, Math.cos(a - o.a)),
        w = 1 + 0.03 * Math.sin(a * 7 + o.k * 9) + 0.02 * Math.sin(a * 13 - o.k * 6);
      som(cx + Math.cos(a) * R * w, cy + Math.sin(a) * R * w, (7 + 15 * k) * dp, 3, o.c.map(x => x + (1 - x) * 0.2 * (1 - k)), (1 - o.k) * (1 - o.k) * 0.34 * v * vu);
    }
  }
  for (const o of B.grains) {
    if (o.k < 0) continue;
    if (o.g) {
      // une étincelle s'échappe en s'enroulant
      const e = 1 - Math.pow(1 - o.k, 2.4),
        a = o.a + o.t * o.k * o.k,
        r = (0.45 + o.r * e) * H;
      B.devant.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, (2 + 4 * o.s * (1 - o.k)) * dp, 3, o.c.map(x => x + (1 - x) * (1 - o.k) * 0.45), (1 - o.k) * vu]);
    } else
      for (let j = 0; j < 4; j++) {
        // la lumière aspirée, en spirale, jusqu'à son cœur
        const k = Math.max(0, o.k - j * 0.05),
          r = o.r * (1 - k * k) * H,
          a = o.a + k * k * 2.2;
        som(cx + Math.cos(a) * r, cy + (Math.sin(a) * r - 0.1 * H), (2 + 3 * o.s) * dp, 3, [0.78, 0.88, 1], Math.min(1, k * 3) * (1 - j * 0.24) * 0.5 * vu);
      }
  }
}
