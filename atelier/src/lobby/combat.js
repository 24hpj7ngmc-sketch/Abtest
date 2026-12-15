// [lobby/combat.js] Tirer au lobby (V15.4) : avec l'arme en main, Tir tire vraiment avec les chiffres de partie de L'Île des Cinq (dégâts, cadence, portée, critique, plombs, perçant, élément, bonus du héros, de l'arme, de la maîtrise) ;
// traçantes, impacts, sons, recul ; des mannequins d'entraînement près de l'Arsenal qui montrent les dégâts ; en multi, les balles touchent les autres joueurs « pour rire » (chiffre, recul, flash rouge : personne ne meurt, aucune pénalité).
// Le village ne prend rien : les balles s'arrêtent sur le décor sans le blesser. Rien de tout cela n'entre dans la sauvegarde. Les compétences et les ultimes sont dans combat-comp.js, le réseau dans combat-multi.js.
// ---------- l'état du combat du lobby ----------
// cd : recharge du tir · ab, ult : recharge de la compétence (3 s) et de l'ultime (10 s) · cols : cercles de collision des mannequins · tmp : obstacles temporaires (blocs du Rempart) · kx, kz : le recul subi (m/s)
// tr, ht : mes derniers tirs et mes derniers coups sur d'autres joueurs, tels qu'ils partent dans la présence (combat-multi.js) · zones : les effets qui durent (ronces, flammes, orage…)
const CB = {
  cd: 0,
  ab: 0,
  ult: 0,
  abMax: 3,
  ultMax: 10,
  mans: [],
  manSig: '',
  cols: [],
  tmp: [],
  zones: [],
  fx: [],
  parts: [],
  nums: [],
  grp: null,
  tr: [],
  trN: 0,
  ht: [],
  htN: 0,
  kx: 0,
  kz: 0,
  slow: 0,
  flash: 0,
  shake: 0,
  recu: [],
  padSig: '',
  cast: null,
  castN: 0,
  lastTir: 0
};
const cbR = Math.random,
  cbFmt = d => (d >= 10 ? String(Math.round(d)) : d.toFixed(1).replace('.', ','));
// ---------- les ingrédients du dessin : halos par élément, anneaux, traces, étincelles, chiffres flottants ----------
const cbGlow = {},
  cbGM = el => cbGlow[el] || (cbGlow[el] = glowM(new THREE.Color((EL[el] || EL.feu).c).getHex(), 0.95)),
  cbRingG = new THREE.RingGeometry(0.86, 1, 44),
  cbBoxG = new THREE.BoxGeometry(1, 1, 1),
  cbDiscG = new THREE.CircleGeometry(1, 40),
  cbConeG = new THREE.ConeGeometry(0.5, 1, 6),
  cbCylG = new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  cbSmokeM = new THREE.SpriteMaterial({
    map: glowT,
    color: 0x9a9fa6,
    transparent: true,
    opacity: 0.4,
    depthWrite: false
  });
