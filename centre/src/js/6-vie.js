// La vie des chefs (29/12, « rajoute-moi un peu de vie dans tout ça, fais en sorte que ce soit naturel ») : des gestes, des regards, une balle de vapeur qu'ils
// se lancent, et de vraies réactions. Les manies et les jeux sont de l'ambiance ; ce qui se fête est vrai : un chantier vient d'être validé.
const VIE = { etats: null, balles: [], confettis: [], t: 0 };
// un geste : ce qu'il change dans une pose (mains, tête, yeux, hauteur) ; a : depuis quand, en secondes ; durée en secondes
const GESTES = {
  salue: [1.7, (P, a) => ((P.d = [0.62 + Math.sin(a * 11) * 0.13, 0.56]), (P.tete[2] -= 0.08), (P.yeux[2] = 1.1))],
  applaudit: [2.2, (P, a) => ((k = Math.abs(Math.sin(a * 10))) => ((P.d = [0.1 + 0.26 * k, 0.04]), (P.g = [-0.1 - 0.26 * k, 0.04]), (P.y += 0.05 * k), (P.yeux[2] = 0)))()],
  hoche: [1.1, (P, a) => ((P.tete[1] -= 0.07 * Math.max(0, Math.sin(a * 11))), (P.yeux[2] = 0.85))],
  rit: [1.5, (P, a) => ((P.y += Math.abs(Math.sin(a * 13)) * 0.07), (P.tete[2] += Math.sin(a * 6.5) * 0.1), (P.yeux[2] = 0), (P.d = [0.2, -0.16]), (P.g = [-0.2, -0.16]))],
  etire: [2.3, (P, a) => ((k = Math.sin(Math.min(1, a / 2.3) * Math.PI)) => ((P.d = [0.4 - 0.08 * k, -0.34 + 1.25 * k]), (P.g = [-0.4 + 0.08 * k, -0.34 + 1.25 * k]), (P.tete[1] += 0.06 * k), (P.y += 0.13 * k), (P.yeux[2] = k > 0.35 ? 0 : 1)))()],
  hausse: [1.4, P => ((P.d = [0.62, 0.02]), (P.g = [-0.62, 0.02]), (P.tete[2] += 0.16), (P.tete[1] -= 0.03))],
  saute: [1.6, (P, a) => ((P.y += Math.abs(Math.sin(a * 5.9)) * 0.36), (P.d = [0.5, 0.62]), (P.g = [-0.5, 0.62]), (P.yeux[2] = 0))],
  songe: [2, (P, a) => ((P.d = [0.17, 0.08]), (P.tete[2] -= 0.1), (P.yeux = [0.09 + Math.sin(a * 2) * 0.02, 0.1, 0.95]))],
  baille: [1.9, (P, a) => ((k = Math.sin(Math.min(1, a / 1.9) * Math.PI)) => ((P.d = [0.4 - 0.32 * k, -0.34 + 0.52 * k]), (P.tete[1] += 0.05 * k), (P.tete[2] += 0.12 * k), (P.yeux[2] = 1 - Math.min(1, k * 1.4))))()],
  tourne: [1.3, (P, a) => ((q = Math.min(1, a / 1.3) * 6.283) => ((P.tete[0] += Math.sin(q) * 0.16), (P.yeux[0] += Math.sin(q) * 0.24), (P.d = [Math.cos(q) * 0.5, -0.1]), (P.g = [-Math.cos(q) * 0.5, -0.1]), (P.traine = Math.sin(q) * 0.5)))()],
  lance: [0.7, (P, a) => (P.d = a < 0.28 ? [0.3, -0.42] : [0.66, 0.5])],
  attrape: [0.8, (P, a) => ((P.d = [0.3, 0.3 - Math.min(0.3, a * 0.9)]), (P.g = [-0.3, 0.3 - Math.min(0.3, a * 0.9)]), (P.yeux[2] = 1.25))]
};
// à chacun ses manies, quand rien ne presse
const MANIES = { jeu: ['saute', 'tourne', 'rit'], livraison: ['tourne', 'etire', 'songe'], boutique: ['tourne', 'songe', 'salue'], atelier: ['songe', 'etire', 'hoche'], synapse: ['songe', 'salue', 'etire'], autres: ['baille', 'etire', 'songe'] };
const gester = (q, n) => q && GESTES[n] && (q.geste = { n, t: performance.now() });
function jouerGeste(q, P) {
  const g = q.geste;
  if (!g) return;
  const a = (performance.now() - g.t) / 1000,
    [duree, fn] = GESTES[g.n];
  if (a > duree) return void (q.geste = null);
  if (a >= 0) fn(P, a);
}
// un éclair passe : on le suit des yeux
function suivreEclair(x, y, P) {
  let b = null,
    m = 1e9;
  for (const e of LUM.eclairs) {
    if (!(e.attente <= 0) || e.x === undefined) continue;
    const l = Math.hypot(e.x - x, e.y - y);
    if (l < m) (m = l), (b = e);
  }
  if (!b || m > innerWidth * LUM.dpr) return;
  P.yeux = [((b.x - x) / (m || 1)) * 0.12, ((b.y - y) / (m || 1)) * 0.08, 1.15];
  P.tete[0] += ((b.x - x) / (m || 1)) * 0.05;
}
const libreDeJouer = p => p.etat === 'calme' && !p.geste && PAROLE.qui !== p && PAROLE.aQui !== p;
function animerVie(dt) {
  const P = ARB.projets;
  // ce qui vient d'être validé se fête ; au premier regard, rien
  const vus = new Map();
  for (const s of CC.tous.keys()) {
    const f = champChantier(s, 'fiche');
    if (!f || f.range || f.titre === MOI) continue;
    vus.set(s, f.etat);
    const avant = VIE.etats && VIE.etats.get(s);
    if (avant && avant !== f.etat && f.etat === 'enligne') feter(f, P);
  }
  if (vus.size) VIE.etats = vus;
  for (const o of VIE.balles) {
    o.k += dt / 0.95;
    if (o.k > 0.8 && !o.pris) (o.pris = 1), gester(o.b, 'attrape');
    if (o.k >= 1 && o.reste-- > 0) Object.assign(o, { a: o.b, b: o.a, k: -0.35, pris: 0 }), gester(o.a, 'lance');
  }
  VIE.balles = VIE.balles.filter(o => o.k < 1 && P.includes(o.a) && P.includes(o.b));
  VIE.confettis = VIE.confettis.filter(o => (o.k += dt * o.v) < 1);
  if (calme.matches || CC.pack || (VIE.t -= dt) > 0) return;
  VIE.t = 1.6 + Math.random() * 2.6;
  if (SCENE.s) return;
  const L = P.filter(p => p.car && p.voir > 0.6 && libreDeJouer(p));
  if (!L.length) return;
  const p = tirer1(L),
    amis = L.filter(q => q !== p),
    q = amis.length && tirer1(amis),
    r = Math.random();
  if (q && r < 0.16 && !VIE.balles.length) (VIE.balles = [{ a: p, b: q, k: -0.3, reste: 1 + Math.floor(Math.random() * 3) }]), gester(p, 'lance');
  // un signe, que l'autre rend
  else if (q && r < 0.34) gester(p, 'salue'), (q.geste = { n: 'salue', t: performance.now() + 700 });
  // un bâillement s'attrape
  else if (q && r < 0.42) gester(p, 'baille'), (q.geste = { n: 'baille', t: performance.now() + 1500 });
  else gester(p, tirer1(MANIES[(PACKS[p.rang] || {}).cle] || MANIES.autres));
}
function feter(f, P) {
  const p = P.find(q => q.rang === packDe(f)) || P.find(q => q.nom === 'Autres');
  if (!p) return;
  for (const q of P) q !== p && gester(q, 'applaudit');
  gester(p, 'saute');
  gester(BON, 'applaudit');
  if (!calme.matches) for (let i = 0; i < 46; i++) VIE.confettis.push({ p, k: -Math.random() * 0.25, v: 0.45 + Math.random() * 0.4, a: Math.random() * 6.283, r: 0.6 + Math.random() * 2.6, c: tirer1(P).c });
  // et tous se retrouvent autour de Synapse
  const la = P.filter(q => q.car && !q.sc && q.voir > 0.9 && q.etat !== 'attend');
  if (la.length && regieLibre()) SCENE.ronde = [la.sort((a, b) => (b === p) - (a === p)).slice(0, 9), performance.now()];
  PAROLE.file = [[p, null, 'C’est validé : ' + raccourcir(f.titre, 50) + ' !', 0, 'saute'], [null, p, tirer1(['Bravo ', 'Magnifique, ', 'Beau travail, ']) + p.nom + ' !', 0, 'applaudit']];
  PAROLE.pause = 0.1;
}
// som : poser un point de lumière (6-lumiere.js)
function dessinerVie(S, som) {
  for (const o of VIE.balles) {
    const k = Math.max(0, o.k),
      H = o.a.rr * 0.9,
      dx = o.b.px - o.a.px,
      dy = o.b.py - o.a.py,
      haut = Math.min(H * 3, Math.hypot(dx, dy) * 0.35);
    for (let j = 6; j >= 0; j--) {
      const q = Math.max(0, k - j * 0.025),
        [x, y] = ecarter(o.a.px + dx * q, o.a.py + dy * q + H * 0.6 + Math.sin(q * Math.PI) * haut, H * 0.3);
      som(x, y, H * (0.75 - j * 0.07), 3, o.a.c.map((v, i) => v + (o.b.c[i] - v) * q), (j ? 0.22 : 0.85) * S.vu);
    }
  }
  for (const o of VIE.confettis) {
    if (o.k < 0) continue;
    const H = o.p.rr,
      e = 1 - Math.pow(1 - o.k, 3);
    som(o.p.px + Math.cos(o.a) * o.r * e * H, o.p.py + (Math.sin(o.a) * o.r * e + e * 0.9 - o.k * o.k * 1.6) * H, (5 - 2 * o.k) * S.dp, 3, o.c, (1 - o.k) * S.vu);
  }
  // celui qui dort : trois bouffées qui montent
  for (const p of ARB.projets) {
    if (p.etat !== 'dort' || p.geste || p.a < 0.4) continue;
    for (let i = 0; i < 3; i++) {
      const k = (S.t * 0.16 + p.ph + i / 3) % 1;
      som(p.px + (0.5 + k * 0.7 + Math.sin(S.t * 0.8 + i * 2 + p.ph) * 0.1) * p.rr, p.py + (0.8 + k * 1.3) * p.rr, (0.16 + k * 0.3) * p.rr, 3, p.c.map(v => v * 0.6 + 0.4), Math.sin(k * Math.PI) * 0.42 * p.a * S.vu);
    }
  }
}
