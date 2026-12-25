// [regles/partie.js] Une partie de « Remonter le temps ». S = HOR.creer({ joueur, graine }) ; HOR.pas(S, dt, commande) avance d'une image.
// commande (le joueur ; les robots font la leur) : { dx, dz (déplacement voulu, longueur 0 à 1), yaw, pitch, saut, tir, comp, ult, court }.
// S.ev : ce qui vient de se passer (tirs, coups, rouages, réparations…), à lire et à vider par l'affichage.
const HOR = (() => {
  const { PI, ang, monde, local, angle } = TER,
    SPOTS = [[0, -5.6], [3.2, -5], [-3.2, -5], [9.4, -5.2], [-9.4, -5.2]],
    hasard = S => {
      let s = S.graine | 0;
      s = (s + 0x6d2b79f5) | 0;
      S.graine = s;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    doux = x => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x)),
    dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  function creer(o = {}) {
    const S = {
      t: 0,
      graine: o.graine || 7,
      ev: [],
      H: { g: 0, p: PI / 3, k: 0, tourne: 0 }, // k : l'heure (combien de tours d'île)
      eq: [0, 1].map(() => ({ rouages: 0, repas: 0, temps: 0, total: 0 })),
      P: [],
      R: [], // rouages au sol
      Z: [], // zones (feu, ronces, sanctuaire, orage)
      M: [], // remparts [x, z, r, h, 0, fin]
      G: [], // arbres gardiens
      C: [], // chutes à venir (météores, bombes de lave)
      nR: 1,
      tR: 0,
      tEv: 6,
      fin: null
    };
    CHAMP.forEach((c, i) => {
      const [x, z] = monde(i, 0, -9.6);
      S.P.push({ i, eq: i % 2, x, y: 0, z, vx: 0, vy: 0, vz: 0, yaw: ang(i), pitch: 0, pv: c.pv, max: c.pv, sac: 0, arme: 'pistolet', tTir: 0, cd: 3, ult: 0, mort: 0, robot: i !== o.joueur, sonne: 0, lent: 0, brule: 0, qui: -1, tPose: 0, invul: 2, sol: true, kos: 0, morts: 0, poses: 0, ram: 0, soin: 0, ia: { t: 0, L: [], but: null, bloque: 0, px: x, pz: z, evite: 0 } });
    });
    for (let k = 0; k < 6; k++) naitre(S, k);
    return S;
  }
  // un rouage naît sur une île, là où il n'y en a pas déjà
  function naitre(S, ile) {
    const reveil = S.H.k % 6 === 0 && S.t < 1 ? -1 : (S.H.k + 1) % 6;
    const i = ile !== undefined ? ile : hasard(S) < 0.4 && reveil >= 0 ? reveil : Math.floor(hasard(S) * 6),
      L = SPOTS.map(s => monde(i, ...s)).filter(([x, z]) => !S.R.some(r => Math.hypot(r.x - x, r.z - z) < 1));
    if (!L.length) return;
    const [x, z] = L[Math.floor(hasard(S) * L.length)];
    S.R.push({ id: S.nR++, x, y: 0, z, t: S.t });
  }
  const chezSoi = p => {
    const [x, z] = local(p.i, p.x, p.z);
    return x * x + z * z < 200;
  };
  function blesse(S, q, d, qui, k) {
    if (q.mort > 0 || q.invul > 0 || S.fin) return;
    const a = qui >= 0 ? S.P[qui] : null;
    if (a && a.eq === q.eq) return;
    if (a && chezSoi(a)) d *= REG.chezSoi;
    d = Math.min(d, q.pv);
    q.pv -= d;
    q.qui = qui;
    q.tCoup = S.t;
    if (a) a.ult = Math.min(1, a.ult + d / 320);
    S.ev.push({ k: 'coup', de: qui, a: q.i, d, x: q.x, y: q.y + 1.9, z: q.z, par: k });
    if (q.pv <= 0.01) tombe(S, q, qui);
  }
  function tombe(S, q, qui) {
    q.mort = REG.retour;
    q.pv = 0;
    q.morts++;
    if (qui >= 0) {
      S.P[qui].kos++;
      S.P[qui].ult = Math.min(1, S.P[qui].ult + 0.12);
    }
    S.ev.push({ k: 'ko', de: qui, a: q.i });
    // ses rouages roulent autour de lui ; dans le vide, ils repartent sur une île
    for (; q.sac > 0; q.sac--) {
      const a = hasard(S) * PI * 2,
        x = q.x + Math.sin(a) * 1.4,
        z = q.z + Math.cos(a) * 1.4;
      if (TER.sol(x, z, 0.5, S.H).h > -1 && Math.hypot(x, z) > 5) S.R.push({ id: S.nR++, x, y: 0, z, t: S.t });
      else naitre(S);
    }
  }
  function revient(S, q) {
    const [x, z] = monde(q.i, (hasard(S) - 0.5) * 3, -9.6);
    Object.assign(q, { x, y: 0.3, z, vx: 0, vy: 0, vz: 0, pv: q.max, mort: 0, invul: 2, sonne: 0, lent: 0, brule: 0, yaw: ang(q.i), arme: q.arme });
    q.ia.L = [];
    q.ia.but = null;
    S.ev.push({ k: 'retour', a: q.i });
  }
  // là où tombe le regard : le premier sol ou mur, à d mètres au plus
  function vise(S, p, max) {
    const cp = Math.cos(p.pitch),
      dx = -Math.sin(p.yaw) * cp,
      dy = Math.sin(p.pitch),
      dz = -Math.cos(p.yaw) * cp,
      oy = p.y + 1.6;
    let t = Math.min(max, TER.mur(p.x, oy, p.z, dx, dy, dz, max, S.M));
    if (dy < 0) t = Math.min(t, oy / -dy);
    return { x: p.x + dx * t, z: p.z + dz * t };
  }
  const autour = (S, x, z, r, eq, f) => {
    for (const q of S.P) if (q.eq !== eq && !(q.mort > 0) && Math.hypot(q.x - x, q.z - z) < r) f(q);
  };
  function tir(S, p) {
    const A = ARMES[p.arme],
      oy = p.y + 1.6;
    p.tTir = 1 / A.cad;
    if (A.cone) {
      // flammes et masse : tout ce qui est devant
      autour(S, p.x, p.z, A.por + 0.5, p.eq, q => {
        const d = dist(p, q),
          a = Math.abs(angle(Math.atan2(p.x - q.x, p.z - q.z) - p.yaw));
        if ((a < A.cone || d < 1.2) && Math.abs(q.y - p.y) < 2.6 && TER.mur(p.x, oy, p.z, (q.x - p.x) / d, 0, (q.z - p.z) / d, d, S.M) === Infinity) touche(S, p, q, A.d, d);
      });
      S.ev.push({ k: 'tir', de: p.i, arme: p.arme, x: p.x, y: oy, z: p.z, yaw: p.yaw, pitch: p.pitch, l: A.por });
      return;
    }
    const n = A.n || 1,
      cumul = new Map();
    for (let k = 0; k < n; k++) {
      const yaw = p.yaw + (hasard(S) - 0.5) * 2 * A.ouv,
        pit = p.pitch + (hasard(S) - 0.5) * 2 * A.ouv,
        cp = Math.cos(pit),
        dx = -Math.sin(yaw) * cp,
        dy = Math.sin(pit),
        dz = -Math.cos(yaw) * cp;
      let l = Math.min(A.por, TER.mur(p.x, oy, p.z, dx, dy, dz, A.por, S.M)),
        qui = null,
        tete = false;
      for (const q of S.P) {
        if (q.eq === p.eq || q.mort > 0) continue;
        // le corps : une colonne de 0,55 m de rayon, haute de 2 m ; la tête est le haut
        const ex = q.x - p.x,
          ez = q.z - p.z,
          c = dx * dx + dz * dz,
          t = (ex * dx + ez * dz) / (c || 1);
        if (t <= 0 || t > l) continue;
        const h = oy + dy * t - q.y;
        if (Math.hypot(ex - dx * t, ez - dz * t) < 0.55 && h > 0 && h < 2.05) (l = t), (qui = q), (tete = h > 1.55);
      }
      if (qui) cumul.set(qui, (cumul.get(qui) || 0) + A.d * (tete ? (p.arme === 'sniper' ? 2 : 1.5) : 1) * (A.n ? Math.max(0.35, 1 - l / 26) : 1));
      if (k < 4) S.ev.push({ k: 'tir', de: p.i, arme: p.arme, x: p.x, y: oy, z: p.z, yaw, pitch: pit, l, muet: k > 0 });
    }
    for (const [q, d] of cumul) touche(S, p, q, d, dist(p, q));
  }
  // un coup d'arme : l'élément du champion s'y ajoute
  function touche(S, p, q, d, l) {
    const el = CHAMP[p.i].el;
    if (el === 'vent' && l > 25) d *= 1.2;
    blesse(S, q, d, p.i, p.arme);
    if (el === 'feu' || el === 'bois') (q.brule = 2), (q.brulePar = p.i);
    if (el === 'eau') q.lent = Math.max(q.lent, 0.8);
    if (el === 'terre' && !(q.mort > 0)) (q.vx += ((q.x - p.x) / (l || 1)) * 3), (q.vz += ((q.z - p.z) / (l || 1)) * 3);
    if (el === 'elec') {
      const v = S.P.find(v => v !== q && v.eq === q.eq && !(v.mort > 0) && dist(v, q) < 7);
      if (v) blesse(S, v, d * 0.3, p.i, 'arc');
    }
  }
  function competence(S, p) {
    const v = vise(S, p, 24),
      e = p.eq,
      i = p.i;
    p.cd = CHAMP[i].cd;
    let r = 5;
    if (i === 0) autour(S, v.x, v.z, 5, e, q => blesse(S, q, 45, i, 'Orbe')), S.Z.push({ k: 'feu', x: v.x, z: v.z, r: 3.5, t: 3, eq: e, de: i, dps: 9 });
    if (i === 1) (p.vx = Math.sin(p.yaw) * 19), (p.vz = Math.cos(p.yaw) * 19), (p.vy = 9), (p.sol = false), (v.x = p.x), (v.z = p.z);
    if (i === 2) {
      (v.x = p.x), (v.z = p.z), (r = 9);
      autour(S, p.x, p.z, 9, e, q => {
        const d = dist(p, q) || 1;
        blesse(S, q, 18, i, 'Répulsion');
        (q.vx += ((q.x - p.x) / d) * 15), (q.vz += ((q.z - p.z) / d) * 15), (q.vy = 5), (q.sol = false), (q.lent = 2);
      });
      for (const q of S.P) if (q.eq === e && !(q.mort > 0) && dist(p, q) < 10) soigne(S, p, q, 30);
    }
    if (i === 3) S.Z.push({ k: 'ronces', x: v.x, z: v.z, r: 5, t: 4.5, eq: e, de: i, dps: 9, lent: 1 });
    if (i === 4) {
      const c = Math.cos(p.yaw), s = -Math.sin(p.yaw), dx = -Math.sin(p.yaw) * 3.2, dz = -Math.cos(p.yaw) * 3.2;
      for (let k = -2; k <= 2; k++) S.M.push([p.x + dx + c * k * 1.2, p.z + dz + s * k * 1.2, 0.75, p.y + 2.6, p.y - 0.5, S.t + 7]);
      (v.x = p.x + dx), (v.z = p.z + dz);
    }
    if (i === 5) (p.vx = -Math.sin(p.yaw) * 34), (p.vz = -Math.cos(p.yaw) * 34), (p.file = 0.4), (p.touches = []), (p.invul = Math.max(p.invul, 0.45)), (v.x = p.x), (v.z = p.z);
    S.ev.push({ k: 'comp', de: i, x: v.x, y: p.y, z: v.z, r, yaw: p.yaw });
  }
  function ultime(S, p) {
    const v = vise(S, p, 32),
      e = p.eq,
      i = p.i;
    p.ult = 0;
    let r = 9;
    if (i === 0) for (let k = 0; k < 8; k++) S.C.push({ k: 'meteore', x: v.x + (hasard(S) - 0.5) * 13, z: v.z + (hasard(S) - 0.5) * 13, t: 0.7 + k * 0.35, d: 38, r: 4, eq: e, de: i });
    if (i === 1) {
      const A = ARMES.sniper, garde = p.arme, dx = -Math.sin(p.yaw), dz = -Math.cos(p.yaw);
      for (const q of S.P) {
        if (q.eq === e || q.mort > 0) continue;
        const t = (q.x - p.x) * dx + (q.z - p.z) * dz;
        if (t > 0 && Math.hypot(q.x - p.x - dx * t, q.z - p.z - dz * t) < 1.8) blesse(S, q, 85, i, 'Tir perçant');
      }
      p.arme = garde;
      S.ev.push({ k: 'perce', de: i, x: p.x, y: p.y + 1.6, z: p.z, yaw: p.yaw, l: A.por });
    }
    if (i === 2) (v.x = p.x), (v.z = p.z), S.Z.push({ k: 'sanctuaire', x: p.x, z: p.z, r: 9, t: 8, eq: e, de: i, dps: 5, lent: 1, soin: 13 });
    if (i === 3) for (let k = 0; k < 3; k++) S.G.push({ x: p.x + Math.sin(p.yaw + 2.1 * k) * 2.6, y: p.y, z: p.z + Math.cos(p.yaw + 2.1 * k) * 2.6, t: 12, tTir: 0.4 * k, eq: e, de: i });
    if (i === 4) {
      (v.x = p.x), (v.z = p.z), (r = 11);
      autour(S, p.x, p.z, 11, e, q => (blesse(S, q, 40, i, 'Onde de choc'), (q.sonne = 1.6)));
    }
    if (i === 5) S.Z.push({ k: 'orage', x: v.x, z: v.z, r: 7, t: 6, eq: e, de: i, eclair: 0 });
    S.ev.push({ k: 'ult', de: i, x: v.x, y: p.y, z: v.z, r });
  }
  const soigne = (S, p, q, v) => {
    const s = Math.min(v, q.max - q.pv);
    q.pv += s;
    p.soin += s;
  };
  const muree = (S, x, z) => S.M.some(m => Math.hypot(m[0] - x, m[1] - z) < m[2]);

  // un pas d'un champion ; dt est déjà ralenti si l'autre équipe tient le temps
  function bouge(S, p, dt, c) {
    if (p.sonne > 0) c = { dx: 0, dz: 0, yaw: p.yaw, pitch: p.pitch };
    p.yaw = c.yaw;
    p.pitch = c.pitch;
    const loge = local(1, p.x, p.z),
      airVent = (S.H.k + 1) % 6 === 1 && loge[0] ** 2 + loge[1] ** 2 < 220,
      v = (c.court ? 11.5 : 8.6) * (p.i === 5 ? 1.08 : 1) * (p.lent > 0 ? 0.55 : 1) * (1 - 0.05 * p.sac),
      s0 = TER.sol(p.x, p.z, p.y, S.H);
    // porté par l'aiguille qui tourne
    if (p.sol && s0.porte && S.H.dg && S.H.vit) {
      const a = S.H.dg, X = p.x;
      p.x = X * Math.cos(a) + p.z * Math.sin(a);
      p.z = -X * Math.sin(a) + p.z * Math.cos(a);
      p.yaw += a;
      p.tourne = a;
    } else p.tourne = 0;
    const m = Math.hypot(c.dx, c.dz) || 1,
      k = Math.min(1, m) / m,
      frein = p.file > 0 ? 0 : p.sol ? 7 : 0.9;
    p.x += (c.dx * k * v * (p.file > 0 ? 0 : 1) + p.vx) * dt;
    p.z += (c.dz * k * v * (p.file > 0 ? 0 : 1) + p.vz) * dt;
    p.vx *= Math.exp(-frein * dt);
    p.vz *= Math.exp(-frein * dt);
    if (p.file > 0) {
      p.file -= dt;
      autour(S, p.x, p.z, 1.9, p.eq, q => {
        if (!p.touches.includes(q.i)) p.touches.push(q.i), blesse(S, q, 35, p.i, 'Fulgurance');
      });
      if (p.file <= 0) (p.vx *= 0.15), (p.vz *= 0.15);
    }
    TER.pousse(p, 0.42, S.M);
    p.marche = Math.min(1, m) * (c.dx || c.dz ? 1 : 0);
    const s = TER.sol(p.x, p.z, p.y, S.H);
    if (c.saut && p.sol) (p.vy = 9.2), (p.sol = false), S.ev.push({ k: 'saut', a: p.i });
    p.vy -= (airVent ? 11 : 22) * dt;
    p.y += p.vy * dt;
    if (p.y <= s.h && p.vy <= 0) (p.y = s.h), (p.vy = 0), (p.sol = true);
    else if (p.y > s.h + 0.02) p.sol = p.vy <= 0 && p.y - s.h < 0.4 && s.h > TER.VIDE ? ((p.y = s.h), (p.vy = 0), true) : false;
    // les tremplins : on part loin, droit devant
    for (const [x, z] of TER.TREMPLINS)
      if (p.y < 0.6 && Math.hypot(p.x - x, p.z - z) < 1.3 && p.vy <= 0) {
        const a = c.dx || c.dz ? Math.atan2(c.dx, c.dz) : p.yaw + PI;
        (p.vy = 18), (p.vx = Math.sin(a) * 15), (p.vz = Math.cos(a) * 15), (p.sol = false), (p.y += 0.3);
        S.ev.push({ k: 'tremplin', a: p.i, x, z });
      }
    if (p.y < -28) {
      const q = p.qui >= 0 && S.t - (p.tCoup || -9) < 5 ? p.qui : -1;
      S.ev.push({ k: 'vide', a: p.i });
      tombe(S, p, q);
    }
    p.tTir -= dt * (chezSoi(p) ? REG.chezSoi : 1);
    if (p.sonne > 0) return;
    if (c.tir && p.tTir <= 0) tir(S, p);
    if (c.comp && p.cd <= 0) competence(S, p);
    if (c.ult && p.ult >= 1) ultime(S, p);
  }

  // l'heure : les aiguilles, et l'île que montre la petite se réveille
  function horloge(S, dt) {
    const H = S.H,
      k = Math.floor(S.t / REG.heure);
    if (k !== H.k) {
      H.k = k;
      S.tEv = REG.tourne + 1.5;
      S.ev.push({ k: 'heure', n: k, ile: (k + 1) % 6 });
    }
    const u = k ? doux((S.t - k * REG.heure) / REG.tourne) : 1,
      g = (PI / 3) * (k ? k - 1 + u : 0);
    H.dg = g - H.g;
    H.g = g;
    H.p = g + PI / 3;
    H.vit = u < 1;
    H.reste = REG.heure * (k + 1) - S.t;
    if (H.vit) return;
    // l'île réveillée
    const i = (k + 1) % 6;
    S.tEv -= dt;
    if (i === 3) for (const q of S.P) if (!(q.mort > 0) && dansIle(q, 3)) q.pv = Math.min(q.max, q.pv + 7 * dt);
    if (i === 5) {
      const u = S.t % 5;
      H.foudre = u < 1.8;
      if (H.foudre) for (const q of S.P) {
        if (q.mort > 0 || !dansIle(q, 5) || q.y > 3) continue;
        const [x, z] = local(5, q.x, q.z);
        // l'arc va d'une bobine à l'autre : (−8,2 ; −3,4) → (0 ; −8,2) → (8,2 ; −3,4)
        if (Math.abs(x) < 8.2 && Math.abs(z - (-8.2 + (Math.abs(x) / 8.2) * 4.8)) < 0.9) blesse(S, q, 26 * dt * 2, -1, 'foudre');
      }
    } else H.foudre = false;
    if (S.tEv > 0) return;
    S.tEv = 8;
    if (i === 0) for (let n = 0; n < 4; n++) {
      const [x, z] = monde(0, (hasard(S) - 0.5) * 20, -3 - hasard(S) * 8);
      S.C.push({ k: 'lave', x, z, t: 1.4 + n * 0.25, d: 30, r: 2.8, eq: -1, de: -1 });
    }
    if (i === 2) S.requin = { t: 0 }, S.ev.push({ k: 'requin' });
    if (i === 4) S.colosse = 1.5, S.ev.push({ k: 'colosse' });
  }
  const dansIle = (q, i) => {
    const [x, z] = local(i, q.x, q.z);
    return x * x + z * z < 205;
  };

  function pas(S, dt, cmd) {
    if (S.fin) return;
    S.t += dt;
    horloge(S, dt);
    // les coups de l'île : le requin traverse le lagon jusqu'au quai, le colosse frappe le sol (il faut sauter)
    if (S.requin) {
      S.requin.t += dt / 2.2;
      const z = -1 - 11 * S.requin.t;
      if (S.requin.t > 0.75) for (const q of S.P) {
        const [a, b] = local(2, q.x, q.z);
        if (Math.abs(a - 0.5) < 2.2 && Math.abs(b - z) < 2.2 && q.y < 3 && !S.requin[q.i]) (S.requin[q.i] = 1), blesse(S, q, 40, -1, 'requin');
      }
      if (S.requin.t >= 1) S.requin = null;
    }
    if (S.colosse > 0 && (S.colosse -= dt) <= 0) {
      S.ev.push({ k: 'frappe' });
      for (const q of S.P) if (!(q.mort > 0) && dansIle(q, 4) && q.sol) blesse(S, q, 22, -1, 'colosse'), (q.sonne = 0.9);
    }
    S.M = S.M.filter(m => m[5] > S.t);
    for (const c of S.C) if ((c.t -= dt) <= 0) {
      S.ev.push({ k: 'impact', x: c.x, z: c.z, r: c.r, de: c.de });
      autour(S, c.x, c.z, c.r, c.eq, q => blesse(S, q, c.d, c.de, c.k === 'lave' ? 'lave' : 'Météores'));
    }
    S.C = S.C.filter(c => c.t > 0);
    for (const z of S.Z) {
      z.t -= dt;
      autour(S, z.x, z.z, z.r, z.eq, q => {
        if (z.dps) blesse(S, q, z.dps * dt, z.de, z.k);
        if (z.lent) q.lent = Math.max(q.lent, 0.3);
      });
      if (z.soin) for (const q of S.P) if (q.eq === z.eq && !(q.mort > 0) && Math.hypot(q.x - z.x, q.z - z.z) < z.r) soigne(S, S.P[z.de], q, z.soin * dt);
      if (z.k === 'orage' && (z.eclair -= dt) <= 0) {
        z.eclair = 0.45;
        autour(S, z.x, z.z, z.r, z.eq, q => (blesse(S, q, 13, z.de, 'Déchaînement'), S.ev.push({ k: 'eclair', x: q.x, y: q.y, z: q.z })));
      }
    }
    S.Z = S.Z.filter(z => z.t > 0);
    for (const g of S.G) {
      g.t -= dt;
      if ((g.tTir -= dt) > 0) continue;
      g.tTir = 0.8;
      let b = null, d0 = 26;
      for (const q of S.P) if (q.eq !== g.eq && !(q.mort > 0) && dist(g, q) < d0) (d0 = dist(g, q)), (b = q);
      if (b) blesse(S, b, 7, g.de, 'Gardiens'), S.ev.push({ k: 'fleche', x: g.x, y: g.y + 2, z: g.z, X: b.x, Y: b.y + 1, Z: b.z });
    }
    S.G = S.G.filter(g => g.t > 0);
    for (const e of S.eq) e.temps = Math.max(0, e.temps - dt);
    for (const p of S.P) {
      if (p.mort > 0) {
        if ((p.mort -= dt) <= 0) revient(S, p);
        continue;
      }
      const ralenti = S.eq[1 - p.eq].temps > 0,
        d = ralenti ? dt * REG.lent : dt;
      p.ralenti = ralenti;
      p.invul -= dt;
      p.sonne -= dt;
      p.lent -= dt;
      p.cd = Math.max(0, p.cd - d * (chezSoi(p) ? REG.chezSoi : 1));
      if (p.brule > 0) (p.brule -= dt), blesse(S, p, (p.brulePar === 3 ? 3 : 5) * dt, p.brulePar, 'brulure');
      if (p.mort > 0) continue;
      if (S.t - (p.tCoup || -9) > 5) p.pv = Math.min(p.max, p.pv + (chezSoi(p) ? 12 : 5) * dt);
      bouge(S, p, d, p.robot ? IA.pense(S, p, dt) : cmd || { dx: 0, dz: 0, yaw: p.yaw, pitch: p.pitch });
      if (p.mort > 0) continue;
      // les rouages
      if (p.sac < REG.sac) {
        const k = S.R.findIndex(r => Math.abs(p.y - r.y) < 2 && dist(p, r) < 1.7);
        if (k >= 0) S.R.splice(k, 1), p.sac++, p.ram++, S.ev.push({ k: 'ramasse', a: p.i, n: p.sac });
      }
      // l'arme de l'île
      for (let i = 0; i < 6; i++) {
        const [x, z] = monde(i, 2.2, -10.4);
        if (p.arme !== CHAMP[i].arme && Math.abs(p.x - x) < 1.5 && Math.abs(p.z - z) < 1.5 && Math.hypot(p.x - x, p.z - z) < 1.5 && p.y < 2 && p.surArme !== i && (!p.robot || p.arme === 'pistolet')) {
          p.arme = CHAMP[i].arme;
          p.surArme = i;
          S.ev.push({ k: 'arme', a: p.i, arme: p.arme });
        }
      }
      // le coffre, au bout de la petite aiguille : pleine vie et l'ultime chargé, une fois par heure
      if (S.coffre !== S.H.k && Math.hypot(p.x - Math.sin(S.H.p) * 25, p.z - Math.cos(S.H.p) * 25) < 2.2 && p.y < 2.5 && p.y > -1) {
        S.coffre = S.H.k;
        p.pv = p.max;
        p.ult = 1;
        S.ev.push({ k: 'coffre', a: p.i });
      }
      // poser au sablier
      p.tPose -= dt;
      if (p.sac > 0 && p.tPose <= 0 && Math.hypot(p.x, p.z) < REG.rDepot) {
        const e = S.eq[p.eq];
        p.sac--;
        p.poses++;
        p.tPose = REG.posee;
        p.ult = Math.min(1, p.ult + 0.08);
        e.rouages++;
        e.total++;
        S.ev.push({ k: 'pose', a: p.i, eq: p.eq, n: e.rouages });
        if (e.rouages >= REG.parRepa) {
          e.rouages = 0;
          e.repas++;
          e.temps = REG.temps;
          S.eq[1 - p.eq].temps = 0;
          S.ev.push({ k: 'repare', a: p.i, eq: p.eq, n: e.repas });
          if (e.repas >= REG.repas) finir(S, p.eq, 'repare');
        } else if (S.t >= REG.duree) finir(S, p.eq, 'minuit');
      }
    }
    if ((S.tR += dt) > REG.naissance) {
      S.tR = 0;
      if (S.R.length < REG.rouages) naitre(S);
    }
    // minuit : le plus avancé gagne ; à égalité, le prochain rouage posé décide
    if (S.t >= REG.duree && !S.fin && S.eq[0].total !== S.eq[1].total) finir(S, S.eq[0].total > S.eq[1].total ? 0 : 1, 'minuit');
  }
  function finir(S, eq, comment) {
    if (S.fin) return;
    S.fin = { eq, comment, t: S.t };
    S.ev.push({ k: 'fin', eq, comment });
  }
  return { creer, pas, hasard, chezSoi, muree, dist, vise };
})();