const cbCol = el => new THREE.Color((EL[el] || EL.feu).c).getHex();
// une étincelle (halo qui retombe et rétrécit) ; mat : un SpriteMaterial (par défaut le halo de l'élément)
function cbPart(x, y, z, vx, vy, vz, mat, life, s, g) {
  if (CB.parts.length > 170) return;
  const m = new THREE.Sprite(mat);
  m.position.set(x, y, z);
  m.scale.setScalar(s);
  lob.add(m);
  CB.parts.push({ m, vx, vy, vz, t: 0, life, s, g: g === undefined ? 14 : g });
}
function cbBurst(x, y, z, el, n, pw) {
  for (let i = 0; i < n; i++) {
    const a = cbR() * 6.283,
      sp = (2 + cbR() * 4) * pw;
    cbPart(x, y, z, Math.cos(a) * sp, (3 + cbR() * 5) * pw, Math.sin(a) * sp, cbGM(el), 0.45 + cbR() * 0.4, 0.7, 18);
  }
}
function cbSmoke(x, y, z, n) {
  for (let i = 0; i < n; i++)
    cbPart(
      x + (cbR() - 0.5) * 0.5,
      y,
      z + (cbR() - 0.5) * 0.5,
      (cbR() - 0.5) * 0.8,
      1 + cbR(),
      (cbR() - 0.5) * 0.8,
      cbSmokeM,
      0.7 + cbR() * 0.5,
      1.4 + cbR(),
      0
    );
}
// un halo bref (éclair de bouche, impact)
function cbFlash(x, y, z, s, el) {
  cbPart(x, y, z, 0, 0, 0, cbGM(el), 0.09, s, 0);
}
// un anneau au sol qui s'élargit jusqu'à r puis s'éteint
function cbRing(x, y, z, r, el, dur, w) {
  if (CB.fx.length > 60) return;
  const m = new THREE.Mesh(
    cbRingG,
    new THREE.MeshBasicMaterial({
      color: cbCol(el),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 0.15, z);
  lob.add(m);
  CB.fx.push({ m, r, t: 0, dur: dur || 0.5, k: 'ring', w: w || 1 });
}
// une trace lumineuse d'un point à un autre (traçante, éclair, trait de vent) ; w : son épaisseur
function cbBeam(x1, y1, z1, x2, y2, z2, el, w, dur, col) {
  const dx = x2 - x1,
    dy = y2 - y1,
    dz = z2 - z1,
    l = Math.hypot(dx, dy, dz);
  if (l < 0.05 || CB.fx.length > 70) return;
  const m = new THREE.Mesh(
    cbBoxG,
    new THREE.MeshBasicMaterial({
      color: col || cbCol(el),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.asin(dy / l), Math.atan2(dx, dz), 0);
  m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
  m.scale.set(w || 0.05, w || 0.05, l);
  lob.add(m);
  CB.fx.push({ m, t: 0, dur: dur || 0.1, k: 'beam', w: w || 0.05 });
}
// les chiffres flottants : un sprite par coup, texture partagée par texte et couleur
const cbNumTex = new Map();
function cbNumTexOf(txt, col, big) {
  const k = txt + '|' + col + '|' + (big ? 1 : 0);
  let t = cbNumTex.get(k);
  if (!t) {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 72;
    const g = c.getContext('2d');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 ' + (big ? 52 : 42) + "px 'Chakra Petch',sans-serif";
    g.lineWidth = 7;
    g.strokeStyle = 'rgba(10,14,40,.9)';
    g.strokeText(txt, 96, 38);
    g.fillStyle = col;
    g.fillText(txt, 96, 38);
    t = new THREE.CanvasTexture(c);
    if (cbNumTex.size > 140) {
      for (const q of cbNumTex.values()) if (q.dispose) q.dispose();
      cbNumTex.clear();
    }
    cbNumTex.set(k, t);
  }
  return t;
}
function cbNum(x, y, z, d, el, crit) {
  if (CB.nums.length > 40) {
    const o = CB.nums.shift();
    lob.remove(o.m);
    o.m.material.dispose();
  }
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: cbNumTexOf(cbFmt(d), (EL[el] || EL.feu).c, crit),
      transparent: true,
      depthTest: false,
      depthWrite: false
    })
  );
  m.renderOrder = 20;
  m.position.set(x + (cbR() - 0.5) * 0.5, y, z + (cbR() - 0.5) * 0.5);
  lob.add(m);
  CB.nums.push({ m, t: 0, y0: m.position.y, big: crit ? 1.35 : 1 });
}
// ---------- les mannequins d'entraînement (près de l'Arsenal) ----------
// Leur place est choisie dans la zone devant l'Arsenal : ni sur un chemin, ni contre une porte, ni dans un obstacle. Ils vacillent quand ils encaissent, affichent les chiffres et le total des 5 dernières secondes, ne meurent jamais.
// tete : hauteur (depuis les pieds) où commence la tête. Mannequin : sa sphère de tête va de 1,45 à 1,87 m, le chapeau jusqu'à 2,05 (gfx/models/lobby.js). Avatar d'un pote : un humanoïde de 1,85 m, la tête = les 35 derniers cm.
// (touche, V17.1) même valeur dans les trois parties, contrat TOUCHE : × 1,5 pour toute arme, × 2 au sniper ; la mêlée n'en a pas (au lobby il n'y a pas de mêlée)
const CBMAN = { r: 0.55, h: 2.05, win: 5, tete: 1.45 },
  CBPL = { r: 0.5, h: 1.85, tete: 1.5 },
  TETE_MULT = 1.5,
  TETE_SNIPER = 2;
function cbRoadD(x, z) {
  let d = 1e9;
  for (const e of ROADS.edges) {
    const vx = e.bx - e.ax,
      vz = e.bz - e.az,
      l2 = vx * vx + vz * vz || 1,
      t = Math.max(0, Math.min(1, ((x - e.ax) * vx + (z - e.az) * vz) / l2));
    d = Math.min(d, Math.hypot(x - e.ax - vx * t, z - e.az - vz * t) - 2.8);
  }
  for (const n of ROADS.nodes) d = Math.min(d, Math.hypot(x - n.x, z - n.z) - n.R);
  return d;
}
function cbManSpots(B) {
  const u = vilV.get(B.id) && vilV.get(B.id).userData;
  if (!u || !u.porte) return [];
  const q = vilMonde(B, u.porte[0], u.porte[1]),
    o = vilMonde(B, 0, 0),
    f0 = [q[0] - o[0], q[1] - o[1]],
    fl = Math.hypot(f0[0], f0[1]) || 1,
    fx = f0[0] / fl,
    fz = f0[1] / fl,
    px = q[0] + fx * 9,
    pz = q[1] + fz * 9,
    cer = lobCercles(true),
    portes = [];
  for (const C of save.vil) {
    const g = vilV.get(C.id);
    if (g && g.userData.porte) portes.push(vilMonde(C, g.userData.porte[0], g.userData.porte[1]));
  }
  const cand = [];
  for (let r = 4; r <= 20; r += 2)
    for (let a = 0; a < 6.283; a += 0.2) {
      const x = q[0] + Math.cos(a) * r,
        z = q[1] + Math.sin(a) * r;
      if (Math.hypot(x, z) > RI - 6) continue;
      if (cer.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] + 1.5)) continue;
      if (portes.some(p => Math.hypot(x - p[0], z - p[1]) < 7)) continue;
      if (cbRoadD(x, z) < 1.8) continue;
      if (Math.abs(hAt(x + 1, z) - hAt(x, z)) > 0.5 || Math.abs(hAt(x, z + 1) - hAt(x, z)) > 0.5) continue;
      cand.push({ x, z, d: Math.hypot(x - px, z - pz) });
    }
  cand.sort((a, b) => a.d - b.d);
  const out = [];
  for (const c of cand) {
    if (out.length >= 4) break;
    if (out.every(p => Math.hypot(p.x - c.x, p.z - c.z) > 3.4)) out.push({ x: c.x, z: c.z, yaw: Math.atan2(fx, fz) });
  }
  return out;
}
function cbManMake(s) {
  const g = mdlOf('lob.mannequin', {}, 'm', { cast: false }),
    l = lobLabel(3.1, 1.03);
  l.position.set(0, 2.75, 0);
  g.add(l);
  g.position.set(s.x, hAt(s.x, s.z), s.z);
  g.rotation.y = s.yaw;
  lob.add(g);
  return {
    g,
    l,
    x: s.x,
    z: s.z,
    y: hAt(s.x, s.z),
    yaw: s.yaw,
    hist: [],
    sx: 0,
    sz: 0,
    vx: 0,
    vz: 0,
    wob: 0,
    el: 'feu',
    tot: -1,
    slow: 0,
    stun: 0
  };
}
// à chaque image : la zone d'entraînement suit l'Arsenal (refaite quand le village, l'île ou le sol changent)
function cbManSync() {
  const B = save.vil.find(b => b.t === 'armes'),
    g = B && vilV.get(B.id),
    // (qualité) les chemins aussi : ceux du nouvel Arsenal arrivent après lui ; sans eux, des mannequins restaient plantés sur le chemin
    sig =
      B && g
        ? [
            B.id,
            B.x,
            B.z,
            B.r,
            RI,
            save.vil.length,
            VISIT.on ? 1 : 0,
            g.userData.porte ? 1 : 0,
            ROADS.edges.length
          ].join()
        : '';
  if (sig === CB.manSig) return;
  CB.manSig = sig;
  for (const M of CB.mans) lob.remove(M.g);
  CB.mans = [];
  CB.cols = [];
  if (!sig) return;
  for (const s of cbManSpots(B)) {
    const M = cbManMake(s);
    CB.mans.push(M);
    CB.cols.push([M.x, M.z, 0.5]);
  }
}
const cbSum = M => M.hist.reduce((a, h) => a + h[1], 0);
function cbManTick(M, dt, now) {
  while (M.hist.length && now - M.hist[0][0] > CBMAN.win * 1000) M.hist.shift();
  // le vacillement : le corps pivote autour de son pied sous le coup, revient en oscillant ; étourdi, il tourne un instant
  const k = Math.min(1, dt * 7);
  M.vx += (-M.sx * 60 - M.vx * 6) * dt;
  M.vz += (-M.sz * 60 - M.vz * 6) * dt;
  M.sx += M.vx * dt;
  M.sz += M.vz * dt;
  M.stun = Math.max(0, M.stun - dt);
  M.slow = Math.max(0, M.slow - dt);
  const c = M.g.userData.nodes.corps,
    cy = Math.cos(M.yaw),
    sy = Math.sin(M.yaw),
    // les pentes mondiales (sx le long de x, sz le long de z) ramenées au repère du mannequin
    lx = M.sx * cy - M.sz * sy,
    lz = M.sx * sy + M.sz * cy;
  c.rotation.z = Math.max(-0.7, Math.min(0.7, -lx));
  c.rotation.x = Math.max(-0.7, Math.min(0.7, lz));
  c.rotation.y = M.stun > 0 ? Math.sin(now / 60) * 0.5 : 0;
  const tot = cbSum(M),
    vu = Math.hypot(LB.x - M.x, LB.z - M.z) < 45;
  M.l.visible = vu;
  const sg = Math.round(tot * 10);
  if (vu && sg !== M.tot) {
    M.tot = sg;
    lobText(M.l, cbFmt(tot), 'dégâts sur ' + CBMAN.win + ' s', (EL[M.el] || EL.feu).c);
  }
}
// ---------- les cibles : mannequins et autres joueurs du salon ----------
// { k : 'man' | 'pl', ref, id, x, y, z (les pieds), r, h } ; le dragon du ciel (k : 'dra', lobby/dragon.js) a sa liste à part, drgCibles() : seuls les tirs le touchent
function cbTargets() {
  const L = [];
  for (const M of CB.mans)
    L.push({ k: 'man', ref: M, id: 'm' + L.length, x: M.x, y: M.y, z: M.z, r: CBMAN.r, h: CBMAN.h, tete: CBMAN.tete });
  if (typeof LN === 'object' && LN.av)
    for (const id in LN.av) {
      const o = LN.av[id];
      if (o && o.g && o.g.visible !== false)
        L.push({ k: 'pl', ref: o, id, x: o.x, y: o.y, z: o.z, r: CBPL.r, h: CBPL.h, tete: CBPL.tete });
    }
  return L;
}
// t d'entrée du rayon (origine o, direction d) dans un cylindre vertical : -1 si manqué
function cbCyl(o, d, cx, cz, y0, h, r) {
  const dx = o[0] - cx,
    dz = o[2] - cz,
    a = d[0] * d[0] + d[2] * d[2];
  if (a < 1e-9) return -1;
  const b = dx * d[0] + dz * d[2],
    c = dx * dx + dz * dz - r * r,
    D = b * b - a * c;
  if (D < 0) return -1;
  const t = c < 0 ? 0 : (-b - Math.sqrt(D)) / a;
  if (t < 0) return -1;
  const y = o[1] + d[1] * t;
  return y < y0 - 0.05 || y > y0 + h ? -1 : t;
}
// (V17.5) le rayon et une cible : un cylindre debout (mannequin, joueur) ; une boule pour le dragon du ciel, qu'on vise d'en dessous (le test du cylindre ne voit que son flanc : un tir qui entre par le dessous serait manqué)
function cbCible(o, d, g) {
  if (g.k !== 'dra') return cbCyl(o, d, g.x, g.z, g.y, g.h, g.r);
  const dx = o[0] - g.x,
    dy = o[1] - g.y - g.r,
    dz = o[2] - g.z,
    b = dx * d[0] + dy * d[1] + dz * d[2],
    D = b * b - (dx * dx + dy * dy + dz * dz - g.r * g.r);
  if (D < 0) return -1;
  const t = -b - Math.sqrt(D);
  return t < 0 ? -1 : t;
}
// un rayon : jusqu'où il va (sol, village : il s'y arrête sans rien abîmer), et les cibles qu'il traverse avant, de la plus proche à la plus lointaine
function cbRay(o, d, R, cibles) {
  let tb = R,
    kind = 'vide';
  const px = o[0],
    py = o[1],
    pz = o[2];
  for (let t = 1.2; t <= R; t += 1.2) {
    const x = px + d[0] * t,
      z = pz + d[2] * t;
    if (Math.hypot(x, z) >= RI) continue;
    if (py + d[1] * t < hAt(x, z)) {
      tb = Math.max(0, t - 0.6);
      kind = 'sol';
      break;
    }
  }
  for (const c of lobCercles(true)) {
    const ox = px - c[0],
      oz = pz - c[1],
      a = d[0] * d[0] + d[2] * d[2];
    if (a < 1e-9) break;
    const b = (ox * d[0] + oz * d[2]) / a,
      q = (ox * ox + oz * oz - c[2] * c[2]) / a;
    if (q <= 0) continue;
    const D = b * b - q;
    if (D < 0) continue;
    const t = -b - Math.sqrt(D);
    if (t < 0 || t >= tb) continue;
    const gy = Math.hypot(px + d[0] * t, pz + d[2] * t) < RI ? hAt(px + d[0] * t, pz + d[2] * t) : 0,
      h = py + d[1] * t - gy;
    if (h < 7 && h > -1) {
      tb = t;
      kind = 'obs';
    }
  }
  const hits = [];
  for (const g of cibles || []) {
    const t = cbCible(o, d, g);
    // (V17.6) le dragon est un colosse qui passe haut : si rien n'arrête le tir, il porte DRG.portee fois plus loin contre lui
    if (t >= 0 && t < (g.k === 'dra' && kind === 'vide' ? R * (g.portee || DRG.portee) : tb)) hits.push({ t, g });
  }
  hits.sort((a, b) => a.t - b.t);
  return { t: tb, kind, hits };
}
// ---------- les réglages d'un coup de feu : ceux de la partie (L'Île des Cinq) avec l'arme en main ----------
// l'arbre du héros, l'arme (profil de base, cases générales et de l'Île), la branche de l'élément de l'arme, la maîtrise de cet élément
function cbMods() {
  const e = tHero,
    w = tWeap,
    we = wEl(w),
    m = {};
  for (const n of HT[e].nodes) m[n.key] = (save.hl[e][n.id] || 0) * n.inc;
  armMods('ile', w, m);
  elMods(we, m);
  m.hDmg = (m.hDmg || 0) + maK(we);
  if (maK(elH(e))) {
    m.abDmg = (m.abDmg || 0) + maK(elH(e));
    m.uDmg = (m.uDmg || 0) + maK(elH(e));
  }
  for (const k in WT[w].base) if (!Number.isFinite(m[k])) m[k] = WT[w].base[k];
  return m;
}
// la direction du regard, avec l'aide à la visée des jeux (une cible à moins de 7° de la visée attire le tir)
function cbDir(o, cibles) {
  const c = Math.cos(LB.pitch),
    d = [-Math.sin(LB.yaw) * c, Math.sin(LB.pitch), -Math.cos(LB.yaw) * c];
  // (touche, V17.1) un regard qui touche déjà une cible n'est pas détourné : sans cela l'aide ramènerait tout tir vers le milieu du corps et la tête serait impossible à viser
  for (const g of cibles) if (cbCible(o, d, g) >= 0) return d;
  let best = 0.9925,
    out = d;
  for (const g of cibles) {
    const vx = g.x - o[0],
      vy = g.y + g.h * 0.55 - o[1],
      vz = g.z - o[2],
      l = Math.hypot(vx, vy, vz);
    if (l > 50 || l < 0.5) continue;
    const dot = (vx * d[0] + vy * d[1] + vz * d[2]) / l;
    if (dot > best) {
      best = dot;
      out = [vx / l, vy / l, vz / l];
    }
  }
  return out;
}
// tir auto en visant (V15.5) : une cible (mannequin, autre joueur, faux coéquipier) est-elle sous le viseur, à portée ? Même tolérance que l'aide à la visée de cbDir
function cbOnTarget(o, cibles) {
  const c = Math.cos(LB.pitch),
    d = [-Math.sin(LB.yaw) * c, Math.sin(LB.pitch), -Math.cos(LB.yaw) * c],
    R = Math.min(50, 51 * (1 + (cbMods().hLife || 0)) + 1.5);
  for (const g of cibles) {
    const vx = g.x - o[0],
      vy = g.y + g.h * 0.55 - o[1],
      vz = g.z - o[2],
      l = Math.hypot(vx, vy, vz);
    if (l > R + g.r || l < 0.5) continue;
    const pr = vx * d[0] + vy * d[1] + vz * d[2];
    if (pr <= 0) continue;
    if (pr / l > 0.9925 || Math.sqrt(Math.max(0, l * l - pr * pr)) < g.r) return true;
  }
  return false;
}
const cbEye = () => [LB.x, LB.eye + LB.y, LB.z];
// la bouche du canon dans le monde : devant l'œil, un peu à droite et plus bas
function cbMuzzle(o, d) {
  const rx = Math.cos(LB.yaw),
    rz = -Math.sin(LB.yaw);
  return [o[0] + d[0] * 0.8 + rx * 0.17, o[1] + d[1] * 0.8 - 0.15, o[2] + d[2] * 0.8 + rz * 0.17];
}
// ---------- un coup sur une cible ----------
// o : { crit, tete, kx, kz (recul en m), stun }
function cbHurt(g, dmg, el, o) {
  o = o || {};
  // (le livre, lot 1) un villageois : il sursaute, proteste, s'enfuit et s'en souvient ; pas de vie, pas de chiffre (lobby/vie-coups.js)
  if (g.k === 'pnj') {
    vieCoup(g.ref, o, el);
    if (CB.grp) CB.grp.n++;
    else ath.touche({});
    return;
  }
  if (g.k === 'man') cbHurtMan(g.ref, dmg, el, o, g.y + g.h * 0.8);
  else if (g.k === 'dra')
    drgHurt(g, dmg, el, o); // (V17.5) le dragon du ciel : des étincelles, pas de vie (lobby/dragon.js)
  else cbHurtPl(g, dmg, el, o);
  cbTouche(g, dmg, o);
}
// (touche, V17.1) le retour de MES coups, le même dans tous les jeux : le chiffre au-dessus de la cible (ath.degats, projeté par la caméra du lobby dans le repère de ath.taille(), comme les pings) et le X du viseur (ath.touche).
// Un tir à plusieurs plombs, un éclair qui frappe plusieurs cibles : un seul X (cbGroupe), mais un chiffre par cible. Le lobby n'a ni coup qui tue (mannequins et potes ne meurent jamais), ni avantage d'élément (le mannequin n'en a pas), donc ni X rouge ni chiffre jaune.
function cbTouche(g, dmg, o) {
  // un mannequin : au-dessus de sa plaque « dégâts sur 5 s » (centre 2,75 m, haute de 1,03 m, cbManMake), pour qu'elle ne cache pas le chiffre
  const T = ath.taille(),
    I = g.k === 'dra' ? drgImpact(g) : null, // (V17.6) le dragon : le chiffre là où le tir arrive
    P = I ? lobProj(I[0], I[1], I[2], T.w, T.h) : lobProj(g.x, g.y + (g.k === 'man' ? 3.35 : g.h + 0.1), g.z, T.w, T.h);
  if (!P.derriere) ath.degats(P.sx, P.sy, dmg, { cle: g.k + g.id, sorte: o.tete ? 'tete' : 'normal', crit: !!o.crit });
  const G = CB.grp;
  if (G) {
    G.n++;
    G.tete = G.tete || !!o.tete;
    G.crit = G.crit || !!o.crit;
  } else ath.touche({ tete: !!o.tete, crit: !!o.crit });
}
// regroupe les coups d'une même action (un tir, une zone, un trait) en un seul X
function cbGroupe(f) {
  if (CB.grp) return f();
  const G = (CB.grp = { n: 0, tete: false, crit: false });
  try {
    return f();
  } finally {
    CB.grp = null;
    if (G.n) ath.touche({ tete: G.tete, crit: G.crit });
  }
}
function cbHurtMan(M, dmg, el, o, hy) {
  const now = performance.now();
  qtFait('mannequin'); // (le livre, lot 2) « touche n fois un mannequin »
  M.hist.push([now, dmg]);
  M.el = el;
  M.tot = -1;
  M.vx += (o.kx || 0) * 5 + (cbR() - 0.5) * 0.4;
  M.vz += (o.kz || 0) * 5 + (cbR() - 0.5) * 0.4;
  if (o.stun) M.stun = Math.max(M.stun, o.stun);
  if (o.slow) M.slow = Math.max(M.slow, o.slow);
  cbBurst(M.x, hy || M.y + 1.4, M.z, el, o.crit ? 6 : 3, 0.5);
}
// un autre joueur : le chiffre et le recul s'affichent chez moi tout de suite ; le coup part dans ma présence (combat-multi.js) et la cible le reçoit chez elle. Le faux coéquipier du DEV ne le reçoit que d'ici.
function cbHurtPl(g, dmg, el, o) {
  const p = g.ref;
  cbBurst(p.x, p.y + 1.3, p.z, el, 3, 0.5);
  p.kx = (p.kx || 0) + (o.kx || 0) * 0.6;
  p.kz = (p.kz || 0) + (o.kz || 0) * 0.6;
  if (o.slow) p.slowT = performance.now() + o.slow * 1000;
  if (g.id === 'faux') return;
  CB.ht.push({
    a: [
      ++CB.htN,
      g.id,
      Math.min(400, Math.round(dmg * 10) / 10),
      el,
      r1(o.kx || 0),
      r1(o.kz || 0),
      o.crit ? 1 : 0,
      Math.min(3, Math.round((o.slow || 0) * 10) / 10)
    ],
    t: CB.now
  });
  while (CB.ht.length > 4) CB.ht.shift();
}
// tout ce qui est dans un disque (xz) : dégâts, recul vers l'extérieur (kn mètres), ralentissement, étourdissement ; rend le nombre de cibles touchées
function cbAoe(x, z, r, dmg, el, o) {
  return cbGroupe(() => cbAoe1(x, z, r, dmg, el, o));
}
function cbAoe1(x, z, r, dmg, el, o) {
  o = o || {};
  let n = 0;
  for (const g of cbTargets().concat(vieCibles())) {
    const d = Math.hypot(g.x - x, g.z - z);
    if (d > r + g.r) continue;
    const l = d || 1,
      kn = o.kn || 0;
    cbHurt(g, dmg, el, { kx: ((g.x - x) / l) * kn, kz: ((g.z - z) / l) * kn, stun: o.stun, slow: o.slow, crit: false });
    n++;
  }
  return n;
}
// tout ce qui est près d'un segment (xz) : un bond, un éclair, un trait de vent
function cbSeg(x1, z1, x2, z2, w, dmg, el, o) {
  return cbGroupe(() => cbSeg1(x1, z1, x2, z2, w, dmg, el, o));
}
function cbSeg1(x1, z1, x2, z2, w, dmg, el, o) {
  o = o || {};
  const vx = x2 - x1,
    vz = z2 - z1,
    l2 = vx * vx + vz * vz || 1,
    l = Math.sqrt(l2);
  let n = 0;
  for (const g of cbTargets().concat(vieCibles())) {
    const t = Math.max(0, Math.min(1, ((g.x - x1) * vx + (g.z - z1) * vz) / l2));
    if (Math.hypot(g.x - x1 - vx * t, g.z - z1 - vz * t) > w + g.r) continue;
    const kn = o.kn || 0;
    cbHurt(g, dmg, el, { kx: (vx / l) * kn, kz: (vz / l) * kn, stun: o.stun, slow: o.slow });
    n++;
  }
  return n;
}
// (touche) le rayon (origine o, direction d) touche-t-il la tête de la cible ? Hauteur du rayon au point le plus proche de l'axe de la cible (jamais avant l'entrée dans le cylindre)
function cbTete(o, d, h) {
  const g = h.g,
    a = d[0] * d[0] + d[2] * d[2];
  if (g.k === 'dra') return g.tete > 0; // (V17.5) le dragon : sa boule de tête, entière
  if (a < 1e-9 || !(g.tete > 0)) return false;
  const t = Math.min(h.t + 2 * g.r, Math.max(h.t, -((o[0] - g.x) * d[0] + (o[2] - g.z) * d[2]) / a)),
    y = o[1] + d[1] * t - g.y;
  return y >= g.tete && y <= g.h + 0.1;
}
// ---------- Tir ----------
// release : le coup d'une arme à lunette part au relâcher. Une arme automatique tire à sa cadence pendant la visée, tant qu'une cible est sous le viseur (cbTick).
function cbFire(release) {
  cbGroupe(() => cbFire1(release));
}
function cbFire1(release) {
  if (!LB.on || LB.tool !== 'arme' || lobOv() || CB.cd > 0) return;
  const w = tWeap,
    W = WT[w];
  if (W.scope && !release) return;
  const m = cbMods(),
    el = wEl(w),
    he = elH(tHero),
    has = x => el === x || he === x,
    // (V17.5) cibS : les cibles au sol (mannequins, joueurs) ; cib : avec le dragon du ciel, que seuls les tirs touchent (ni le lance-flammes, ni les passifs, ni les zones au sol)
    cibS = cbTargets().concat(vieCibles()), // (le livre, lot 1) les villageois de l'île d'essai se touchent aussi
    cib = cibS.concat(drgCibles(), bebCibles(), lcCibles()),
    o = cbEye(),
    d0 = cbDir(o, cib),
    R = 51 * (1 + (m.hLife || 0)),
    flame = m.hFlame > 0,
    NP = m.hPel > 0 ? Math.round(m.hPel) : 1,
    // les dégâts d'une balle : ceux de la partie, +10 % si l'arme est de l'élément du héros (prédilection), sauf neutre (V16.2)
    dmg0 = BAL.gun * (1 + (m.hDmg || 0)) * (el === he && el !== 'neutre' ? 1 + BAL.predi : 1);
  CB.cd = Math.max(0.05, 0.26 * (1 - (m.hCd || 0)));
  CB.lastTir = performance.now();
  CB.nf = (CB.nf || 0) + 1;
  // recul : l'arme, un petit coup de caméra
  LA.rc = 1;
  LB.pitch = Math.min(1.3, LB.pitch + 0.004 * (W.kick || 1));
  SND.play('shot', w);
  const mz = cbMuzzle(o, d0);
  cbFlash(mz[0], mz[1], mz[2], flame ? 0.9 : 1.1, el);
  if (flame) {
    cbFlameTick(o, d0, R, m, el, dmg0, cibS);
    return;
  }
  const rx = Math.cos(LB.yaw),
    rz = -Math.sin(LB.yaw),
    ux = -rz * d0[1],
    uy = rz * d0[0] - rx * d0[2],
    uz = rx * d0[1];
  for (let pn = 0; pn < NP; pn++) {
    let d = d0;
    if (NP > 1) {
      // fusil à pompe : chaque plomb part dans un disque autour de la visée
      const an = cbR() * 6.2832,
        rr = (m.hSpread || 0.075) * Math.sqrt(cbR()),
        ca = Math.cos(an) * rr,
        sa = Math.sin(an) * rr,
        x = d0[0] + rx * ca + ux * sa,
        y = d0[1] + uy * sa,
        z = d0[2] + rz * ca + uz * sa,
        l = Math.hypot(x, y, z);
      d = [x / l, y / l, z / l];
    }
    const ray = cbRay(o, d, R, cib);
    let left = 1 + Math.max(0, m.hPierce || 0) + (has('vent') ? 1 + (el === 'vent' ? m.ePierce || 0 : 0) : 0),
      tEnd = ray.kind === 'vide' ? R : ray.t,
      stop = false;
    for (const h of ray.hits) {
      // les plombs perdent de la force avec la distance, comme dans la partie
      const fall = NP > 1 ? Math.max(0.3, 1 - (Math.max(0, h.t - 6) / Math.max(1, R - 6)) * 0.7) : 1,
        crit = cbR() < BAL.crit + (m.hCrit || 0),
        dm =
          dmg0 *
          fall *
          (crit ? BAL.critK + (m.hCritD || 0) : 1) *
          (tHero === 'vent' && h.t > BAL.zephFar ? 1 + BAL.zephK + (m.pA || 0) : 1),
        tete = cbTete(o, d, h),
        dmT = dm * (tete ? (w === 'sniper' ? TETE_SNIPER : TETE_MULT) : 1),
        kn = 0.18 + Math.min(0.9, dmT * 0.02) + (el === 'terre' ? (m.eKnock || 0) * 0.3 : 0);
      cbHurt(h.g, dmT, el, { crit, tete, kx: d[0] * kn, kz: d[2] * kn });
      if (h.g.k !== 'dra') cbPassifs(h.g, dmT, el, has, m, cibS);
      if (--left <= 0) {
        tEnd = h.t;
        stop = true;
        break;
      }
    }
    const ex = o[0] + d[0] * tEnd,
      ey = o[1] + d[1] * tEnd,
      ez = o[2] + d[2] * tEnd,
      imp = !stop && (ray.kind === 'sol' || ray.kind === 'obs');
    cbBeam(mz[0], mz[1], mz[2], ex, ey, ez, el, w === 'sniper' ? 0.09 : 0.045, w === 'sniper' ? 0.18 : 0.09);
    if (imp) {
      cbBurst(ex, ey, ez, el, 3, 0.5);
      cbSmoke(ex, ey, ez, 1);
      cbFlash(ex, ey, ez, 0.9, el);
      if (pn === 0) SND.play('stone');
    }
    if (pn < 3) cbPubTir(mz, [ex, ey, ez], imp ? 1 : 0);
  }
  if (W.scope) ath.finVisee();
}
// ce que l'élément de la balle (ou du héros) ajoute à un coup : la foudre de Volt saute sur une cible voisine, les éclats de Braise éclaboussent autour, la Terre repousse
function cbPassifs(g, dm, el, has, m, cib) {
  if (has('elec')) {
    const nb = 1 + (elH(tHero) === 'elec' ? m.pA || 0 : 0) + (el === 'elec' ? m.eChain || 0 : 0);
    let from = g;
    const used = [g];
    for (let i = 0; i < Math.min(3, nb); i++) {
      let nx = null,
        bd = 6.5;
      for (const q of cib) {
        if (used.includes(q)) continue;
        const l = Math.hypot(q.x - from.x, q.z - from.z);
        if (l < bd) {
          bd = l;
          nx = q;
        }
      }
      if (!nx) break;
      used.push(nx);
      cbBeam(from.x, from.y + 1.3, from.z, nx.x, nx.y + 1.3, nx.z, 'elec', 0.06, 0.14);
      SND.play('zap');
      cbHurt(nx, dm * 0.35, 'elec', {});
      from = nx;
    }
  }
  if (has('feu')) {
    const r = 2.5 + (el === 'feu' ? m.eFireR || 0 : 0);
    for (const q of cib)
      if (q !== g && Math.hypot(q.x - g.x, q.z - g.z) < r) cbHurt(q, dm * BAL.braiseSplash, 'feu', {});
    cbRing(g.x, g.y, g.z, r, 'feu', 0.3);
  }
}
// le lance-flammes : pas de balle, un jet ; tout ce qui est dans le cône devant prend les dégâts
function cbFlameTick(o, d, R, m, el, dmg, cib) {
  const cc = Math.cos(m.hCone || 0.38),
    mz = cbMuzzle(o, d);
  for (let i = 0; i < 4; i++) {
    const sp = 22,
      j = 0.24,
      L = Math.min(R, 12);
    cbPart(
      mz[0],
      mz[1],
      mz[2],
      (d[0] + (cbR() - 0.5) * j) * sp,
      (d[1] + (cbR() - 0.5) * j) * sp + 0.8,
      (d[2] + (cbR() - 0.5) * j) * sp,
      cbGM(i % 2 ? 'feu' : el),
      (L / sp) * (0.75 + cbR() * 0.45),
      0.9 + cbR() * 1.3,
      0
    );
  }
  for (const g of cib) {
    const vx = g.x - o[0],
      vy = g.y + g.h * 0.5 - o[1],
      vz = g.z - o[2],
      l = Math.hypot(vx, vy, vz);
    if (l > R + g.r || l < 0.05 || (l > g.r && (vx * d[0] + vy * d[1] + vz * d[2]) / l < cc)) continue;
    cbHurt(g, dmg, el, { kx: d[0] * 0.1, kz: d[2] * 0.1 });
  }
  cbPubTir(mz, [o[0] + d[0] * Math.min(R, 12), o[1] + d[1] * Math.min(R, 12) - 0.3, o[2] + d[2] * Math.min(R, 12)], 2);
}
// ---------- le recul subi, les ralentissements, le flash rouge ----------
// un coup reçu d'un autre joueur (combat-multi.js) : chiffre, flash rouge, recul ; jamais de vie perdue
function cbRecu(dmg, el, kx, kz, crit) {
  cbNum(LB.x, LB.eye + LB.y + 0.35, LB.z, dmg, el, crit);
  CB.flash = Math.min(0.55, 0.3 + dmg * 0.002);
  CB.kx += Math.max(-30, Math.min(30, kx * 6));
  CB.kz += Math.max(-30, Math.min(30, kz * 6));
  CB.recu.push([performance.now(), dmg]);
  SND.play('hit');
}
// la vitesse de marche : ralentie quand on est pris dans les ronces ou le sanctuaire d'un autre joueur, ou touché par l'eau
const cbSlow = () => (CB.slow > 0 ? 0.5 : 1);
let cbFlashEl = null;
function cbFlashDiv() {
  if (!cbFlashEl) {
    cbFlashEl = document.createElement('div');
    cbFlashEl.style.cssText =
      'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(255,40,30,0) 40%,rgba(255,40,30,.75) 100%);opacity:0;z-index:3';
    $('stage').insertBefore(cbFlashEl, ath.racine);
  }
  return cbFlashEl;
}
// ---------- chaque image ----------
function cbTick(dt, now) {
  CB.now = now;
  cbManSync();
  for (const M of CB.mans) cbManTick(M, dt, now);
  // la cadence, les recharges (au lobby seulement : compétence ~3 s, ultime ~10 s)
  CB.cd = Math.max(0, CB.cd - dt);
  CB.ab = Math.max(0, CB.ab - dt);
  CB.ult = Math.max(0, CB.ult - dt);
  // tir auto en visant : pendant la visée, l'arme tire à sa cadence tant qu'une cible est sous le viseur ; le sniper tire au relâcher (athTir)
  if (
    LB.on &&
    !lobOv() &&
    LB.tool === 'arme' &&
    ath.visee &&
    !WT[tWeap].scope &&
    CB.cd <= 0 &&
    cbOnTarget(cbEye(), cbTargets().concat(drgCibles(), bebCibles(), vieCibles(), lcCibles()))
  )
    cbFire(false);
  // le recul subi retombe vite ; un ralentissement dure un instant
  const kd = Math.exp(-dt * 6);
  CB.kx *= kd;
  CB.kz *= kd;
  if (Math.abs(CB.kx) < 0.05) CB.kx = 0;
  if (Math.abs(CB.kz) < 0.05) CB.kz = 0;
  CB.slow = Math.max(0, CB.slow - dt);
  CB.flash = Math.max(0, CB.flash - dt * 1.4);
  CB.recu = CB.recu.filter(r => now - r[0] < 5000);
  if (CB.flash > 0 || (cbFlashEl && cbFlashEl.style.opacity !== '0')) cbFlashDiv().style.opacity = CB.flash.toFixed(2);
  // les autres joueurs poussés par un coup : le décalage se voit, puis retombe
  if (typeof LN === 'object' && LN.av)
    for (const id in LN.av) {
      const o = LN.av[id];
      if (!o.kx && !o.kz) continue;
      o.g.position.x += o.kx;
      o.g.position.z += o.kz;
      const k = Math.exp(-dt * 5);
      o.kx *= k;
      o.kz *= k;
      if (Math.abs(o.kx) + Math.abs(o.kz) < 0.01) o.kx = o.kz = 0;
    }
  cbZonesTick(dt, now);
  cbFxTick(dt);
  if (CB.shake > 0) {
    CB.shake = Math.max(0, CB.shake - dt * 1.6);
    lcam.position.x += (cbR() - 0.5) * CB.shake * 0.5;
    lcam.position.y += (cbR() - 0.5) * CB.shake * 0.5;
  }
  cbPads();
  cbMultiTick(dt, now);
}
// les effets courts : anneaux, traces, volumes, étincelles, chiffres
function cbFxTick(dt) {
  for (let i = CB.fx.length - 1; i >= 0; i--) {
    const f = CB.fx[i];
    f.t += dt;
    const u = Math.min(1, f.t / f.dur);
    if (f.k === 'ring') {
      f.m.scale.setScalar(Math.max(0.05, f.r * (1 - Math.pow(1 - u, 2))));
      f.m.material.opacity = (1 - u) * 0.9;
    } else if (f.k === 'beam') {
      f.m.material.opacity = (1 - u) * 0.95;
      f.m.scale.x = f.m.scale.y = f.w * (1 - u * 0.6);
    } else if (f.k === 'blob') {
      const e = Math.min(1, u * 4);
      f.m.scale.set(f.s[0] * e, f.s[1] * (f.k2 || 1) * e, f.s[2] * e);
      f.m.material.opacity = f.op * (u < 0.7 ? 1 : (1 - u) / 0.3);
    }
    if (u >= 1) {
      lob.remove(f.m);
      f.m.material.dispose();
      CB.fx.splice(i, 1);
    }
  }
  for (let i = CB.parts.length - 1; i >= 0; i--) {
    const p = CB.parts[i];
    p.t += dt;
    if (p.t >= p.life) {
      lob.remove(p.m);
      CB.parts.splice(i, 1);
      continue;
    }
    p.vy -= p.g * dt;
    p.m.position.x += p.vx * dt;
    p.m.position.y += p.vy * dt;
    p.m.position.z += p.vz * dt;
    const u = p.t / p.life;
    p.m.scale.setScalar(p.s * (p.g === 0 && p.life > 0.3 ? 0.5 + u : 1 - u * 0.7));
  }
  for (let i = CB.nums.length - 1; i >= 0; i--) {
    const n = CB.nums[i];
    n.t += dt;
    const u = n.t / 0.9;
    if (u >= 1) {
      lob.remove(n.m);
      n.m.material.dispose();
      CB.nums.splice(i, 1);
      continue;
    }
    n.m.position.y = n.y0 + 1.3 * u;
    n.m.material.opacity = u < 0.65 ? 1 : (1 - u) / 0.35;
    const dist = Math.hypot(n.m.position.x - LB.x, n.m.position.z - LB.z);
    const s = Math.max(0.9, Math.min(4.5, dist * 0.1)) * n.big;
    n.m.scale.set(s * 1.5, s * 0.56, 1);
  }
}
// Compétence et Ultime dans le coin de commandes, avec la recharge dessus
function cbPads() {
  const on = LB.on,
    sig = [on, tHero, Math.ceil(CB.ab), Math.ceil(CB.ult), lobOv()].join();
  if (sig === CB.padSig) return;
  CB.padSig = sig;
  ath.pad('comp', { visible: on, sous: CB.ab > 0 ? Math.ceil(CB.ab) + ' s' : '', cd: CB.ab > 0 });
  ath.pad('ult', {
    visible: on,
    sous: CB.ult > 0 ? Math.ceil(CB.ult) + ' s' : '',
    cd: CB.ult > 0,
    rdy: CB.ult <= 0
  });
}
