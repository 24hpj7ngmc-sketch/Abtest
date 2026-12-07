(()=>{

const MODELS={};
const BX = 26,
  BZ = 13,
  NLV = 5,
  G0 = 4.2,
  FH = 3.8,
  LVY = k => (k <= 0 ? 0 : G0 + (k - 1) * FH),
  H = LVY(NLV);
const FACES = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0]
  ],
  FACEN = ['nord', 'est', 'sud', 'ouest'];
const FHL = f => (f % 2 ? BZ : BX),
  FDI = f => (f % 2 ? BX : BZ);
const bordDir = (dx, dz, m) => {
  const l = Math.hypot(dx, dz),
    ax = Math.abs(dx),
    az = Math.abs(dz);
  return Math.min(ax > 1e-9 ? ((BX + m) * l) / ax : 1e9, az > 1e-9 ? ((BZ + m) * l) / az : 1e9);
};
const facePt = (f, u, d) => {
  const n = FACES[f],
    D = FDI(f) + d;
  return [n[0] * D - n[1] * u, n[1] * D + n[0] * u];
};
const WALLT = 0.3,
  WU = [-10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.4],
  WUL = [-23.4, -20.8, -18.2, -15.6, -13, -10.4, -7.8, -5.2, -2.6, 0, 2.6, 5.2, 7.8, 10.4, 13, 15.6, 18.2, 20.8, 23.4],
  SU = [-7.8, 0, 7.8],
  SUL = [-23.4, -15.6, -7.8, 0, 7.8, 15.6, 23.4],
  BALV = [1, 2, 3, 4],
  BALU = [-7.8, 0, 7.8],
  BALUL = [-23.4, -15.6, -7.8, 0, 7.8, 15.6, 23.4],
  BALD = 2.4;
const WUS = f => (f % 2 ? WU : WUL),
  SUS = f => (f % 2 ? SU : SUL),
  BALUS = f => (f % 2 ? BALU : BALUL);
const balDoor = (f, u) => BALUS(f).includes(u) || (f === 1 && u === 2.6);
const R1 = 6.5;
const HOLE = { x0: -2, x1: 2, z0: -1.5, z1: 2.5 };
const BOX = [],
  FLOORS = [],
  OPEN = [],
  ROOMS = [],
  PANELS = [],
  DOORS = [];
function addBox(x0, x1, y0, y1, z0, z1, b, p, t, o) {
  const q = {
    x0: Math.min(x0, x1),
    x1: Math.max(x0, x1),
    y0,
    y1,
    z0: Math.min(z0, z1),
    z1: Math.max(z0, z1),
    b,
    p,
    t,
    f: -1,
    rot: 0,
    destr: 0,
    hp: 0,
    hp0: 0,
    lv: -1,
    tier: '',
    ax: '',
    pid: -1,
    dead: 0
  };
  if (o) Object.assign(q, o);
  BOX.push(q);
  return q;
}
function faceBox(f, u0, u1, y0, y1, d0, d1, b, p, t, o) {
  const a = facePt(f, u0, d0),
    q = facePt(f, u1, d1);
  return addBox(a[0], q[0], y0, y1, a[1], q[1], b, p, t, Object.assign({ f }, o || {}));
}
(() => {
  for (let k = 0; k < NLV; k++) {
    const y0 = LVY(k),
      y1 = LVY(k + 1) - 0.25,
      h = y1 - y0,
      t = k ? 'ext' : 'ext0';
    for (let f = 0; f < 4; f++) {
      const op = [];
      const HL = FHL(f);
      if (k === 0) for (const u of SUS(f)) op.push({ u0: u - 1.8, u1: u + 1.8, v0: 0, v1: 3, k: 'vol', u });
      else
        for (const u of WUS(f)) {
          const bal = BALV.includes(k) && balDoor(f, u);
          op.push(
            bal
              ? { u0: u - 0.65, u1: u + 0.65, v0: 0, v1: 2.55, k: 'porte', u }
              : { u0: u - 0.75, u1: u + 0.75, v0: 0.75, v1: 2.8, k: 'fen', u }
          );
        }
      let u = -HL;
      for (const o of op) {
        if (o.u0 > u) faceBox(f, u, o.u0, y0, y1, -WALLT, 0, 1, 1, t);
        if (o.v0 > 0) faceBox(f, o.u0, o.u1, y0, y0 + o.v0, -WALLT, 0, 1, 1, t);
        if (o.v1 < h) faceBox(f, o.u0, o.u1, y0 + o.v1, y1, -WALLT, 0, 1, 1, t);
        if (o.k !== 'porte') faceBox(f, o.u0, o.u1, y0 + o.v0, y0 + o.v1 + 0.3, -WALLT, 0, 0, 1, 'bar', o.k === 'vol' ? { vol: 1 } : null);
        OPEN.push({ f, lv: k, u: o.u, u0: o.u0, u1: o.u1, y0: y0 + o.v0, y1: y0 + o.v1, k: o.k });
        u = o.u1;
      }
      if (u < HL) faceBox(f, u, HL, y0, y1, -WALLT, 0, 1, 1, t);
    }
  }
  const rects = (ex, ez) => [
    [-ex, ex, -ez, HOLE.z0],
    [-ex, ex, HOLE.z1, ez],
    [-ex, HOLE.x0, HOLE.z0, HOLE.z1],
    [HOLE.x1, ex, HOLE.z0, HOLE.z1]
  ];
  for (let k = 1; k <= NLV; k++) {
    const y = LVY(k);
    for (const r of rects(BX, BZ)) addBox(r[0], r[1], y - 0.25, y, r[2], r[3], 1, 0, k === NLV ? 'toit' : 'dalle');
    for (const r of rects(BX, BZ)) FLOORS.push({ x0: r[0], x1: r[1], z0: r[2], z1: r[3], y, lv: k });
  }
  FLOORS.push({ x0: -BX, x1: BX, z0: -BZ, z1: BZ, y: 0, lv: 0 });
  for (let f = 0; f < 4; f++) {
    faceBox(f, -FHL(f), FHL(f), H, H + 0.75, -0.3, 0, 1, 0, 'parapet');
    faceBox(f, -FHL(f), FHL(f), H, H + 3, -0.3, 0, 0, 1, 'bar');
  }
  for (let k = 0; k < NLV; k++) {
    const L = LVY(k),
      h = LVY(k + 1) - L,
      m = L + h / 2,
      top = k === NLV - 1 ? H + 2.7 : LVY(k + 1);
    FLOORS.push({ x0: -1.94, x1: -0.06, z0: -1.5, z1: 1.5, ramp: 1, ya: L, yb: m, lv: k, st: 'A' });
    FLOORS.push({ x0: -1.94, x1: 1.94, z0: 1.5, z1: 2.5, y: m, lv: k, st: 'P' });
    FLOORS.push({ x0: 0.06, x1: 1.94, z0: -1.5, z1: 1.5, ramp: 1, ya: L + h, yb: m, lv: k, st: 'B' });
    addBox(-2.15, -2, L, top, -1.5, 2.65, 1, 1, 'cage');
    addBox(2, 2.15, L, top, -1.5, 2.65, 1, 1, 'cage');
    addBox(-2.15, 2.15, L, top, 2.5, 2.65, 1, 1, 'cage');
    addBox(-0.06, 0.06, L, k === NLV - 1 ? H + 1.1 : LVY(k + 1), -1.5, 1.5, 1, 1, 'cloison');
    const yt = LVY(k + 1) - 0.25;
    for (const q of [
      [-2.15, -1.85],
      [-0.25, 0.25],
      [1.85, 2.15]
    ])
      addBox(q[0], q[1], L, yt, -1.64, -1.5, 1, 1, 'cage');
    for (const q of [
      [-1.85, -0.25, 'montée'],
      [0.25, 1.85, 'arrivée']
    ]) {
      addBox(q[0], q[1], L + 2.2, yt, -1.64, -1.5, 1, 1, 'cage');
      if (k || q[2] === 'montée')
        DOORS.push({
          lv: k,
          kind: 'escalier',
          sens: q[2],
          x0: q[0],
          x1: q[1],
          z0: -1.64,
          z1: -1.5,
          cx: (q[0] + q[1]) / 2,
          cz: -1.57,
          ax: 'x'
        });
    }
  }
  DOORS.push({ lv: NLV, kind: 'toit', x0: 0.1, x1: 1.9, z0: -2.8, z1: -2.65, cx: 1, cz: -2.72, ax: 'x' });
  addBox(0.08, 1.94, 0, 1.5, -1.5, 1.45, 1, 1, 'placard');
  addBox(-2.3, -2, H, H + 2.7, -2.8, -1.5, 1, 1, 'hut');
  addBox(2, 2.3, H, H + 2.7, -2.8, -1.5, 1, 1, 'hut');
  addBox(-2.3, 0.1, H, H + 2.7, -2.8, -2.65, 1, 1, 'hut');
  addBox(1.9, 2.3, H, H + 2.7, -2.8, -2.65, 1, 1, 'hut');
  addBox(0.1, 1.9, H + 2.15, H + 2.7, -2.8, -2.65, 1, 1, 'hut');
  addBox(-2.45, 2.45, H + 2.7, H + 2.9, -2.95, 2.8, 1, 1, 'hutroof');
  addBox(-2, -0.06, H, H + 1.1, -1.56, -1.44, 1, 1, 'rail');
  addBox(-9.6, -7.6, H, H + 4.2, -9.8, -7.8, 1, 1, 'tank');
  addBox(-8, -6.6, H, H + 1, 9.4, 10.4, 1, 1, 'ac');
  addBox(-5.4, -4, H, H + 1, 9.4, 10.4, 1, 1, 'ac');
  addBox(6, 7.4, H, H + 1, -10.6, -9.6, 1, 1, 'ac');
  addBox(14, 15.4, H, H + 1, 9.4, 10.4, 1, 1, 'ac');
  addBox(-18.4, -17, H, H + 1, -10.6, -9.6, 1, 1, 'ac');
  addBox(19, 20.4, H, H + 1, -10.6, -9.6, 1, 1, 'ac');
  addBox(-21.4, -20, H, H + 1, 9.4, 10.4, 1, 1, 'ac');
  addBox(-17.6, -15.6, H, H + 4.2, 7.8, 9.8, 1, 1, 'tank');
  const IW = 0.14,
    DW = 1.3,
    DH = 2.3;
  const lvOfY = y => {
    let k = 0;
    while (k < NLV && LVY(k + 1) <= y + 0.01) k++;
    return k;
  };
  const panel = (ax, c, a, b, ya, yb, tier, lv) => {
    const hp = tier === 'bas' || tier === 'milieu' ? 6 : 8,
      o =
        ax === 'x'
          ? addBox(a, b, ya, yb, c - IW / 2, c + IW / 2, 1, 1, 'int', { destr: 1, hp, hp0: hp, lv, tier, ax })
          : addBox(c - IW / 2, c + IW / 2, ya, yb, a, b, 1, 1, 'int', { destr: 1, hp, hp0: hp, lv, tier, ax });
    o.pid = PANELS.length;
    PANELS.push(o);
  };
  const run = (ax, c, a, b, y0, y1, lv) => {
    const n = Math.max(1, Math.round((b - a) / 1));
    for (let i = 0; i < n; i++) {
      const s0 = a + ((b - a) * i) / n,
        s1 = a + ((b - a) * (i + 1)) / n;
      panel(ax, c, s0, s1, y0, y0 + 1, 'bas', lv);
      panel(ax, c, s0, s1, y0 + 1, y0 + 2, 'milieu', lv);
      panel(ax, c, s0, s1, y0 + 2, y1, 'haut', lv);
    }
  };
  const wall = (ax, c, a0, a1, doors, y0, y1) => {
    const lv = lvOfY(y0);
    let a = a0;
    for (const d of doors) {
      if (d - DW / 2 > a) run(ax, c, a, d - DW / 2, y0, y1, lv);
      panel(ax, c, d - DW / 2, d + DW / 2, y0 + DH, y1, 'linteau', lv);
      DOORS.push(
        ax === 'x'
          ? { lv, kind: 'piece', x0: d - DW / 2, x1: d + DW / 2, z0: c - IW / 2, z1: c + IW / 2, cx: d, cz: c, ax }
          : { lv, kind: 'piece', x0: c - IW / 2, x1: c + IW / 2, z0: d - DW / 2, z1: d + DW / 2, cx: c, cz: d, ax }
      );
      a = d + DW / 2;
    }
    if (a < a1) run(ax, c, a, a1, y0, y1, lv);
  };
  const wallZ = (z, x0, x1, doors, y0, y1) => wall('x', z, x0, x1, doors, y0, y1),
    wallX = (x, z0, z1, doors, y0, y1) => wall('z', x, z0, z1, doors, y0, y1);
  const EX = BX - 0.3,
    EZ = BZ - 0.3;
  const X1 = 3.9,
    X2 = 11.7,
    X3 = 19.5,
    XA = 16.1;
  for (let k = 1; k < NLV; k++) {
    const y0 = LVY(k),
      y1 = LVY(k + 1) - 0.25;
    wallZ(-R1, -EX, EX, [-22.6, -14, -9.6, -5.2, 0, 5.2, 9.6, 14, 22.6], y0, y1);
    wallZ(R1, -EX, EX, [-22.6, -14, -5.2, 0, 5.2, 9.6, 14, 22.6], y0, y1);
    wallX(-R1, -R1, R1, [-3.25, 3.25], y0, y1);
    wallX(R1, -R1, R1, [-2.6, 3.9], y0, y1);
    wallX(-XA, -R1, R1, [0], y0, y1);
    wallX(XA, -R1, R1, [-2.6, 3.9], y0, y1);
    for (const x of [-X3, -X2, -X1, X1, X2, X3]) {
      wallX(x, -EZ, -R1, [], y0, y1);
      wallX(x, R1, EZ, [], y0, y1);
    }
    wallZ(1.3, R1, EX, [], y0, y1);
    const cut = [-EX, -X3, -X2, -X1, X1, X2, X3, EX];
    for (let i = 0; i < 7; i++) {
      ROOMS.push({ lv: k, x0: cut[i], x1: cut[i + 1], z0: -EZ, z1: -R1, n: 'N' + (i + 1) });
      ROOMS.push({ lv: k, x0: cut[i], x1: cut[i + 1], z0: R1, z1: EZ, n: 'S' + (i + 1) });
    }
    for (const r of [
      { x0: -EX, x1: -XA, z0: -R1, z1: R1, n: 'O' },
      { x0: -XA, x1: -R1, z0: -R1, z1: R1, n: 'O2' },
      { x0: R1, x1: XA, z0: -R1, z1: 1.3, n: 'EN' },
      { x0: R1, x1: XA, z0: 1.3, z1: R1, n: 'ES' },
      { x0: XA, x1: EX, z0: -R1, z1: 1.3, n: 'EN2' },
      { x0: XA, x1: EX, z0: 1.3, z1: R1, n: 'ES2' }
    ])
      ROOMS.push(Object.assign({ lv: k }, r));
  }
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (const r of ROOMS) {
    const y = LVY(r.lv),
      cx = (r.x0 + r.x1) / 2,
      cz = (r.z0 + r.z1) / 2,
      wx = r.x1 - r.x0,
      wz = r.z1 - r.z0,
      wide = wx > wz;
    const kind = r.n === 'O' || r.n === 'O2' ? 'bureau' : ['chambre', 'salon', 'cuisine', 'chambre', 'salon'][Math.floor(rnd() * 5)];
    r.kind = kind;
    const doorPts = DOORS.concat(
      OPEN.filter(o => o.k === 'porte').map(o => {
        const q = facePt(o.f, o.u, -0.6);
        return { lv: o.lv, cx: q[0], cz: q[1] };
      })
    ).filter(d => d.lv === r.lv && d.cx >= r.x0 - 0.3 && d.cx <= r.x1 + 0.3 && d.cz >= r.z0 - 0.3 && d.cz <= r.z1 + 0.3);
    const free = (x, z, m) => doorPts.every(d => Math.hypot(x - d.cx, z - d.cz) > m);
    const corners = [
      [r.x0 + 0.8, r.z0 + 0.8],
      [r.x1 - 0.8, r.z0 + 0.8],
      [r.x0 + 0.8, r.z1 - 0.8],
      [r.x1 - 0.8, r.z1 - 0.8]
    ].filter(c => free(c[0], c[1], 2.4));
    const pick = () => (corners.length ? corners.splice(Math.floor(rnd() * corners.length), 1)[0] : null);
    const put = (x, z, hx, hz, h, b, t) => {
      x = Math.max(r.x0 + hx + 0.08, Math.min(r.x1 - hx - 0.08, x));
      z = Math.max(r.z0 + hz + 0.08, Math.min(r.z1 - hz - 0.08, z));
      if (!free(x, z, 1.6 + Math.max(hx, hz))) return;
      addBox(x - hx, x + hx, y, y + h, z - hz, z + hz, b, 1, t, { rot: wx > wz ? 0 : 1 });
    };
    const atCorner = (f, ...a) => {
      const c = pick();
      if (c) f(c, ...a);
    };
    if (kind === 'bureau') {
      for (const dx of [-1.5, 1.5]) for (const zz of [-4.2, -1.4, 1.4, 4.2]) put(cx + dx, cz + zz, 0.4, 0.7, 0.75, 0, 'bureau');
      atCorner(c => put(c[0], c[1], 0.3, 0.3, 1.2, 0, 'plante'));
      atCorner(c => put(c[0], c[1], 0.3, 0.3, 1.2, 0, 'plante'));
      put(r.x0 + 0.3, cz, 0.2, 1, 1.9, 1, 'etagere');
    } else {
      if (kind === 'chambre') {
        atCorner(c => put(c[0], c[1], wide ? 1 : 0.75, wide ? 0.75 : 1, 0.55, 0, 'lit'));
        atCorner(c => put(c[0], c[1], wide ? 0.5 : 0.3, wide ? 0.3 : 0.5, 2, 1, 'armoire'));
        atCorner(c => put(c[0], c[1], wide ? 0.6 : 0.2, wide ? 0.2 : 0.6, 1.9, 1, 'etagere'));
      } else if (kind === 'salon') {
        atCorner(c => put(c[0], c[1], wide ? 0.9 : 0.45, wide ? 0.45 : 0.9, 0.8, 0, 'canape'));
        put(cx, cz, 0.5, 0.35, 0.45, 0, 'table_basse');
        atCorner(c => put(c[0], c[1], wide ? 0.4 : 0.25, wide ? 0.25 : 0.4, 1.1, 0, 'meuble_tv'));
        atCorner(c => put(c[0], c[1], 0.3, 0.3, 1.2, 0, 'plante'));
      } else {
        atCorner(c => put(c[0], c[1], wide ? 0.9 : 0.32, wide ? 0.32 : 0.9, 0.9, 0, 'cuisine'));
        put(cx, cz, 0.6, 0.45, 0.75, 0, 'table');
        atCorner(c => put(c[0], c[1], 0.35, 0.35, 1.8, 1, 'frigo'));
        atCorner(c => put(c[0], c[1], 0.3, 0.3, 1.2, 0, 'plante'));
      }
    }
  }
  for (let k = 1; k < NLV; k++) {
    const y = LVY(k);
    addBox(-2.65, -2.2, y, y + 0.45, -0.4, 1.4, 0, 1, 'banc');
    addBox(2.2, 2.65, y, y + 0.45, -0.4, 1.4, 0, 1, 'banc');
    for (const x of [-3, 3]) addBox(x - 0.3, x + 0.3, y, y + 1.2, -6.2, -5.6, 0, 1, 'plante');
    for (const x of [-2.6, 2.6]) addBox(x - 0.3, x + 0.3, y, y + 1.2, 5.6, 6.2, 0, 1, 'plante');
  }
  for (const q of [
    [-R1, -R1],
    [R1, -R1],
    [-R1, R1],
    [R1, R1],
    [-R1, 0],
    [R1, 0]
  ])
    addBox(q[0] - 0.3, q[0] + 0.3, 0, G0, q[1] - 0.3, q[1] + 0.3, 1, 1, 'pilier');
  for (const q of [
    [-16.1, -R1],
    [16.1, -R1],
    [-16.1, R1],
    [16.1, R1],
    [-16.1, 0],
    [16.1, 0]
  ])
    addBox(q[0] - 0.3, q[0] + 0.3, 0, G0, q[1] - 0.3, q[1] + 0.3, 1, 1, 'pilier');
  addBox(-22, -17, 0, 1.05, -10.4, -9.6, 0, 1, 'comptoir');
  addBox(17, 22, 0, 1.05, 9.6, 10.4, 0, 1, 'comptoir');
  addBox(-10.6, -7, 0, 1.05, -10.4, -9.6, 0, 1, 'comptoir');
  addBox(7, 10.6, 0, 1.05, 9.6, 10.4, 0, 1, 'comptoir');
  addBox(-3, 3, 0, 1.05, 9.8, 10.6, 0, 1, 'comptoir');
  for (const q of [
    [9.8, -9],
    [9.8, -4.5],
    [-9.8, 4.5],
    [-9.8, 9],
    [4, -9.5],
    [-4, -9.5],
    [-11.7, -9.5],
    [-19.5, -9.5],
    [11.7, 9.5],
    [19.5, 9.5],
    [19.6, -4.5],
    [-19.6, 4.5]
  ])
    addBox(q[0] - 0.35, q[0] + 0.35, 0, 1.9, q[1] - 1, q[1] + 1, 1, 1, 'rayon');
  for (let f = 0; f < 4; f++)
    for (const lv of BALV) {
      const y = LVY(lv),
        E2 = FHL(f) + BALD,
        a = facePt(f, -E2, 0),
        q = facePt(f, E2, BALD);
      FLOORS.push({
        x0: Math.min(a[0], q[0]),
        x1: Math.max(a[0], q[0]),
        z0: Math.min(a[1], q[1]),
        z1: Math.max(a[1], q[1]),
        y,
        lv,
        bal: f
      });
      faceBox(f, -E2, E2, y, y + 2.6, BALD - 0.05, BALD + 0.05, 0, 1, 'bar');
    }
})();
const SHOPS = [
  { x: 4.6, y: H, z: -4.6, ry: -Math.PI / 2, n: 'le toit' },
  { x: -4.4, y: 0, z: -4.6, ry: Math.PI / 2, n: 'le rez-de-chaussée' }
];
for (const s of SHOPS) {
  const ax = Math.abs(Math.sin(s.ry)) > 0.5;
  addBox(s.x - (ax ? 0.5 : 0.85), s.x + (ax ? 0.5 : 0.85), s.y, s.y + 1.2, s.z - (ax ? 0.85 : 0.5), s.z + (ax ? 0.85 : 0.5), 0, 1, 'shop');
}
const PASSD = 57.25,
  PASSY = 7,
  PASSWN = 27,
  ZIPU = 3.5,
  ZIPH = 2.4,
  ZIPS = [];
for (const f of [0, 2]) {
  const n = FACES[f],
    t = [-n[1], n[0]],
    at = (d, u) => [n[0] * d + t[0] * u, n[1] * d + t[1] * u],
    ax = Math.abs(n[0]) > 0.5,
    pw = PASSWN;
  const a = at(FDI(f) - 1.1, ZIPU),
    b = at(PASSD - 0.6, ZIPU),
    c = at(PASSD, 0),
    hx = ax ? 1.25 : pw,
    hz = ax ? pw : 1.25;
  ZIPS.push({ f, n, t, hw: pw, a: [a[0], H, a[1]], b: [b[0], PASSY, b[1]], c: [c[0], PASSY, c[1]] });
  FLOORS.push({ x0: c[0] - hx, x1: c[0] + hx, z0: c[1] - hz, z1: c[1] + hz, y: PASSY, lv: -1, pass: f, off: 0 });
  addBox(c[0] - hx, c[0] + hx, PASSY - 0.3, PASSY, c[1] - hz, c[1] + hz, 0, 0, 'pass');
  for (const s of [-1, 1]) {
    const q = at(PASSD + s * 1.2, 0);
    addBox(
      ax ? q[0] - 0.05 : c[0] - hx,
      ax ? q[0] + 0.05 : c[0] + hx,
      PASSY,
      PASSY + 1.05,
      ax ? c[1] - hz : q[1] - 0.05,
      ax ? c[1] + hz : q[1] + 0.05,
      0,
      1,
      'pass'
    );
  }
  for (const s of [-1, 1])
    for (const e of [-1, 1]) {
      const q = at(PASSD + s * 1.05, e * (pw - 0.15));
      addBox(q[0] - 0.15, q[0] + 0.15, 0, PASSY, q[1] - 0.15, q[1] + 0.15, 1, 1, 'pass');
    }
}
DOORS.forEach((d, i) => {
  d.id = i;
  d.planks = 0;
  d.torn = 0;
  d.y = LVY(d.lv);
});
const PLANKS_MAX = 5;
const STDOOR = [];
for (let lv = 0; lv <= NLV; lv++)
  STDOOR.push({
    up: DOORS.find(d => d.lv === lv && d.sens === 'montée') || null,
    arr: DOORS.find(d => d.lv === lv && d.sens === 'arrivée') || null
  });
const levelOf = y => {
  let k = NLV;
  while (k > 0 && LVY(k) > y + 0.6) k--;
  return k;
};
function floorAt(x, z, ymax) {
  let best = -1e9;
  for (const f of FLOORS) {
    if (f.off || x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue;
    const y = f.ramp ? f.ya + ((z - f.z0) / (f.z1 - f.z0)) * (f.yb - f.ya) : f.y;
    if (y <= ymax && y > best) best = y;
  }
  return best === -1e9 ? 0 : best;
}
function collideP(p, r) {
  const yb = p.y + 0.15,
    yt = p.y + 1.7;
  for (const o of BOX) {
    if (!o.p || o.dead || o.y1 <= yb || o.y0 >= yt) continue;
    if (p.x + r <= o.x0 || p.x - r >= o.x1 || p.z + r <= o.z0 || p.z - r >= o.z1) continue;
    const cx = p.x < o.x0 ? o.x0 : p.x > o.x1 ? o.x1 : p.x,
      cz = p.z < o.z0 ? o.z0 : p.z > o.z1 ? o.z1 : p.z,
      dx = p.x - cx,
      dz = p.z - cz,
      d = Math.hypot(dx, dz);
    if (d > 1e-6) {
      if (d < r) {
        p.x = cx + (dx / d) * r;
        p.z = cz + (dz / d) * r;
      }
    } else {
      const toX0 = p.x - o.x0,
        toX1 = o.x1 - p.x,
        toZ0 = p.z - o.z0,
        toZ1 = o.z1 - p.z,
        least = Math.min(toX0, toX1, toZ0, toZ1);
      if (least === toX0) p.x = o.x0 - r;
      else if (least === toX1) p.x = o.x1 + r;
      else if (least === toZ0) p.z = o.z0 - r;
      else p.z = o.z1 + r;
    }
  }
}
const BBOX = BOX.filter(o => o.b);
let RHIT = null;
function rayWallHit(ox, oy, oz, dx, dy, dz, tmax) {
  RHIT = null;
  const t = rayWall(ox, oy, oz, dx, dy, dz, tmax, 1);
  return { t, o: RHIT };
}
function rayWall(ox, oy, oz, dx, dy, dz, tmax, keep) {
  let best = tmax;
  const ix = 1 / (dx || 1e-9),
    iy = 1 / (dy || 1e-9),
    iz = 1 / (dz || 1e-9);
  for (const o of BBOX) {
    if (o.dead) continue;
    let t0 = (o.x0 - ox) * ix,
      t1 = (o.x1 - ox) * ix;
    if (t0 > t1) {
      const q = t0;
      t0 = t1;
      t1 = q;
    }
    let u0 = (o.y0 - oy) * iy,
      u1 = (o.y1 - oy) * iy;
    if (u0 > u1) {
      const q = u0;
      u0 = u1;
      u1 = q;
    }
    if (u0 > t0) t0 = u0;
    if (u1 < t1) t1 = u1;
    if (t0 > t1) continue;
    let w0 = (o.z0 - oz) * iz,
      w1 = (o.z1 - oz) * iz;
    if (w0 > w1) {
      const q = w0;
      w0 = w1;
      w1 = q;
    }
    if (w0 > t0) t0 = w0;
    if (w1 < t1) t1 = w1;
    if (t0 > t1 || t1 < 0) continue;
    const t = t0 > 0 ? t0 : 0;
    if (t < best) {
      best = t;
      if (keep) RHIT = o;
    }
  }
  return best;
}
const PAR = 0.8,
  PLAZA = 30,
  PLAZAX = 45,
  EYE = 1.62,
  WALLHALF = 7.5,
  NFB = Math.ceil((2 * BX) / 1.5),
  CLK = H / 17.6;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mkRng = s => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ROADS = [
  { n: 'Nord', day: 1, w: 12, a: [0, -88], b: [0, -PLAZA], wall: 1 },
  { n: 'Est', day: 2, w: 12, a: [101, 0], b: [PLAZAX, 0], wall: 1 },
  { n: 'Sud', day: 3, w: 12, a: [0, 88], b: [0, PLAZA], wall: 1 },
  { n: 'Ouest', day: 4, w: 12, a: [-101, 0], b: [-PLAZAX, 0], wall: 1 },
  { n: 'ruelle nord-est', day: 6, w: 5, a: [68, -68], b: [PLAZAX, -PLAZA] },
  { n: 'ruelle sud-ouest', day: 7, w: 5, a: [-68, 68], b: [-PLAZAX, PLAZA] },
  { n: 'ruelle sud-est', day: 8, w: 5, a: [68, 68], b: [PLAZAX, PLAZA] },
  { n: 'ruelle nord-ouest', day: 9, w: 5, a: [-68, -68], b: [-PLAZAX, -PLAZA] }
];
for (const r of ROADS) {
  r.wh = WALLHALF;
  r.wb = 10;
  r.wl = 7.6;
}
const ROADS_MODE = {
  in: ROADS.map(r => ({ day: r.day, w: r.w, wh: r.wh, wb: r.wb, wl: r.wl })),
  out: ROADS.map((r, k) =>
    k === 0 || k === 2 ? { day: 1, w: 52, wh: 26, wb: 16, wl: 32 } : { day: 99, w: r.w, wh: r.wh, wb: r.wb, wl: r.wl }
  )
};
for (const r of ROADS) {
  const dx = r.b[0] - r.a[0],
    dz = r.b[1] - r.a[1],
    l = Math.hypot(dx, dz);
  r.len = l;
  r.dx = dx / l;
  r.dz = dz / l;
  r.px = -r.dz;
  r.pz = r.dx;
  r.faces = [0, 1, 2, 3].filter(f => FACES[f][0] * -r.dx + FACES[f][1] * -r.dz > 0.5);
}

const HELI = [6.8, 6.8];

const ZT = [
  { n: 'Rôdeur', hp: 20, sp: 1.9, cl: 1, rs: 2.7, dps: 9, cash: 1, sc: 1, r: 0.42 },
  { n: 'Coureur', hp: 12, sp: 4.3, cl: 1.8, rs: 4.6, dps: 7, cash: 1, sc: 0.96, r: 0.38 },
  { n: 'Colosse', hp: 160, sp: 1.35, cl: 0.62, rs: 2.1, dps: 26, cash: 6, sc: 1.32, r: 0.62 },
  { n: 'Mastodonte', hp: 2400, sp: 1.15, cl: 0.52, rs: 1.9, dps: 70, cash: 150, sc: 2.25, r: 1.05 },
  { n: 'Sprinteur', hp: 10, sp: 6.3, cl: 2.2, rs: 5.5, dps: 6, cash: 2, sc: 0.95, r: 0.36 },
  { n: 'Casseur', hp: 90, sp: 1.75, cl: 0.8, rs: 2.4, dps: 18, cash: 5, sc: 1.12, r: 0.5 },
  { n: 'Porteur', hp: 55, sp: 2.3, cl: 0.9, rs: 3, dps: 8, cash: 30, sc: 1.02, r: 0.45 },
  { n: 'Hurleur', hp: 40, sp: 2.2, cl: 1, rs: 3, dps: 8, cash: 8, sc: 1, r: 0.42 }
];
const VARD = {
  4: 'il fonce vers la sortie, abats-le vite',
  5: 'il arrache les planches, casse les cloisons et frappe fort',
  6: "il emporte un sac de pièces : abats-le avant qu'il s'échappe (gros butin)",
  7: 'son cri accélère les zombies autour de lui'
};
const DAYN = [0, 120, 240, 420, 700, 1100, 1700, 2600, 3900, 5800, 8500];
const dayCount = d => (d <= 10 ? DAYN[d] : Math.round(8500 * Math.pow(1.4, d - 10)));
const hpMul = d => Math.pow(1.3, d - 1);
const spawnDur = d => 28 + 9 * Math.min(d, 12);
const bossN = d => (d >= 10 ? 3 : d >= 8 ? 2 : d >= 5 ? 1 : 0);
const roadOpen = (r, d) => ROADS[r].day <= d;
const INV_DAY = 6,
  invShare = d => Math.min(0.2, 0.04 + 0.025 * (d - INV_DAY)),
  invCap = d => Math.min(NLV, d - 4);

const TT = {
  mg: { n: 'Mitrailleuse', c: '#ffcf5a' },
  la: { n: 'Laser', c: '#ff5a6e' },
  mo: { n: 'Mortier', c: '#b9c46a' },
  fl: { n: 'Lance-flammes', c: '#ff8a3d' }
};
const TKEYS = ['mg', 'la', 'mo', 'fl'];
const ESC = [5, 4, 18, 60, 6, 10, 12, 6];
const BIG = [0, 0, 1, 1, 0, 1, 0, 0];
const bigZ = ty => BIG[ty] === 1;
const SH=(()=>{
const {PAL,EL,TAU}=K;
const at=(b,o,fn)=>b.group({p:o.p||[0,0,0],r:o.r||[0,0,0],s:o.s===undefined?1:o.s},fn);
const flame=(b,o={})=>at(b,o,b=>{const E=EL.feu;   // touffe de flammes : langues effilées, du rouge sombre au jaune
  [[0,0,0,1,0],[.16,0,.05,.68,.5],[-.15,0,-.04,.6,-.6],[.02,0,-.16,.5,1.4],[-.03,0,.17,.46,2.2]].forEach((q,i)=>{
    b.add(K.cone(.14,.62,5),{p:[q[0],.31*q[3],q[2]],r:[.12*Math.sin(q[4]),q[4],.16*Math.cos(q[4]*2)],s:[q[3],q[3],q[3]],c:i?E.main:E.dark,c2:E.glow,ch:'g',jit:0});});
  b.add(K.ico(.13,0),{p:[0,.08,0],c:E.dark,ch:'g',jit:.08});});
const drop=(b,o={})=>at(b,o,b=>{const E=EL.eau;    // goutte d'eau et bulles, brillantes
  b.add(K.lathe([[0,0],[.17,.1],[.21,.24],[.15,.4],[.05,.55],[0,.64]],7),{c:E.main,c2:E.glow,ch:'s',flat:false,jit:0});
  b.add(K.sph(.07,6,4),{p:[.2,.34,.06],c:E.light,ch:'s',flat:false,jit:0}).add(K.sph(.05,6,4),{p:[-.17,.2,-.1],c:E.glow,ch:'s',flat:false,jit:0}).add(K.sph(.035,5,3),{p:[.06,.56,.16],c:E.glow,ch:'s',flat:false,jit:0});});
const leaf=(b,o={})=>at(b,o,b=>{const E=EL.bois,L=[[0,-.5],[.16,-.18],[.13,.2],[0,.5],[-.13,.2],[-.16,-.18]]; // pousse : trois feuilles et un bourgeon
  b.add(K.cyl(.025,.04,.3,5),{p:[0,.15,0],c:PAL.barkD});
  [[0,.42,0,.25,0,.75],[.5,.3,.2,-.5,2.1,.62],[-.45,.28,-.15,-.55,4.2,.58]].forEach((q,i)=>b.group({p:[0,.26,0],r:[0,q[4],0]},b=>b.add(K.prism(L,.03),{p:[0,.24*q[5],.2*q[5]],r:[-1.05+q[0]*.2,0,0],s:[q[5],1,q[5]],c:i===1?E.main:i?E.light:E.glow})));
  b.add(K.ico(.06,0),{p:[0,.33,0],c:E.glow,ch:'g',jit:0});});
const crystal=(b,o={})=>at(b,o,b=>{const E=EL.terre; // éclats de roche et gemme d'ambre
  [[0,0,0,1,0,0],[.17,0,.04,.62,.35,-.5],[-.16,0,.06,.55,-.3,.55],[.02,0,-.17,.48,-.5,-.1]].forEach((q,i)=>b.group({p:[q[0],0,q[2]],r:[q[4],i*1.3,q[5]]},b=>{
    b.add(K.cyl(.1*q[3],.13*q[3],.34*q[3],5),{p:[0,.17*q[3],0],c:i%2?PAL.stoneD:PAL.dirt,c2:E.main});b.add(K.cone(.1*q[3],.22*q[3],5),{p:[0,.45*q[3],0],c:E.main,c2:E.light});}));
  b.add(K.oct(.09),{p:[.08,.2,.14],s:[1,1.5,1],c:0xffb347,ch:'s',jit:0});});
const bolt=(b,o={})=>at(b,o,b=>{const E=EL.elec;     // éclair en zigzag et sa bobine
  const Z=[[-.02,0],[.16,.26],[.05,.27],[.2,.62],[-.1,.3],[.03,.29],[-.14,0]];
  b.add(K.prism(Z,.07),{p:[0,.07,.035],r:[-Math.PI/2,0,0],c:E.main,c2:E.glow,ch:'g',jit:0});
  b.add(K.torus(.1,.03,5,8),{p:[0,.05,0],r:[Math.PI/2,0,0],c:PAL.bronze,ch:'s'}).add(K.cyl(.05,.07,.1,6),{p:[0,.05,0],c:PAL.iron});});
const gust=(b,o={})=>at(b,o,b=>{const E=EL.vent;     // rafale : trois anneaux qui montent en se resserrant, et une pointe (V12.1, Zéphyr)
  [[.15,.1,-.3],[.11,.28,.25],[.07,.44,-.2]].forEach((q,i)=>b.add(K.torus(q[0],.024,5,10),{p:[0,q[1],0],r:[Math.PI/2+q[2],0,0],c:i===1?E.main:E.light,c2:E.glow,ch:'g',jit:0}));
  b.add(K.cone(.05,.16,5),{p:[0,.6,0],c:E.glow,ch:'g',jit:0});});
const MOTIF={feu:flame,eau:drop,bois:leaf,terre:crystal,elec:bolt,vent:gust};
const motif=(b,el,o)=>(MOTIF[el]||flame)(b,o);
const eye=(b,o={})=>{const r=o.r||.15;at(b,{p:o.p,r:o.rot},b=>{if(o.glow!==undefined){b.add(K.sph(r,7,5),{c:o.glow,ch:'g',flat:false,jit:0});return;}
  b.add(K.sph(r,7,5),{c:0xf6f3ea,ch:'g',flat:false,jit:0}).add(K.sph(r*.5,6,4),{p:[0,0,r*.8],s:[1,1,.5],c:o.iris===undefined?0x14181c:o.iris,ch:'g',flat:false,jit:0});});};
const bricks=(b,o)=>{const rows=o.rows||3,n=o.n||10,h=o.h||1.5,rh=h/rows,y0=o.y||0,tp=o.taper===undefined?1:o.taper,cols=o.c?[o.c]:[PAL.stone,PAL.stoneL,PAL.stoneD,PAL.stone];
  for(let k=0;k<rows;k++){const r=o.r*(1+(tp-1)*(k+.5)/rows),w=TAU*r/n*.96,d=o.d||.42;for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU,j=b.rnd();
      b.add(K.box(w,rh*.94,d,1,.9),{p:[Math.sin(a)*(r-d/2),y0+(k+.5)*rh,Math.cos(a)*(r-d/2)],r:[0,a,0],c:K.shade(cols[Math.floor(j*cols.length)%cols.length],.92+j*.16),jit:.03});}}};
const blockWall=(b,o)=>at(b,o,b=>{const rows=o.rows||3,cols=o.cols||4,rh=o.h/rows,cw=o.w/cols,pal=o.c?[o.c]:[PAL.stone,PAL.stoneL,PAL.stoneD];
  for(let k=0;k<rows;k++){const off=k%2?cw/2:0;for(let i=-1;i<cols;i++){let x0=-o.w/2+i*cw+off,x1=x0+cw;x0=Math.max(x0,-o.w/2);x1=Math.min(x1,o.w/2);if(x1-x0<.05)continue;const j=b.rnd();
      b.add(K.box((x1-x0)*.97,rh*.95,o.d*(.94+j*.08)),{p:[(x0+x1)/2,(k+.5)*rh,0],c:K.shade(pal[Math.floor(j*pal.length)%pal.length],.92+j*.16),jit:.03});}}});
const planks=(b,o)=>at(b,o,b=>{const n=o.n||4;for(let i=0;i<n;i++){const j=b.rnd(),c=K.shade(o.c||PAL.wood,.88+j*.24);
    if(o.vertical)b.add(K.box(o.w/n*.93,o.h,o.d),{p:[-o.w/2+(i+.5)*o.w/n,0,0],c,jit:.03});else b.add(K.box(o.w,o.h/n*.93,o.d),{p:[0,-o.h/2+(i+.5)*o.h/n,0],c,jit:.03});}});
const banner=(b,o={})=>at(b,o,b=>{const h=o.h||2,w=o.w||.55,l=o.l||.9,c=o.c||PAL.cloth;
  b.add(K.cyl(.035,.045,h,5),{p:[0,h/2,0],c:PAL.woodD}).add(K.oct(.07),{p:[0,h+.05,0],c:PAL.gold,ch:'s'});
  b.add(K.prism([[0,0],[w,0],[w,l*.8],[w/2,l],[0,l*.8]],.03),{p:[.03,h-.08,-.015],r:[Math.PI/2,0,0],c,c2:K.shade(c,.72)});
  b.add(K.box(w*.9,.05,.035),{p:[.03+w/2,h-.3,-.025],c:PAL.gold,ch:'s'});});
const gem=(b,o={})=>at(b,o,b=>b.add(K.oct(.5),{s:[1,1.45,1],c:o.c===undefined?PAL.crystal:o.c,c2:0xffffff,ch:'s',jit:.1}));
return{at,flame,drop,leaf,crystal,bolt,motif,eye,bricks,blockWall,planks,banner,gem};
})();
{
  const { PAL } = K,
    PI = Math.PI;
  const nrm = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const frame = (d, u) => {
    const Y = nrm(d),
      Z = nrm(crs(u, Y)),
      X = crs(Y, Z);
    return [Math.atan2(-Z[1], Z[2]), Math.asin(Math.max(-1, Math.min(1, Z[0]))), Math.atan2(-Y[0], X[0])];
  };
  const GANT = K.mix(PAL.dirt, PAL.sand, 0.36),
    GANT_D = K.shade(PAL.dirt, 0.86),
    CUIR = K.mix(PAL.bark, PAL.wood, 0.5),
    CUIR_D = PAL.barkD;

  const doigt = (b, ax, az, y, rf, ls, c = GANT, j = 0.07) => {
    const q = (f, rho, dy) => {
      const a = ((12 + (f - 12) * ls) * PI) / 180;
      return [(ax + rho) * Math.cos(a), y + dy, -(az + rho) * Math.sin(a)];
    };
    b.add(
      K.tube(
        [q(12, 0.0175, 0), q(98, 0.0125, 0), q(160, 0.011, -0.001), q(205, 0.0095, -0.002), q(222, 0.008, -0.002)],
        [rf * 1.1, rf * 1.22, rf * 1.08, rf * 0.92, rf * 0.55],
        5
      ),
      { c, jit: j }
    );
  };
  const paume = (b, ax, yc, c = GANT, cD = GANT_D) => {
    b.add(K.ico(0.05, 0), { p: [ax + 0.011, yc, 0.034], s: [0.44, 0.94, 1], r: [0, 0.1, 0], c, jit: 0.06 }); // dos de la main, des jointures au poignet
    b.add(K.ico(0.023, 0), { p: [-0.003, yc + 0.02, 0.04], s: [1, 1.15, 1.1], c }); // éminence du pouce
    b.add(K.ico(0.021, 0), { p: [0.006, yc - 0.022, 0.046], s: [1, 1.2, 1.1], c: cD });
  }; // talon de la main
  const bras = (b, w, a, u, len, H) => manche(b, w, a, u, len, H || teinte(null));

  const poing = (b, ra, c = GANT, cD = GANT_D) => {
    for (const q of [
      [0.03, 0.0105, 1],
      [0.009, 0.011, 1],
      [-0.012, 0.0105, 0.97],
      [-0.032, 0.0095, 0.88]
    ])
      doigt(b, ra, ra, q[0], q[1], q[2], c);
    b.add(
      K.tube(
        [
          [0.004, 0.028, 0.05],
          [-0.016, 0.046, 0.026],
          [-ra - 0.0135, 0.05, -0.002],
          [-ra - 0.004, 0.046, -0.027],
          [-ra + 0.003, 0.044, -0.033]
        ],
        [0.016, 0.0135, 0.0125, 0.0105, 0.006],
        5
      ),
      { c, jit: 0.07 }
    ); // pouce posé au-dessus de l'index
    paume(b, ra, -0.002, c, cD);
  };
  const BIAIS = frame([-0.12, 0.8, -0.59], [0.855, -0.12, -0.5]);

  const HDEF = { sleeve: 0x3a4047, sleeveD: 0x272b30, glove: 0x6b655b, gloveD: 0x3f3b35 };
  const hexa = c => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);
  const teinte = ctx => {
    const H = Object.assign({}, HDEF),
      h = ctx && ctx.H;
    if (h) for (const k in HDEF) if (h[k] !== undefined && h[k] !== null) H[k] = hexa(h[k]);
    return H;
  };
  const NO = 0x26292d,
    NO_L = 0x383c42,
    NO_D = 0x17181b,
    AC = 0x434950,
    AC_L = 0x69717a,
    AC_D = 0x2c3035,
    SA = 0xa48b62,
    SA_L = 0xbea57b,
    SA_D = 0x7d6849,
    OD = 0x56603f,
    OD_L = 0x69744f,
    OD_D = 0x3d4530,
    VERRE = 0x0e2a36,
    ROUGE = 0xff3424;
  const coulEl = ctx => {
    const E = ctx && ctx.el && K.EL[ctx.el];
    if (!E) return [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D];
    return [
      K.mix(NO, E.main, 0.6),
      K.mix(NO_L, E.light, 0.55),
      K.mix(NO_D, E.dark, 0.35),
      K.mix(SA, E.main, 0.55),
      K.mix(SA_L, E.light, 0.5),
      K.mix(SA_D, E.dark, 0.45),
      K.mix(OD, E.main, 0.55),
      K.mix(OD_L, E.light, 0.5),
      K.mix(OD_D, E.dark, 0.45)
    ];
  };
  const ZR = [-PI / 2, 0, 0]; // couche l'axe Y d'une forme le long de −Z : le haut d'un cylindre ou d'un profil tourné regarde vers l'avant
  const creux = (b, ext, int, p, o) => b.add(K.lathe([int[0], ...ext, ...int.slice().reverse()], 10), Object.assign({ p, r: ZR }, o));
  const manche = (b, w, a, u, len, H) =>
    b.group({ p: w, r: frame(a, u) }, b => {
      b.add(
        K.lathe(
          [
            [0.029, -0.014],
            [0.032, 0.004],
            [0.0345, 0.022],
            [0.0375, 0.036],
            [0.038, 0.044],
            [0.033, 0.046]
          ],
          8
        ),
        { c: H.gloveD, c2: H.glove, jit: 0.03 }
      );
      b.add(K.box(0.009, 0.024, 0.03), { p: [0.033, 0.022, 0], r: [0, 0, -0.12], c: H.gloveD, jit: 0 });
      b.add(
        K.lathe(
          [
            [0.033, 0.03],
            [0.0465, 0.036],
            [0.049, 0.064],
            [0.047, 0.08],
            [0.051, 0.1],
            [0.054, 0.16],
            [0.052, 0.175],
            [0.0565, 0.19],
            [0.059, len]
          ],
          8,
          { capT: true }
        ),
        { c: K.mix(H.sleeveD, H.sleeve, 0.6), c2: H.sleeve, jit: 0.03 }
      );
      b.add(K.cyl(0.0498, 0.0498, 0.013, 8), { p: [0, 0.05, 0], c: H.sleeveD, jit: 0.02 });
      b.add(K.box(0.009, 0.032, 0.018), { p: [0.05, 0.05, 0], c: H.sleeveD, jit: 0 });
    });
  const paumeM = (b, ax, yc, H, pad) => {
    b.add(K.ico(0.05, 1), { p: [ax + 0.011, yc, 0.034], s: [0.44, 0.94, 1], r: [0, 0.1, 0], c: H.glove, jit: 0.025 });
    b.add(K.ico(0.023, 0), { p: [-0.003, yc + 0.02, 0.04], s: [1, 1.15, 1.1], c: H.glove, jit: 0.03 });
    b.add(K.ico(0.021, 0), { p: [0.006, yc - 0.022, 0.046], s: [1, 1.2, 1.1], c: H.gloveD, jit: 0.03 });
    if (pad) b.add(K.box(0.009, 0.048, 0.024), { p: [ax + 0.031, yc, 0.016], r: [0, 0.1, 0], c: H.gloveD, jit: 0 });
  };
  const poingM = (b, ra, H) => {
    for (const q of [
      [0.03, 0.0105, 1],
      [0.009, 0.011, 1],
      [-0.012, 0.0105, 0.97],
      [-0.032, 0.0095, 0.88]
    ])
      doigt(b, ra, ra, q[0], q[1], q[2], H.glove, 0.035);
    b.add(
      K.tube(
        [
          [0.004, 0.028, 0.05],
          [-0.016, 0.046, 0.026],
          [-ra - 0.0135, 0.05, -0.002],
          [-ra - 0.004, 0.046, -0.027],
          [-ra + 0.003, 0.044, -0.033]
        ],
        [0.016, 0.0135, 0.0125, 0.0105, 0.006],
        5
      ),
      { c: H.glove, jit: 0.035 }
    );
    paumeM(b, ra, -0.002, H, true);
  };
  const mainD = (b, H, TH, ax, az, index, pouce) => {
    b.group({ r: [TH, 0, 0] }, b => {
      for (const y of [0.004, -0.017, -0.037]) doigt(b, ax, az, y, y < -0.03 ? 0.0095 : 0.0105, y < -0.03 ? 0.88 : 1, H.glove, 0.035);
      paumeM(b, ax, -0.006, H, false);
    });
    b.add(K.tube(index, [0.0112, 0.0118, 0.0102, 0.0088, 0.0055], 5), { c: H.glove, jit: 0.035 });
    b.add(K.tube(pouce, [0.0155, 0.013, 0.0118, 0.0102, 0.006], 5), { c: H.glove, jit: 0.035 });
  };
  const mainG = (b, H, p, ra, w, a, u, len) =>
    b.group({ p, s: [-1, 1, 1] }, b => {
      poingM(b, ra, H);
      manche(b, [-w[0] + p[0], w[1] - p[1], w[2] - p[2]], [-a[0], a[1], a[2]], [-u[0], u[1], u[2]], len, H);
    });
  const mainSous = (b, H, z, yb, hw, a, len) => {
    const G = H.glove,
      D = H.gloveD;
    b.add(K.ico(0.026, 0), { p: [-0.004, yb - 0.011, z + 0.004], s: [1.15, 0.6, 1.45], c: G, jit: 0.03 }); // paume
    b.add(K.ico(0.02, 0), { p: [-hw - 0.006, yb - 0.006, z + 0.026], s: [0.8, 1, 1.2], c: D }); // talon de la main
    b.add(
      K.tube(
        [
          [-hw - 0.008, yb - 0.004, z + 0.03],
          [-hw - 0.011, yb + 0.012, z + 0.006],
          [-hw - 0.009, yb + 0.026, z - 0.022],
          [-hw - 0.006, yb + 0.032, z - 0.044]
        ],
        [0.0125, 0.0112, 0.0098, 0.006],
        5
      ),
      { c: G, jit: 0.035 }
    ); // pouce
    for (let i = 0; i < 4; i++) {
      const zz = z - 0.026 + i * 0.0175,
        r = i === 3 ? 0.0082 : 0.0095;
      b.add(
        K.tube(
          [
            [0.004, yb - 0.014, zz],
            [hw + 0.009, yb - 0.008, zz - 0.002],
            [hw + 0.012, yb + 0.016, zz - 0.004],
            [hw + 0.006, yb + 0.034, zz - 0.006]
          ],
          [r * 1.15, r * 1.1, r, r * 0.6],
          5
        ),
        { c: G, jit: 0.035 }
      );
    }
    manche(b, [-hw - 0.012, yb - 0.016, z + 0.05], a, [-0.75, 0.55, 0.35], len, H);
  };
  const pontet = (b, z0, z1, yc, yb, c) =>
    b.add(
      K.tube(
        [
          [0, yc, z0],
          [0, yb + 0.006, z0 - 0.004],
          [0, yb, z0 - 0.016],
          [0, yb, z1 + 0.012],
          [0, yb + 0.008, z1],
          [0, yc, z1 - 0.002]
        ],
        0.0033,
        4
      ),
      { c }
    );

  MODELS['vm.pistolet'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(91),
      TH = -0.36,
      BY = 0.058,
      SY = 0.0845;
    b.add(K.box(0.025, 0.028, 0.185, 0.88, 1), { p: [0, 0.062, -0.058], c: AC_D, c2: AC, ch: 's' });
    for (let i = 0; i < 6; i++) b.add(K.box(0.0262, 0.019, 0.0022), { p: [0, 0.0605, 0.029 - i * 0.0056], c: NO_D, jit: 0 });
    b.add(K.box(0.011, 0.0014, 0.036), { p: [0.003, 0.0763, -0.024], c: NO_D, jit: 0 });
    b.add(K.box(0.009, 0.0012, 0.03), { p: [0.003, 0.0768, -0.026], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0068, 0.0068, 0.006, 8), { p: [0, BY, -0.152], r: ZR, c: AC_L, ch: 's' });
    b.add(K.cyl(0.0046, 0.0046, 0.002, 8), { p: [0, BY, -0.1556], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.sym(sd => {
      b.add(K.box(0.0068, 0.0085, 0.008), { p: [sd * 0.0055, SY - 0.00425, 0.025], c: NO_D });
      b.add(K.box(0.0022, 0.0022, 0.001), { p: [sd * 0.0055, SY - 0.0035, 0.0292], c: 0xf2f0e6, ch: 'g', jit: 0 });
    });
    b.add(K.box(0.0034, 0.0085, 0.006), { p: [0, SY - 0.00425, -0.142], c: NO_D });
    b.add(K.box(0.0022, 0.0022, 0.001), { p: [0, SY - 0.0035, -0.1388], c: 0xf2f0e6, ch: 'g', jit: 0 });
    b.add(K.box(0.023, 0.017, 0.118), { p: [0, 0.0395, -0.087], c: NO, c2: NO_L });
    for (let i = 0; i < 3; i++) b.add(K.box(0.0236, 0.003, 0.006), { p: [0, 0.0305, -0.104 - i * 0.016], c: NO_D, jit: 0 });
    b.add(K.box(0.024, 0.017, 0.072), { p: [0, 0.0395, 0.004], c: NO, c2: NO_L });
    b.add(K.box(0.022, 0.01, 0.026), { p: [0, 0.038, 0.046], r: [-0.25, 0, 0], c: NO });
    b.add(K.box(0.002, 0.005, 0.03), { p: [-0.0124, 0.0445, -0.038], c: AC_D, ch: 's', jit: 0 });
    b.add(K.box(0.002, 0.006, 0.009), { p: [-0.0124, 0.039, -0.064], c: AC_D, ch: 's', jit: 0 });
    pontet(b, -0.03, -0.086, 0.033, 0.004, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.021, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.045, 0],
            [0, 0, 0.002],
            [0, -0.045, 0.005],
            [0, -0.06, 0.006]
          ],
          [0.021, 0.0215, 0.022, 0.022],
          6
        ),
        { s: [0.66, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.027, 0.008, 0.044), { p: [0, -0.066, 0.006], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.03, -0.012],
        [0.024, 0.028, -0.034],
        [0.013, 0.024, -0.048],
        [0.003, 0.021, -0.051],
        [-0.002, 0.02, -0.049]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.043, 0.022],
        [-0.02, 0.045, -0.006],
        [-0.019, 0.043, -0.03],
        [-0.017, 0.042, -0.04]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    b.group({ r: [TH, 0, 0], s: [-1, 1, 1] }, b => {
      for (const y of [-0.002, -0.021, -0.04]) doigt(b, 0.027, 0.037, y, y < -0.03 ? 0.0098 : 0.0108, 0.92, H.glove, 0.035);
      paumeM(b, 0.03, -0.016, H, true);
    });
    b.add(
      K.tube(
        [
          [-0.04, 0.014, 0.03],
          [-0.034, 0.024, 0.004],
          [-0.026, 0.031, -0.022],
          [-0.022, 0.033, -0.042]
        ],
        [0.0145, 0.0125, 0.0105, 0.006],
        5
      ),
      { c: H.glove, jit: 0.035 }
    );
    manche(b, [-0.046, -0.012, 0.06], [-0.55, -0.45, 0.7], [-0.6, 0.6, 0.5], 0.45, H);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.17, -0.13, -0.4, 0.05, 0.28, 0.1],
      aim: [0, -SY, -0.38],
      tip: [0, BY, -0.16]
    };
  };

  MODELS['vm.assaut'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(92),
      TH = -0.36,
      BY = 0.088,
      SY = 0.15;
    b.add(K.box(0.03, 0.036, 0.18), { p: [0, 0.053, -0.04], c: SA_D, c2: SA });
    b.add(K.box(0.032, 0.036, 0.19), { p: [0, 0.089, -0.045], c: SA, c2: SA_L });
    b.add(K.box(0.033, 0.03, 0.054), { p: [0, 0.03, -0.101], c: SA_D, c2: SA });
    b.add(K.box(0.03, 0.008, 0.016), { p: [0, 0.103, 0.058], c: NO_D });
    b.add(K.box(0.01, 0.008, 0.012), { p: [-0.019, 0.103, 0.062], c: NO_D });
    b.add(K.box(0.002, 0.016, 0.008), { p: [-0.0162, 0.052, -0.072], c: NO_D, jit: 0 });
    b.add(K.box(0.002, 0.005, 0.016), { p: [-0.0162, 0.06, 0.006], c: NO_D, jit: 0 });
    b.add(K.box(0.021, 0.01, 0.47), { p: [0, 0.112, -0.175], c: NO_D, ch: 's' });
    for (let k = 0; k < 11; k++) b.add(K.box(0.023, 0.003, 0.007), { p: [0, 0.1175, -0.175 - k * 0.02], c: NO, jit: 0 });
    b.add(K.cyl(0.025, 0.025, 0.27, 8, { a0: PI / 8 }), { p: [0, BY, -0.275], r: ZR, c: SA, jit: 0.05 });
    for (const z of [-0.18, -0.23, -0.28, -0.33, -0.38])
      b.sym(sd => b.add(K.box(0.002, 0.008, 0.032), { p: [sd * 0.0234, BY, z], c: NO_D, jit: 0 }));
    b.add(K.cyl(0.0085, 0.0085, 0.095, 8), { p: [0, BY, -0.457], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.012, 0.012, 0.046, 8, { a0: PI / 8 }), { p: [0, BY, -0.527], r: ZR, c: AC_D, ch: 's' });
    for (let k = 0; k < 3; k++)
      b.group({ p: [0, BY, -0.535], r: [0, 0, (k * PI) / 3] }, g => g.add(K.box(0.026, 0.0028, 0.02), { c: NO_D, jit: 0 }));
    b.add(K.box(0.018, 0.007, 0.022), { p: [0, 0.1205, 0.04], c: NO_D });
    b.add(K.box(0.016, 0.008, 0.02), { p: [0, 0.121, -0.395], c: NO_D });
    b.add(K.box(0.022, 0.018, 0.036), { p: [0, 0.126, -0.026], c: NO_D, ch: 's' });
    creux(
      b,
      [
        [0.0185, 0],
        [0.0195, 0.006],
        [0.0195, 0.042],
        [0.0212, 0.048],
        [0.0212, 0.056]
      ],
      [
        [0.0158, 0],
        [0.0164, 0.006],
        [0.0164, 0.042],
        [0.0182, 0.048],
        [0.0182, 0.056]
      ],
      [0, SY, 0.004],
      { c: NO, ch: 's' }
    );
    b.add(K.cyl(0.0075, 0.0075, 0.008, 8), { p: [0, SY + 0.022, -0.022], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0075, 0.0075, 0.008, 8), { p: [0.022, SY, -0.022], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0165, 0.0165, 0.0012, 10), { p: [0, SY, -0.04], r: ZR, c: VERRE, ch: 'x', jit: 0 });
    b.add(K.oct(0.0017), { p: [0, SY, -0.039], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0145, 0.0145, 0.12, 8), { p: [0, 0.08, 0.11], r: ZR, c: NO_D, ch: 's' });
    b.add(
      K.prism(
        [
          [0.064, 0.088],
          [0.099, 0.088],
          [0.097, 0.212],
          [0.006, 0.212],
          [0.05, 0.13]
        ],
        0.03,
        { y0: -0.015 }
      ),
      { r: [0, 0, PI / 2], c: SA_D }
    );
    b.add(K.box(0.032, 0.094, 0.012), { p: [0, 0.052, 0.218], c: NO_D });
    b.add(K.box(0.026, 0.05, 0.05), { p: [0, -0.006, -0.104], r: [0.1, 0, 0], c: NO, c2: NO_L });
    b.add(K.box(0.025, 0.05, 0.048), { p: [0, -0.052, -0.114], r: [0.28, 0, 0], c: NO });
    b.add(K.box(0.029, 0.01, 0.052), { p: [0, -0.08, -0.124], r: [0.38, 0, 0], c: NO_D });
    pontet(b, -0.034, -0.074, 0.036, 0.006, SA_D);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.024, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    b.add(K.box(0.024, 0.01, 0.032), { p: [0, 0.062, -0.25], c: NO_D });
    b.add(K.cyl(0.0128, 0.0142, 0.072, 8), { p: [0, 0.026, -0.25], c: NO, c2: NO_L });
    b.add(K.cyl(0.015, 0.015, 0.008, 8), { p: [0, -0.012, -0.25], c: NO_D });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainG(b, H, [0, 0.02, -0.25], 0.0138, [-0.018, 0.014, -0.175], [-0.35, -0.7, 0.62], [-0.6, 0.6, 0.5], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.15],
      tip: [0, BY, -0.552]
    };
  };

  MODELS['vm.sniper'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(93),
      TH = -0.3,
      BY = 0.082,
      SY = 0.148;
    b.add(K.box(0.038, 0.042, 0.37, 0.82, 1), { p: [0, 0.052, -0.27], c: OD_D, c2: OD });
    b.add(K.box(0.04, 0.045, 0.17), { p: [0, 0.054, 0], c: OD_D, c2: OD });
    b.add(
      K.prism(
        [
          [0.04, 0.085],
          [0.085, 0.085],
          [0.093, 0.24],
          [0.004, 0.24],
          [0.03, 0.15]
        ],
        0.032,
        { y0: -0.016 }
      ),
      { r: [0, 0, PI / 2], c: OD_D }
    );
    b.add(K.box(0.026, 0.008, 0.12), { p: [0, 0.093, 0.175], c: NO_D });
    b.add(K.box(0.034, 0.094, 0.014), { p: [0, 0.049, 0.247], c: NO_D });
    b.add(K.cyl(0.0165, 0.0165, 0.19, 10), { p: [0, BY, -0.005], r: ZR, c: AC, ch: 's' });
    b.add(K.cyl(0.011, 0.0135, 0.03, 8), { p: [0, BY, 0.103], r: ZR, c: AC_D, ch: 's' });
    b.add(K.box(0.024, 0.006, 0.2), { p: [0, BY + 0.019, -0.01], c: NO_D, ch: 's' });
    b.add(
      K.tube(
        [
          [0.012, BY, 0.06],
          [0.032, BY - 0.004, 0.064],
          [0.047, BY - 0.016, 0.07]
        ],
        0.0042,
        6
      ),
      { c: AC_L, ch: 's' }
    );
    b.add(K.ico(0.0095, 1), { p: [0.05, BY - 0.02, 0.072], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0105, 0.0125, 0.62, 8), { p: [0, BY, -0.41], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0155, 0.0155, 0.055, 8, { a0: PI / 8 }), { p: [0, BY, -0.747], r: ZR, c: AC_D, ch: 's' });
    b.sym(sd => {
      for (const z of [-0.735, -0.75, -0.765]) b.add(K.box(0.004, 0.012, 0.007), { p: [sd * 0.0145, BY, z], c: NO_D, jit: 0 });
    });
    b.add(K.box(0.034, 0.014, 0.03), { p: [0, 0.026, -0.415], c: NO_D, ch: 's' });
    b.sym(sd => {
      b.add(K.cyl(0.0045, 0.0045, 0.2, 6), { p: [sd * 0.011, 0.021, -0.52], r: ZR, c: NO_D, ch: 's' });
      b.add(K.box(0.011, 0.009, 0.016), { p: [sd * 0.011, 0.021, -0.625], c: NO_D });
    });
    b.add(K.box(0.026, 0.028, 0.072), { p: [0, 0.022, -0.12], c: NO });
    pontet(b, -0.032, -0.078, 0.032, 0.006, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.02, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.044, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.02, 0.021, 0.022, 0.022],
          6
        ),
        { s: [0.7, 1, 1], c: OD_D, c2: OD }
      );
    });
    for (const z of [0.035, -0.075]) {
      b.add(K.box(0.02, 0.028, 0.014), { p: [0, 0.117, z], c: NO_D, ch: 's' });
      b.add(K.cyl(0.0185, 0.0185, 0.014, 10), { p: [0, SY, z], r: ZR, c: NO_D, ch: 's' });
    }
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.017, 0],
          [0.021, 0.012],
          [0.021, 0.05],
          [0.0155, 0.075],
          [0.0155, 0.26],
          [0.023, 0.3],
          [0.0255, 0.31],
          [0.0255, 0.36],
          [0, 0.36]
        ],
        10
      ),
      { p: [0, SY, 0.115], r: ZR, c: NO, ch: 's' }
    );
    b.add(K.cyl(0.0168, 0.0168, 0.002, 10), { p: [0, SY, 0.1155], r: ZR, c: 0x0d1a22, ch: 'g', jit: 0 });
    b.add(K.cyl(0.022, 0.022, 0.002, 10), { p: [0, SY, -0.2455], r: ZR, c: 0x3b7590, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0105, 0.0105, 0.022, 10), { p: [0, SY + 0.025, -0.03], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0112, 0.0112, 0.004, 10), { p: [0, SY + 0.034, -0.03], c: AC_L, ch: 's' });
    b.add(K.cyl(0.0105, 0.0105, 0.02, 10), { p: [0.024, SY, -0.03], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.014, 0.014, 0.012, 10), { p: [-0.021, SY, -0.03], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0144, 0.0144, 0.003, 10), { p: [-0.026, SY, -0.03], r: [0, 0, PI / 2], c: AC_L, ch: 's' });
    mainD(
      b,
      H,
      TH,
      0.015,
      0.022,
      [
        [0.027, 0.029, -0.012],
        [0.024, 0.027, -0.033],
        [0.013, 0.023, -0.047],
        [0.003, 0.02, -0.05],
        [-0.002, 0.019, -0.048]
      ],
      [
        [0.004, 0.03, 0.045],
        [-0.013, 0.042, 0.024],
        [-0.022, 0.045, 0],
        [-0.022, 0.045, -0.02],
        [-0.02, 0.045, -0.03]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainSous(b, H, -0.3, 0.031, 0.0175, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.2],
      tip: [0, BY, -0.78]
    };
  };

  MODELS['vm.fusil'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(81),
      TH = -0.36,
      BY = 0.088,
      SY = 0.148;
    b.add(K.box(0.031, 0.038, 0.18), { p: [0, 0.052, -0.04], c: NO, c2: NO_L });
    b.add(K.box(0.033, 0.036, 0.19), { p: [0, 0.089, -0.045], c: NO, c2: NO_L, ch: 's' });
    b.add(K.box(0.034, 0.03, 0.056), { p: [0, 0.03, -0.102], c: NO });
    b.add(K.box(0.03, 0.008, 0.016), { p: [0, 0.103, 0.058], c: NO_D });
    b.add(K.box(0.01, 0.008, 0.012), { p: [-0.019, 0.103, 0.062], c: NO_D });
    b.add(K.box(0.002, 0.016, 0.008), { p: [-0.0167, 0.052, -0.072], c: AC_D, jit: 0 });
    b.add(K.box(0.002, 0.005, 0.016), { p: [-0.0167, 0.06, 0.006], c: AC_L, ch: 's', jit: 0 });
    b.add(K.box(0.002, 0.014, 0.05), { p: [0.0167, 0.09, -0.05], c: 0x9a7a36, ch: 's', jit: 0 });
    b.add(K.box(0.021, 0.01, 0.55), { p: [0, 0.112, -0.215], c: NO_D, ch: 's' });
    for (let k = 0; k < 14; k++) b.add(K.box(0.023, 0.003, 0.007), { p: [0, 0.1175, -0.17 - k * 0.021], c: NO_L, jit: 0 });
    b.add(K.cyl(0.026, 0.026, 0.35, 8, { a0: PI / 8 }), { p: [0, BY, -0.315], r: ZR, c: NO, jit: 0.05 });
    for (const z of [-0.18, -0.23, -0.28, -0.33, -0.38, -0.43])
      b.sym(sd => b.add(K.box(0.002, 0.008, 0.032), { p: [sd * 0.0243, BY, z], c: NO_D, jit: 0 }));
    b.add(K.box(0.003, 0.012, 0.06), { p: [-0.0245, BY - 0.012, -0.3], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0092, 0.0092, 0.12, 8), { p: [0, BY, -0.55], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0145, 0.0145, 0.055, 8, { a0: PI / 8 }), { p: [0, BY, -0.637], r: ZR, c: AC_D, ch: 's' });
    b.sym(sd => {
      for (const z of [-0.625, -0.64, -0.655]) b.add(K.box(0.004, 0.011, 0.007), { p: [sd * 0.0135, BY, z], c: NO_D, jit: 0 });
    });
    b.add(K.box(0.03, 0.016, 0.07), { p: [0, 0.125, -0.03], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.005, 0.032, 0.05), { p: [sd * 0.0165, SY - 0.002, -0.035], c: NO, ch: 's' }));
    b.add(K.box(0.038, 0.006, 0.056), { p: [0, SY + 0.017, -0.035], c: NO, ch: 's' });
    for (const z of [-0.011, -0.059]) b.add(K.box(0.028, 0.026, 0.001), { p: [0, SY, z], c: VERRE, ch: 'x', jit: 0 });
    b.add(K.torus(0.0042, 0.0005, 3, 12), { p: [0, SY, -0.058], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.oct(0.0011), { p: [0, SY, -0.058], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.cyl(0.015, 0.015, 0.1, 8), { p: [0, 0.08, 0.1], r: ZR, c: NO_D, ch: 's' });
    b.add(
      K.prism(
        [
          [0.058, 0.09],
          [0.1, 0.09],
          [0.097, 0.232],
          [0.004, 0.232],
          [0.04, 0.15]
        ],
        0.032,
        { y0: -0.016 }
      ),
      { r: [0, 0, PI / 2], c: NO }
    );
    b.add(K.box(0.034, 0.096, 0.012), { p: [0, 0.05, 0.238], c: NO_D });
    b.add(K.box(0.028, 0.1, 0.062), { p: [0, -0.032, -0.108], r: [0.06, 0, 0], c: NO_D, c2: NO });
    b.add(K.box(0.031, 0.01, 0.066), { p: [0, -0.083, -0.111], r: [0.06, 0, 0], c: NO_D });
    pontet(b, -0.034, -0.074, 0.036, 0.006, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.024, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainSous(b, H, -0.29, BY - 0.024, 0.024, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.17],
      tip: [0, BY, -0.668]
    };
  };

  MODELS['vm.pompe'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(95),
      pb = K.make(96),
      TH = -0.36,
      BY = 0.094,
      MY = 0.063,
      SY = 0.13,
      ROUGE_C = 0x9c2a20,
      LAITON = 0xc49a48;
    b.add(K.box(0.034, 0.07, 0.205), { p: [0, 0.077, -0.058], c: NO, c2: NO_L, ch: 's' });
    b.add(K.cyl(0.017, 0.017, 0.205, 8, { arc: PI, a0: -PI / 2 }), { p: [0, 0.112, -0.058], r: ZR, s: [1, 1, 0.45], c: NO_L, ch: 's' });
    b.add(K.box(0.002, 0.022, 0.056), { p: [0.0172, 0.09, -0.07], c: NO_D, jit: 0 });
    b.add(K.box(0.0016, 0.016, 0.048), { p: [0.0176, 0.09, -0.07], c: AC_L, ch: 's', jit: 0 });
    b.add(K.box(0.024, 0.003, 0.07), { p: [0, 0.0415, -0.115], c: NO_D, jit: 0 });
    b.add(K.cyl(0.0045, 0.0045, 0.038, 6), { p: [0, 0.108, 0.02], r: [0, 0, PI / 2], c: AC_D, ch: 's' });
    b.add(K.box(0.002, 0.006, 0.01), { p: [0.0172, 0.06, -0.135], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0105, 0.0105, 0.5, 10), { p: [0, BY, -0.41], r: ZR, c: AC_D, ch: 's' });
    b.add(K.cyl(0.0122, 0.0122, 0.014, 10), { p: [0, BY, -0.654], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0078, 0.0078, 0.002, 8), { p: [0, BY, -0.6615], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0115, 0.0115, 0.445, 8), { p: [0, MY, -0.38], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0132, 0.0118, 0.026, 8), { p: [0, MY, -0.612], r: ZR, c: NO, ch: 's' });
    b.add(K.cyl(0.0062, 0.0062, 0.006, 6), { p: [0, MY, -0.627], r: ZR, c: AC_L, ch: 's' });
    b.add(K.box(0.03, 0.05, 0.016), { p: [0, (BY + MY) / 2, -0.575], c: NO, ch: 's' });
    b.add(K.cyl(0.0035, 0.0035, 0.034, 6), { p: [0, (BY + MY) / 2, -0.575], r: [0, 0, PI / 2], c: AC_L, ch: 's' });
    b.add(K.box(0.028, 0.012, 0.022), { p: [0, 0.118, 0.018], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.0045, 0.026, 0.018), { p: [sd * 0.0118, SY - 0.003, 0.018], c: NO_D, ch: 's' }));
    b.add(K.torus(0.0072, 0.0019, 4, 12), { p: [0, SY, 0.018], c: NO_D, ch: 's', jit: 0 });
    b.add(K.box(0.004, 0.006, 0.006), { p: [0, SY - 0.0098, 0.018], c: NO_D, jit: 0 });
    b.add(K.cyl(0.0124, 0.0124, 0.018, 8), { p: [0, BY, -0.618], r: ZR, c: NO_D, ch: 's' });
    b.add(K.box(0.0048, 0.024, 0.008), { p: [0, SY - 0.012, -0.618], c: NO_D });
    b.add(K.box(0.0044, 0.0044, 0.002), { p: [0, SY - 0.0026, -0.6136], c: 0xff7a22, ch: 'g', jit: 0 });
    b.sym(sd => b.add(K.box(0.003, 0.018, 0.014), { p: [sd * 0.0085, BY + 0.02, -0.618], c: NO_D, jit: 0 }));
    b.add(K.box(0.004, 0.034, 0.098), { p: [-0.0192, 0.088, -0.062], c: NO_D, jit: 0 });
    for (let i = 0; i < 4; i++) {
      const z = -0.026 - i * 0.024;
      b.add(K.cyl(0.0098, 0.0098, 0.05, 8), { p: [-0.031, 0.083, z], c: ROUGE_C, c2: K.mix(ROUGE_C, 0xffffff, 0.18) });
      b.add(K.cyl(0.0104, 0.0104, 0.011, 8), { p: [-0.031, 0.1135, z], c: LAITON, ch: 's' });
      b.add(K.box(0.0024, 0.04, 0.004), { p: [-0.0222, 0.086, z - 0.012], c: NO, jit: 0 });
    }
    b.add(
      K.prism(
        [
          [0.044, 0.044],
          [0.115, 0.044],
          [0.108, 0.272],
          [-0.012, 0.282],
          [-0.008, 0.25],
          [0.038, 0.1]
        ],
        0.034,
        { y0: -0.017 }
      ),
      { r: [0, 0, PI / 2], c: NO }
    );
    b.add(K.box(0.036, 0.124, 0.016), { p: [0, 0.049, 0.285], r: [-0.04, 0, 0], c: NO_D });
    for (const y of [0.0, 0.03, 0.06, 0.09])
      b.add(K.box(0.0372, 0.004, 0.017), { p: [0, y, 0.2855], r: [-0.04, 0, 0], c: 0x101113, jit: 0 });
    b.add(K.torus(0.007, 0.0018, 3, 8), { p: [0, -0.014, 0.25], r: [0, PI / 2, 0], c: AC_L, ch: 's', jit: 0 });
    pontet(b, -0.034, -0.074, 0.042, 0.006, NO);
    b.add(K.box(0.005, 0.018, 0.005), { p: [0, 0.032, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.048, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.031, -0.01],
        [0.024, 0.03, -0.032],
        [0.013, 0.027, -0.047],
        [0.003, 0.024, -0.05],
        [-0.002, 0.023, -0.048]
      ],
      [
        [0.004, 0.034, 0.045],
        [-0.013, 0.046, 0.024],
        [-0.021, 0.049, 0],
        [-0.02, 0.049, -0.022],
        [-0.018, 0.048, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    pb.add(K.cyl(0.0232, 0.0232, 0.17, 10), { p: [0, MY + 0.002, -0.335], r: ZR, s: [1, 1, 1.05], c: NO, c2: NO_L });
    for (let i = 0; i < 13; i++) {
      const z = -0.262 - i * 0.0122;
      if (z < -0.29 && z > -0.38) continue;
      pb.add(K.cyl(0.0242, 0.0242, 0.0045, 10, { open: true }), { p: [0, MY + 0.002, z], r: ZR, s: [1, 1, 1.05], c: NO_D, jit: 0 });
    }
    for (const z of [-0.25, -0.42])
      pb.add(K.cyl(0.0248, 0.0225, 0.01, 10), { p: [0, MY + 0.002, z], r: z < -0.3 ? ZR : [PI / 2, 0, 0], s: [1, 1, 1.05], c: NO_D });
    pb.sym(sd => pb.add(K.box(0.003, 0.007, 0.13), { p: [sd * 0.0118, MY + 0.016, -0.2], c: AC_L, ch: 's', jit: 0 }));
    mainSous(pb, H, -0.335, MY - 0.022, 0.0232, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [
        { name: 'body', b },
        { name: 'pompe', b: pb, parent: 'body', pivot: [0, 0, 0] }
      ],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.17],
      tip: [0, BY, -0.668],
      pump: 0.085
    };
  };

  MODELS['vm.lance'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(97),
      vb = K.make(98),
      TH = -0.36,
      BY = 0.086,
      SY = 0.128,
      VY = BY - 0.025,
      RJ = 0x8e2b20,
      RJ_L = 0xc04a32,
      LAITON = 0xc49a48,
      CAO = 0x1c1e21,
      JAUNE = 0xd9a21e;
    const TX = -0.052,
      TY = 0.05; // axe du réservoir rouge (flanc gauche)
    b.add(K.box(0.036, 0.064, 0.21), { p: [0, 0.072, -0.055], c: NO, c2: NO_L, ch: 's' });
    b.add(K.box(0.03, 0.01, 0.17), { p: [0, 0.109, -0.06], c: NO_D, ch: 's' });
    b.add(K.box(0.003, 0.009, 0.014), { p: [-0.0185, 0.086, -0.03], c: 0xff5a24, ch: 'g', jit: 0 });
    b.add(K.box(0.002, 0.014, 0.04), { p: [0.0182, 0.08, -0.09], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.016, 0.019, 0.022, 8), { p: [0, 0.074, 0.061], r: [PI / 2, 0, 0], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0115, 0.0115, 0.47, 8), { p: [0, BY, -0.385], r: ZR, c: AC, c2: AC_L, ch: 's' });
    b.add(K.cyl(0.0155, 0.0155, 0.014, 8), { p: [0, BY, -0.2], r: ZR, c: LAITON, ch: 's' });
    b.add(K.cyl(0.021, 0.021, 0.2, 10), { p: [0, BY, -0.5], r: ZR, c: NO_D, c2: NO, ch: 's' });
    for (const z of [-0.445, -0.495, -0.545])
      b.sym(sd => b.add(K.box(0.002, 0.009, 0.03), { p: [sd * 0.0202, BY, z], c: 0x0c0d0f, jit: 0 }));
    for (const z of [-0.445, -0.495, -0.545]) b.add(K.box(0.008, 0.002, 0.03), { p: [0, BY + 0.0202, z], c: 0x0c0d0f, jit: 0 });
    b.add(
      K.lathe(
        [
          [0.0125, 0],
          [0.0138, 0.008],
          [0.0138, 0.028],
          [0.0172, 0.044],
          [0.0198, 0.06],
          [0.0206, 0.07],
          [0.0158, 0.07],
          [0.0138, 0.058]
        ],
        8
      ),
      { p: [0, BY, -0.6], r: ZR, c: AC_L, c2: 0x5d5a78, ch: 's' }
    );
    b.add(K.cyl(0.0136, 0.0136, 0.002, 8), { p: [0, BY, -0.66], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.add(K.box(0.012, 0.013, 0.05), { p: [0, VY - 0.002, -0.62], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0036, 0.0036, 0.032, 6), { p: [0, VY, -0.659], r: ZR, c: AC_L, ch: 's' });
    b.add(K.box(0.022, 0.006, 0.012), { p: [0, 0.117, 0.02], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.0045, 0.016, 0.008), { p: [sd * 0.0058, SY - 0.008, 0.02], c: NO_D, ch: 's' }));
    b.add(K.box(0.0042, SY - BY - 0.021, 0.006), { p: [0, (SY + BY + 0.021) / 2, -0.565], c: NO_D });
    b.add(K.box(0.0034, 0.0034, 0.002), { p: [0, SY - 0.0022, -0.5616], c: 0xff7a22, ch: 'g', jit: 0 });
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.0175, 0.005],
          [0.027, 0.024],
          [0.027, 0.156],
          [0.0175, 0.175],
          [0, 0.18]
        ],
        8
      ),
      { p: [TX, TY, -0.07], r: ZR, c: RJ, c2: RJ_L, ch: 's' }
    );
    for (const z of [-0.1, -0.215]) {
      b.add(K.cyl(0.0282, 0.0282, 0.01, 8, { open: true }), { p: [TX, TY, z], r: ZR, c: NO_D, jit: 0 });
      b.add(K.box(0.022, 0.01, 0.01), { p: [-0.026, TY + 0.004, z], c: NO_D, jit: 0 });
    }
    b.add(K.cyl(0.028, 0.028, 0.02, 8, { open: true }), { p: [TX, TY, -0.158], r: ZR, c: JAUNE, jit: 0 });
    b.add(K.cyl(0.0085, 0.0085, 0.01, 6), { p: [TX, TY, -0.254], r: ZR, c: LAITON, ch: 's' });
    b.add(
      K.tube(
        K.curve(
          [
            [TX + 0.01, TY + 0.012, -0.244],
            [TX + 0.012, TY + 0.03, -0.262],
            [-0.026, BY + 0.004, -0.236],
            [-0.014, BY + 0.006, -0.205]
          ],
          5
        ),
        0.0052,
        5
      ),
      { c: CAO, jit: 0.04 }
    );
    b.add(K.box(0.016, 0.016, 0.016), { p: [TX, TY, -0.064], c: LAITON, ch: 's' });
    b.add(K.cyl(0.0128, 0.0128, 0.006, 8), { p: [TX, TY + 0.013, -0.064], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0108, 0.0108, 0.002, 8), { p: [TX, TY + 0.0165, -0.064], c: 0xe9e5d8, ch: 'g', jit: 0 });
    b.add(K.box(0.0016, 0.0012, 0.009), { p: [TX + 0.0015, TY + 0.0178, -0.0655], r: [0, 0.7, 0], c: 0xd8261c, ch: 'g', jit: 0 });
    b.add(
      K.tube(
        [
          [TX + 0.008, TY + 0.002, -0.056],
          [-0.034, TY + 0.012, -0.04],
          [-0.02, 0.078, -0.038]
        ],
        0.0038,
        5
      ),
      { c: CAO, jit: 0.04 }
    );
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.011, 0.003],
          [0.0165, 0.014],
          [0.0165, 0.11],
          [0.012, 0.12],
          [0.006, 0.124]
        ],
        6
      ),
      { p: [0, 0.02, -0.215], r: [PI / 2, 0, 0], c: AC_L, c2: 0xb9c1c7, ch: 's' }
    );
    b.add(K.cyl(0.006, 0.006, 0.014, 6), { p: [0, 0.02, -0.086], r: [PI / 2, 0, 0], c: LAITON, ch: 's' });
    b.add(K.box(0.024, 0.008, 0.012), { p: [0, 0.04, -0.15], c: NO_D, jit: 0 });
    b.add(
      K.tube(
        K.curve(
          [
            [0, 0.074, 0.07],
            [0, 0.07, 0.1],
            [0.012, 0.02, 0.13],
            [0.03, -0.08, 0.15],
            [0.05, -0.2, 0.17],
            [0.07, -0.32, 0.2]
          ],
          6
        ),
        0.0112,
        5
      ),
      { c: CAO, c2: 0x2a2d31, jit: 0.04, nophoto: 1 }
    );
    pontet(b, -0.034, -0.074, 0.04, 0.006, NO);
    b.add(K.box(0.005, 0.018, 0.005), { p: [0, 0.03, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    b.add(K.box(0.024, 0.012, 0.032), { p: [0, BY - 0.017, -0.35], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0128, 0.0142, 0.072, 8), { p: [0, 0.026, -0.35], c: NO, c2: NO_L });
    b.add(K.cyl(0.015, 0.015, 0.008, 8), { p: [0, -0.012, -0.35], c: NO_D });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainG(b, H, [0, 0.02, -0.35], 0.0138, [-0.018, 0.014, -0.275], [-0.35, -0.7, 0.62], [-0.6, 0.6, 0.5], 0.45);
    vb.add(K.ico(0.0034, 0), { p: [0, VY, -0.677], c: 0x9fd4ff, ch: 'g', jit: 0 });
    vb.add(K.cone(0.0048, 0.017, 6), { p: [0, VY + 0.003, -0.684], r: [-PI / 2 + 0.45, 0, 0], c: 0xffb347, ch: 'g', jit: 0 });
    vb.add(K.ico(0.011, 0), { p: [0, VY + 0.002, -0.682], s: [1, 1, 1.4], c: 0xff7a22, ch: 'x', jit: 0, nophoto: 1 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'veil', b: vb, parent: 'body', pivot: [0, VY, -0.676] }
      ],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.2],
      tip: [0, BY, -0.672],
      veil: [0, VY, -0.676],
      photo: -1
    };
  };

  MODELS['vm.pelle'] = ctx => {
    const b = K.make(51),
      FER = PAL.ironL;
    const D = [
        [0, -0.012],
        [0.03, -0.012],
        [0.085, 0],
        [0.1, 0.065],
        [0.094, 0.14],
        [0.078, 0.176],
        [0.064, 0.2],
        [0.03, 0.223],
        [0, 0.23]
      ], // demi-lame droite (z, y), tranchant ébréché
      G = [
        [0, -0.012],
        [0.03, -0.012],
        [0.085, 0],
        [0.1, 0.065],
        [0.096, 0.135],
        [0.074, 0.19],
        [0.036, 0.222],
        [0, 0.23]
      ]; // demi-lame gauche
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0155, 0.0172, 0.215, 7), { p: [0, 0.0225, 0], c: PAL.wood, c2: PAL.woodL });
      for (const y of [0.062, 0.072, 0.082]) b.add(K.cyl(0.0178, 0.0178, 0.007, 7), { p: [0, y, 0], c: PAL.rope, jit: 0.08 });
      b.add(K.cyl(0.0192, 0.0192, 0.014, 7), { p: [0, 0.1, 0], c: PAL.cloth });
      b.add(K.box(0.004, 0.055, 0.016, 1, 0.6), { p: [-0.019, 0.075, 0.012], r: [0.25, 0, 0.12], c: PAL.cloth, c2: PAL.clothD });
      b.add(K.box(0.004, 0.04, 0.014, 1, 0.5), { p: [-0.02, 0.082, -0.008], r: [-0.3, 0, 0.1], c: PAL.clothD });
      b.add(K.cyl(0.015, 0.015, 0.118, 7), { p: [0, -0.094, 0], r: [PI / 2, 0, 0], c: PAL.woodD, c2: PAL.wood });
      for (const sd of [-1, 1])
        b.add(K.cyl(0.0168, 0.0168, 0.012, 7), { p: [0, -0.094, sd * 0.06], r: [PI / 2, 0, 0], c: PAL.bronze, ch: 's' });
      b.add(K.cyl(0.0195, 0.0205, 0.018, 7), { p: [0, -0.078, 0], c: PAL.bronzeL, ch: 's' });
      b.add(K.cyl(0.0215, 0.0185, 0.092, 7), { p: [0, 0.166, 0], c: FER, c2: PAL.steel, ch: 's' });
      b.add(K.cyl(0.0208, 0.0208, 0.012, 7), { p: [0, 0.122, 0], c: PAL.bronze, ch: 's' });
      for (const y of [0.15, 0.185]) b.add(K.oct(0.005), { p: [-0.0205, y, 0], c: PAL.gold, ch: 's', jit: 0 });
      b.group({ p: [0, 0.206, 0], r: [0, 0, 0.14], s: [1, 1, 0.92] }, b => {
        [
          [D, 1],
          [G, -1]
        ].forEach(q =>
          b.group({ r: [0, -q[1] * 0.2, 0] }, b => {
            b.add(
              K.prism(
                q[0].map(v => [v[1], v[0]]),
                0.004,
                { y0: -0.002 }
              ),
              { r: [0, 0, PI / 2], s: [1, 1, q[1]], c: PAL.steel, ch: 's', jit: 0.08 }
            );
            b.add(
              K.prism(
                q[0].map(v => [0.008 + v[1] * 0.92, v[0] * 0.9]),
                0.008,
                { y0: -0.004 }
              ),
              { r: [0, 0, PI / 2], s: [1, 1, q[1]], c: K.mix(FER, PAL.steel, 0.35), jit: 0.1 }
            );
            b.add(K.box(0.012, 0.006, 0.05), { p: [-0.003, -0.011, q[1] * 0.056], c: PAL.iron, ch: 's' });
          })
        ); // rebords d'appui
        b.add(K.box(0.008, 0.15, 0.016, 1, 0.25), { p: [-0.004, 0.068, 0], c: PAL.steel, ch: 's' }); // nervure centrale
        for (const q of [
          [0.15, 0.04, 0.018],
          [0.185, -0.03, 0.014],
          [0.12, -0.06, 0.012],
          [0.2, 0.02, 0.01]
        ])
          b.add(K.oct(q[2]), { p: [-0.0045 - Math.abs(q[1]) * 0.2, q[0], q[1]], s: [0.12, 1.3, 1], c: PAL.dirt, jit: 0.15 }); // terre collée
      });
      poing(b, 0.0165);
      bras(b, [0.018, -0.004, 0.08], [0.19, -0.67, 0.72], [-1, 0.2, 0.3], 0.2);
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 }, hold: { p: [0.825, -0.315, -0.65], r: [-0.3, -0.1, -0.14] } };
  };
  MODELS['vm.marteau'] = ctx => {
    const H = teinte(ctx),
      b = K.make(61),
      HY = 0.252,
      AC = 0x4b535b,
      ACL = 0x7d878f,
      FR = 0xb9c1c7,
      FB = 0xd99a1e,
      FBL = 0xe8b443,
      CA = 0x1d2023;
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0145, 0.0165, 0.3, 8), { p: [0, 0.075, 0], c: FB, c2: FBL, jit: 0.03 });
      b.add(K.cyl(0.0185, 0.0195, 0.15, 8), { p: [0, 0.004, 0], c: CA, c2: 0x2b2f33, jit: 0.04 });
      for (const y of [-0.03, 0.0, 0.03]) b.add(K.cyl(0.0198, 0.0198, 0.006, 8), { p: [0, y, 0], c: 0x121416, jit: 0 });
      b.add(K.cyl(0.0175, 0.021, 0.016, 8), { p: [0, -0.078, 0], c: 0x121416 });
      b.add(K.cyl(0.0168, 0.0168, 0.02, 8), { p: [0, 0.09, 0], c: CA, jit: 0 });
      b.add(K.box(0.034, 0.044, 0.06), { p: [0, HY, 0], c: AC, c2: ACL, ch: 's', jit: 0.03 });
      b.add(K.cyl(0.0175, 0.0195, 0.05, 8), { p: [0, HY, 0.052], r: [PI / 2, 0, 0], c: AC, c2: ACL, ch: 's' });
      b.add(K.cyl(0.0205, 0.0205, 0.012, 8), { p: [0, HY, 0.082], r: [PI / 2, 0, 0], c: FR, ch: 's', jit: 0 });
      for (const sd of [-1, 1])
        b.add(
          K.tube(
            [
              [sd * 0.008, HY + 0.012, -0.026],
              [sd * 0.009, HY + 0.006, -0.058],
              [sd * 0.01, HY - 0.012, -0.088],
              [sd * 0.011, HY - 0.038, -0.106]
            ],
            [0.011, 0.009, 0.006, 0.0025],
            5
          ),
          { c: AC, c2: ACL, ch: 's', jit: 0.02 }
        );
      b.add(K.cyl(0.0185, 0.0175, 0.03, 8), { p: [0, HY - 0.034, 0], c: AC, ch: 's' });
      b.add(K.box(0.01, 0.006, 0.018), { p: [0, HY + 0.024, 0], c: 0x2e3338, ch: 's', jit: 0 });
      poing(b, 0.0178, H.glove, H.gloveD);
      bras(b, [0.018, -0.004, 0.08], [0.19, -0.67, 0.72], [-1, 0.2, 0.3], 0.2, H);
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 }, hold: { p: [0.7, -0.29, -0.56], r: [-0.12, -0.1, -0.12] } };
  };
  MODELS['hero.avatar'] = ctx => {
    { const N = { feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' }[ctx.hero || ctx.el], M = N && MODELS['hero.' + N]; if (M) return M(ctx); }
    const P = ctx.P || K.EL.feu,
      b = K.make(71),
      aL = K.make(72),
      aR = K.make(73),
      TUN = P.main;
    b.sym(sd => {
      b.add(K.box(0.13, 0.1, 0.27, 0.85, 0.75), { p: [sd * 0.11, 0.05, -0.035], c: CUIR_D });
      b.add(K.cyl(0.068, 0.075, 0.32, 6), { p: [sd * 0.11, 0.24, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.084, 0.078, 0.05, 6), { p: [sd * 0.11, 0.41, 0], c: GANT_D });
      b.add(K.cyl(0.078, 0.07, 0.34, 6), { p: [sd * 0.11, 0.6, 0], c: PAL.dirtD });
    });
    b.add(K.cyl(0.2, 0.275, 0.36, 8), { p: [0, 0.87, 0], s: [1, 1, 0.82], c: P.dark, c2: TUN });
    b.add(K.cyl(0.28, 0.285, 0.035, 8), { p: [0, 0.7, 0], s: [1, 1, 0.82], c: P.light });
    b.add(K.ico(0.25, 1), { p: [0, 1.25, 0], s: [1, 1, 0.72], c: TUN, c2: K.mix(TUN, P.light, 0.4) });
    b.add(K.cyl(0.208, 0.208, 0.065, 8), { p: [0, 1.04, 0], s: [1, 1, 0.8], c: PAL.woodD });
    b.add(K.box(0.075, 0.075, 0.03), { p: [0, 1.04, -0.172], c: PAL.bronzeL, ch: 's' });
    b.add(K.box(0.09, 0.11, 0.065, 0.9, 0.9), { p: [-0.16, 0.97, -0.1], c: CUIR });
    b.add(K.box(0.055, 0.5, 0.02), { p: [0, 1.27, -0.176], r: [0, 0, 0.6], c: CUIR_D });
    b.add(K.cyl(0.15, 0.275, 0.14, 8), { p: [0, 1.47, 0], s: [1, 1, 0.8], c: P.dark, c2: TUN });
    b.add(K.dome(0.118, 6, 3), { p: [-0.3, 1.44, 0], s: [1, 0.8, 1.1], c: PAL.bronze, c2: PAL.bronzeL, ch: 's' });
    b.add(K.cyl(0.122, 0.127, 0.025, 6), { p: [-0.3, 1.44, 0], s: [1, 1, 1.1], c: PAL.goldD, ch: 's' });
    b.add(K.cone(0.03, 0.07, 4), { p: [-0.3, 1.55, 0], c: PAL.gold, ch: 's' });
    b.add(K.oct(0.035), { p: [0, 1.44, -0.205], s: [1, 1, 0.5], c: PAL.gold, ch: 's' });
    b.add(K.ico(0.15, 1), { p: [0, 1.66, -0.02], s: [0.95, 1.05, 1], c: PAL.skin });
    b.sym(sd => SH.eye(b, { p: [sd * 0.063, 1.675, -0.125], r: 0.055, rot: [0, PI - sd * 0.2, 0] }));
    b.add(K.cone(0.022, 0.05, 4), { p: [0, 1.62, -0.178], r: [-PI / 2, 0, 0], c: K.shade(PAL.skin, 0.86) });
    b.add(K.box(0.06, 0.012, 0.02), { p: [0, 1.575, -0.147], c: K.shade(PAL.skin, 0.55), jit: 0 });
    b.add(K.ico(0.19, 1), { p: [0, 1.69, 0.045], s: [1, 1.02, 1], c: P.dark, c2: TUN });
    b.add(K.cone(0.1, 0.24, 5), { p: [0, 1.62, 0.2], r: [2.1, 0, 0], c: P.dark });
    b.group({ p: [0, 1.47, 0.15], r: [-0.1, 0, 0] }, b => {
      b.add(
        K.prism(
          [
            [-0.21, 0],
            [0.21, 0],
            [0.3, 0.85],
            [-0.3, 0.85]
          ],
          0.03
        ),
        { r: [PI / 2, 0, 0], c: TUN, jit: 0.06 }
      );
      b.add(
        K.prism(
          [
            [-0.3, 0.85],
            [0.3, 0.85],
            [0.31, 0.95],
            [0.2, 1.06],
            [0.1, 0.96],
            [0, 1.08],
            [-0.1, 0.96],
            [-0.2, 1.06],
            [-0.31, 0.95]
          ],
          0.03
        ),
        { r: [PI / 2, 0, 0], c: P.dark, jit: 0.06 }
      );
    });
    b.group({ p: [0, 1.12, 0.27], r: [0, 0, 0.38] }, b => {
      b.add(K.cyl(0.018, 0.022, 1.5, 5), { c: PAL.woodD, c2: PAL.wood });
      b.add(K.cyl(0.032, 0.026, 0.05, 6), { p: [0, 0.74, 0], c: PAL.bronze, ch: 's' });
      SH.motif(b, ctx.el, { p: [0, 0.765, 0], r: [0, 0, -0.38], s: 0.36 });
    });
    const bras2 = (a, sd) => {
      a.add(K.cyl(0.06, 0.072, 0.27, 6), { p: [sd * 0.3, 1.3, 0], c: P.dark, c2: TUN });
      a.add(K.cyl(0.05, 0.057, 0.25, 6), { p: [sd * 0.3, 1.06, 0], c: CUIR });
      a.add(K.cyl(0.059, 0.059, 0.045, 6), { p: [sd * 0.3, 0.96, 0], c: PAL.bronze, ch: 's' });
      a.add(K.ico(0.062, 0), { p: [sd * 0.3, 0.88, -0.01], s: [0.8, 1, 1], c: GANT });
    };
    bras2(aL, -1);
    bras2(aR, 1);
    aR.group({ p: [0.3, 0.9, -0.04], r: [-0.3, 0, 0] }, b => {
      b.add(K.box(0.03, 0.085, 0.036), { p: [0, -0.03, 0.012], r: [-0.35, 0, 0], c: PAL.woodD });
      b.add(K.box(0.04, 0.046, 0.075), { p: [0, 0.025, -0.03], c: PAL.ironL, ch: 's' });
      b.add(K.cyl(0.016, 0.019, 0.2, 6), { p: [0, 0.03, -0.165], r: [-PI / 2, 0, 0], c: PAL.bronze, c2: PAL.bronzeL, ch: 's' });
      b.add(K.cyl(0.025, 0.022, 0.022, 6), { p: [0, 0.03, -0.262], r: [-PI / 2, 0, 0], c: PAL.gold, ch: 's' });
      b.add(K.oct(0.03), { p: [0, 0.052, -0.04], s: [0.8, 0.8, 1.2], c: P.main, c2: P.glow, ch: 'g', jit: 0.12 });
    });
    return {
      parts: [
        { name: 'body', b },
        { name: 'armL', b: aL, parent: 'body', pivot: [-0.3, 1.42, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }] },
        { name: 'armR', b: aR, parent: 'body', pivot: [0.3, 1.42, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }] }
      ],
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15
    };
  };
  MODELS['vm.masse'] = ctx => {
    const H = teinte(ctx),
      b = K.make(84),
      AC = 0x4b535b,
      ACL = 0x7d878f,
      FR = 0xb9c1c7,
      HY = 0.33;
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0165, 0.0195, 0.86, 8), { p: [0, -0.08, 0], c: PAL.woodD, c2: PAL.woodL });
      b.add(K.cyl(0.0215, 0.0215, 0.17, 8), { p: [0, -0.41, 0], c: 0x24272b, jit: 0.06 });
      for (const y of [-0.36, -0.41, -0.46]) b.add(K.cyl(0.0222, 0.0222, 0.006, 8), { p: [0, y, 0], c: 0x16181b, jit: 0 });
      b.add(K.cyl(0.025, 0.021, 0.025, 8), { p: [0, -0.505, 0], c: 0x16181b });
      b.add(K.box(0.004, 0.06, 0.012), { p: [0.0175, 0.1, 0], c: K.shade(PAL.wood, 0.6), jit: 0 });
      b.add(K.box(0.004, 0.04, 0.01), { p: [-0.017, 0.2, 0.004], c: K.shade(PAL.wood, 0.6), jit: 0 }); // rayures du manche
      b.group({ p: [0, HY, 0], r: [0, -0.585, 0] }, b => {
        b.add(K.cyl(0.05, 0.05, 0.19, 8, { a0: PI / 8 }), { r: [PI / 2, 0, 0], c: AC, c2: ACL, ch: 's' });
        for (const s of [-1, 1]) {
          b.add(K.cyl(0.045, 0.0515, 0.028, 8, { a0: PI / 8 }), { p: [0, 0, s * 0.109], r: [(s * PI) / 2, 0, 0], c: AC, ch: 's' });
          b.add(K.cyl(0.044, 0.044, 0.006, 8, { a0: PI / 8 }), { p: [0, 0, s * 0.124], r: [PI / 2, 0, 0], c: FR, ch: 's', jit: 0 });
        }
        b.add(K.cyl(0.0525, 0.0525, 0.012, 8, { a0: PI / 8 }), { p: [0, 0, 0.06], r: [PI / 2, 0, 0], c: 0x2e3338, ch: 's' });
        b.add(K.cyl(0.0525, 0.0525, 0.012, 8, { a0: PI / 8 }), { p: [0, 0, -0.06], r: [PI / 2, 0, 0], c: 0x2e3338, ch: 's' });
        b.add(K.box(0.026, 0.012, 0.04), { p: [0, 0.05, 0], c: 0x22262a, ch: 's' });
        for (const q of [
          [0.03, 0.02, 0.126],
          [-0.02, -0.015, 0.126],
          [0.01, -0.03, -0.126]
        ])
          b.add(K.oct(0.008), { p: q, s: [1, 1, 0.3], c: 0xe8e2d4, jit: 0.1 });
      });
      b.add(K.cyl(0.0225, 0.019, 0.03, 8), { p: [0, HY - 0.06, 0], c: 0x2e3338, ch: 's' }); // collerette sous la tête
      poing(b, 0.0185, H.glove, H.gloveD);
      bras(b, [0.018, -0.004, 0.08], [-0.47, -0.82, -0.33], [-1, 0.2, 0.3], 0.46, H); // avant-bras long : il sort de l'écran pendant le coup
      b.group({ p: [0, -0.42, 0], s: [-1, 1, 1] }, b => poing(b, 0.0215, H.glove, H.gloveD)); // main gauche (miroir), en bas du manche
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 } };
  };
  MODELS['vm.leurre'] = () => {
    const b = K.make(82);
    b.add(K.box(0.12, 0.09, 0.09), { c: 0xd8c23a, c2: 0xe8d45a });
    b.add(K.cyl(0.03, 0.03, 0.01, 8), { p: [0, 0, -0.047], r: [PI / 2, 0, 0], c: 0x2e3236 });
    b.add(K.cyl(0.003, 0.003, 0.14, 4), { p: [0.04, 0.11, 0], c: 0x2e3236 });
    b.add(K.ico(0.014, 0), { p: [-0.03, 0.055, 0], c: 0xff3030, ch: 'g' });
    poing(b, 0.03);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
  MODELS['vm.radio'] = () => {
    const b = K.make(83);
    b.add(K.box(0.06, 0.15, 0.035), { p: [0, 0.04, 0], c: 0x2e3236, c2: 0x3e4246, ch: 's' });
    b.add(K.cyl(0.006, 0.004, 0.12, 5), { p: [0.02, 0.17, 0], c: 0x1e2124 });
    b.add(K.box(0.04, 0.03, 0.004), { p: [0, 0.09, -0.019], c: 0x7adf8a, ch: 'g', jit: 0 });
    for (let k = 0; k < 3; k++) b.add(K.box(0.04, 0.004, 0.004), { p: [0, 0.03 - k * 0.012, -0.019], c: 0x1e2124, jit: 0 });
    poing(b, 0.028);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
  MODELS['vm.grappin'] = () => {
    const b = K.make(91);
    b.add(K.box(0.05, 0.06, 0.19), { p: [0, 0.06, -0.07], c: 0x3a3f45, c2: 0x4a5058, ch: 's' });
    b.add(K.box(0.034, 0.1, 0.045), { p: [0, 0, 0], r: [0.25, 0, 0], c: 0x2a2d31 });
    b.add(K.cyl(0.024, 0.024, 0.15, 8), { p: [0, 0.08, -0.22], r: [PI / 2, 0, 0], c: 0x6b7178, ch: 's' });
    b.add(K.cyl(0.028, 0.028, 0.035, 10), { p: [0, 0.075, -0.06], r: [0, 0, PI / 2], c: 0xffb020, ch: 'g', jit: 0 });
    b.add(K.cyl(0.007, 0.007, 0.05, 6), { p: [0, 0.08, -0.31], r: [PI / 2, 0, 0], c: 0xb8bec4 });
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.5;
      b.add(K.box(0.008, 0.008, 0.045), {
        p: [Math.cos(a) * 0.022, 0.08 + Math.sin(a) * 0.022, -0.345],
        r: [-Math.sin(a) * 0.7, Math.cos(a) * 0.7, 0],
        c: 0xd0d5da,
        ch: 's'
      });
    }
    poing(b, 0.028);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x6b4030,
    GANT = 0x93603e,
    CUIR_D = 0x46291e,
    PEAU = PAL.skin,
    HY = 1.67;
  let ELK, E, ROUGE, ROUGE_D, BRIQUE, ORANGE, ORANGE_L, FEU, JUPE, DOUBLURE, PANT, CHEVEUX;
  const palBraise = el => {
    const feu = !K.EL[el] || el === 'feu';
    ELK = feu ? 'feu' : el;
    E = K.EL[ELK];
    ROUGE = feu ? 0xc0322a : K.mix(E.main, E.dark, 0.55);
    ROUGE_D = feu ? 0x82201a : K.mix(E.dark, E.deep, 0.45);
    BRIQUE = E.dark;
    ORANGE = E.main;
    ORANGE_L = E.light;
    FEU = E.glow;
    JUPE = K.mix(ORANGE, ROUGE, 0.45);
    DOUBLURE = K.mix(ORANGE, BRIQUE, 0.35);
    PANT = feu ? 0x5a2a22 : K.mix(0x3a3530, E.deep, 0.5);
    CHEVEUX = feu ? 0xe0521f : K.mix(E.main, E.light, 0.25);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const langue = (b, p, r, l, o) =>
    b.add(K.cone(r, l, 4), {
      p,
      r: o.r || (o.bas ? [PI, 0, 0] : [0, 0, 0]),
      s: [1, 1, o.ep || 0.4],
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: 0
    });
  MODELS['hero.braise'] = ctx => {
    palBraise(ctx && ctx.el);
    const arme = !!ctx.arme,
      b = K.make(2601),
      aL = K.make(2602),
      aR = K.make(2603),
      fL = K.make(2604),
      fR = K.make(2605);
    b.sym(sd => {
      const x = sd * 0.11;
      b.add(K.box(0.135, 0.1, 0.28, 0.85, 0.7), { p: [x, 0.05, -0.04], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.07, 0.078, 0.3, 6), { p: [x, 0.24, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.09, 0.08, 0.06, 6), { p: [x, 0.41, 0], c: BRIQUE, c2: ORANGE });
      langue(b, [x + sd * 0.045, 0.47, -0.045], 0.035, 0.1, { r: [-0.35, 0, -sd * 0.35], c: ORANGE, c2: FEU });
      langue(b, [x - sd * 0.01, 0.47, -0.075], 0.03, 0.08, { r: [-0.45, 0, sd * 0.1], c: ORANGE, c2: FEU });
      b.add(K.cyl(0.08, 0.072, 0.34, 6), { p: [x, 0.6, 0], c: PANT });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.205, 0.27, 0.34, 8), { p: [0, 0.86, 0], s: [1, 1, 0.8], c: JUPE, c2: ROUGE });
    b.add(K.cyl(0.272, 0.278, 0.03, 8), { p: [0, 0.7, 0], s: [1, 1, 0.8], c: OR, ch: 's' });
    b.add(K.cyl(0.212, 0.214, 0.075, 8), { p: [0, 1.03, 0], s: [1, 1, 0.8], c: CUIR });
    b.add(K.cyl(0.052, 0.052, 0.026, 8), { p: [0, 1.03, -0.178], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.03), { p: [0, 1.03, -0.195], s: [1, 1.2, 0.6], c: ORANGE, c2: FEU, ch: 'g', jit: 0 });
    b.add(K.torus(0.022, 0.007, 4, 8), { p: [-0.14, 0.975, -0.14], r: [0, 0.5, 0], c: OR, ch: 's' });
    b.add(K.oct(0.036), { p: [-0.14, 0.925, -0.145], s: [0.8, 1.3, 0.6], c: ORANGE, c2: FEU, ch: 'g', jit: 0 });
    b.add(K.box(0.1, 0.13, 0.05), { p: [0.2, 0.94, -0.03], r: [0, 0.45, 0.05], c: CUIR_D, c2: CUIR });
    b.add(K.box(0.104, 0.02, 0.054), { p: [0.2, 0.94, -0.03], r: [0, 0.45, 0.05], c: OR, ch: 's' });
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.13, -0.33],
        [-0.13, -0.33]
      ],
      0.02,
      { p: [0, 0.99, -0.205], r: [-0.08, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.1, -0.01],
        [0.1, -0.01],
        [0.11, -0.31],
        [-0.11, -0.31]
      ],
      0.02,
      { p: [0, 0.99, -0.215], r: [-0.08, 0, 0], c: ROUGE }
    );
    plaque(
      b,
      [
        [0, -0.05],
        [0.038, -0.03],
        [0.046, 0.005],
        [0.03, 0.04],
        [0.018, 0.02],
        [0.008, 0.075],
        [-0.008, 0.03],
        [-0.026, 0.05],
        [-0.04, 0.012],
        [-0.045, -0.015],
        [-0.032, -0.038]
      ],
      0.012,
      { p: [0, 0.88, -0.232], r: [-0.08, 0, 0], c: OR, ch: 's', jit: 0 }
    );
    [-0.075, 0, 0.075].forEach((x, i) =>
      langue(b, [x, 0.6 - (i === 1 ? 0.05 : 0.02), -0.24], 0.045, i === 1 ? 0.16 : 0.1, {
        bas: 1,
        c: ORANGE,
        c2: FEU,
        r: [PI + 0.08, 0, 0]
      })
    );
    b.add(K.cyl(0.265, 0.205, 0.44, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: ROUGE, c2: K.mix(ROUGE, ORANGE, 0.2) });
    plaque(
      b,
      [
        [-0.14, 0],
        [0.14, 0],
        [0, -0.24]
      ],
      0.02,
      { p: [0, 1.43, -0.17], r: [-0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.11, -0.01],
        [0.11, -0.01],
        [0, -0.2]
      ],
      0.02,
      { p: [0, 1.43, -0.18], r: [-0.12, 0, 0], c: ORANGE }
    );
    b.add(K.cyl(0.16, 0.29, 0.15, 8), { p: [0, 1.47, 0], s: [1, 1, 0.8], c: ROUGE_D, c2: ROUGE });
    b.add(K.cyl(0.292, 0.296, 0.026, 8), { p: [0, 1.395, 0], s: [1, 1, 0.8], c: OR, ch: 's' });
    b.sym(sd =>
      b.group({ p: [sd * 0.31, 1.47, 0] }, b => {
        b.add(K.dome(0.13, 6, 3), { s: [1.05, 0.8, 1.15], c: BRIQUE, c2: ORANGE });
        b.add(K.cyl(0.137, 0.142, 0.03, 6), { p: [0, -0.005, 0], s: [1, 1, 1.15], c: OR, ch: 's' });
        [
          [0, 0.85, 0.07],
          [-0.07, 0.66, 0.055],
          [0.07, 0.58, 0.05]
        ].forEach(q =>
          b.add(
            K.tube(
              K.curve(
                [
                  [sd * 0.03, 0.04, q[0]],
                  [sd * 0.09 * q[1], 0.13 * q[1], q[0]],
                  [sd * 0.12 * q[1], 0.23 * q[1], q[0] * 1.1],
                  [sd * 0.1 * q[1], 0.31 * q[1], q[0] * 1.2],
                  [sd * 0.17 * q[1], 0.38 * q[1], q[0] * 1.2]
                ],
                5
              ),
              [q[2], q[2] * 0.95, q[2] * 0.8, q[2] * 0.6, q[2] * 0.35, q[2] * 0.15, 0],
              4
            ),
            { c: K.mix(ORANGE, ROUGE, 0.35), c2: FEU, ch: 'g', jit: 0.05 }
          )
        );
      })
    );
    b.add(K.cyl(0.06, 0.07, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, { p: [sd * 0.057, HY + 0.012, -0.163], r: 0.041, rot: [0, PI - sd * 0.22, 0], iris: 0x3b1a0c });
      b.add(K.box(0.052, 0.014, 0.016), {
        p: [sd * 0.06, HY + 0.072, -0.16],
        r: [0, -sd * 0.2, -sd * 0.12],
        c: 0x8a2a14,
        jit: 0
      });
      b.add(K.sph(0.026, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xf0937a,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.019, 0.042, 4), { p: [0, HY - 0.022, -0.196], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
    b.add(K.torus(0.032, 0.008, 3, 6, PI), { p: [0, HY - 0.06, -0.165], r: [-0.25, 0, PI], c: 0x7a2a1a, jit: 0 });
    const MECHES = [
      [-0.1, 0.55, 0.08],
      [-0.045, 0.2, 0.07],
      [0.08, -0.45, 0.075]
    ];
    for (const q of MECHES) {
      const r = [PI - 0.7, 0, q[1]];
      langue(b, [q[0], HY + 0.118, -0.148], 0.03, q[2], { r, c: ORANGE, c2: CHEVEUX, ep: 0.5 });
    }
    b.add(K.ico(0.2, 1), { p: [0, HY + 0.035, 0.05], s: [1.06, 1.04, 1.1], c: ROUGE_D, c2: ROUGE });
    b.add(K.torus(0.152, 0.016, 4, 12, PI * 1.3), { p: [0, HY + 0.01, -0.13], r: [0, 0, -PI * 0.15], c: OR, ch: 's' });
    b.add(
      K.tube(
        K.curve(
          [
            [0, HY + 0.15, 0.07],
            [0, HY + 0.3, 0.12],
            [0, HY + 0.4, 0.22],
            [0, HY + 0.42, 0.33],
            [0, HY + 0.37, 0.42]
          ],
          6
        ),
        [0.13, 0.105, 0.075, 0.05, 0.03, 0.015, 0],
        6
      ),
      { c: ROUGE_D, c2: ROUGE }
    );
    langue(b, [0, HY + 0.155, -0.175], 0.045, 0.09, { bas: 1, r: [PI + 0.5, 0, 0], c: ROUGE, c2: OR });
    const capeF = (u, v) => {
      const a = (u - 0.5) * 2.4,
        r = 0.26 + 0.12 * v;
      return [Math.sin(a) * r * 1.05, 1.47 - 1.0 * v, 0.03 + Math.cos(a) * r * 0.75 + 0.12 * v * v];
    };
    b.add(nappe(capeF, 8, 4, false), { c: ROUGE, c2: ROUGE_D, jit: 0.05 });
    b.add(nappe(capeF, 8, 4, true), { c: DOUBLURE, c2: BRIQUE, jit: 0.05 });
    const FLAMME = [
      [0, -0.05],
      [0.038, -0.03],
      [0.046, 0.005],
      [0.03, 0.04],
      [0.018, 0.02],
      [0.008, 0.075],
      [-0.008, 0.03],
      [-0.026, 0.05],
      [-0.04, 0.012],
      [-0.045, -0.015],
      [-0.032, -0.038]
    ];
    b.group({ p: [0, 1.08, 0.285], r: [-0.2, PI, 0], s: 2.6 }, b => {
      plaque(b, FLAMME, 0.006, { p: [0, 0, 0], c: OR, ch: 's', jit: 0 });
      plaque(b, FLAMME, 0.006, { p: [0, -0.004, -0.004], r: [0, 0, 0], c: ORANGE, jit: 0 });
    });
    for (let k = 0; k <= 8; k++) {
      const p = capeF(k / 8, 1),
        a = (k / 8 - 0.5) * 2.4,
        l = [0.12, 0.2, 0.13, 0.24, 0.15, 0.24, 0.13, 0.2, 0.12][k];
      b.group({ p: [p[0], p[1] + 0.01, p[2]], r: [0, a, 0] }, b =>
        langue(b, [0, -l / 2, 0], 0.058, l, { bas: 1, r: [PI - 0.15, 0, 0], c: ORANGE, c2: FEU, ep: 0.3 })
      );
    }
    const bras = (a, sd) => {
      const S = [sd * 0.3, 1.45, 0],
        C = arme ? [sd * 0.315, 1.15, 0] : [sd * 0.345, 1.16, 0.01],
        W = arme ? [sd * 0.31, 0.98, -0.01] : [sd * 0.36, 1.02, -0.17],
        H = arme ? [sd * 0.3, 0.9, -0.01] : [sd * 0.365, 0.995, -0.235],
        dx = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dx);
      a.add(K.tube([S, [sd * 0.33, 1.3, 0.005], C], [0.078, 0.072, 0.064], 6), { c: ROUGE, c2: ROUGE_D });
      a.add(K.tube([C, W], [0.064, 0.06], 6), { c: ROUGE });
      a.add(K.cyl(0.062, 0.09, 0.08, 6), {
        p: [W[0], W[1] + 0.02 * Math.cos(th), W[2] + 0.02 * Math.sin(th)],
        r: [th, 0, 0],
        c: ORANGE
      });
      a.add(K.cyl(0.092, 0.094, 0.018, 6), {
        p: [W[0], W[1] - 0.02 * Math.cos(th), W[2] - 0.02 * Math.sin(th)],
        r: [th, 0, 0],
        c: OR,
        ch: 's'
      });
      a.add(K.ico(0.074, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.85, 1, 1] : [0.9, 1.05, 0.75],
        c: GANT,
        c2: K.mix(GANT, ORANGE, 0.25)
      });
      a.add(K.cone(0.024, 0.065, 4), {
        p: [H[0] - sd * 0.06, H[1] + 0.01, H[2] - 0.01],
        r: [th, 0, sd * 0.9],
        c: GANT
      });
      a.add(K.torus(0.06, 0.008, 3, 8), {
        p: [W[0], W[1], W[2]],
        r: [th + PI / 2, 0, 0],
        c: ORANGE_L,
        c2: FEU,
        ch: 'g',
        jit: 0
      });
      a.add(K.oct(0.03), {
        p: arme ? [H[0] + sd * 0.06, H[1] + 0.01, H[2]] : [H[0], H[1] + 0.045, H[2]],
        s: arme ? [0.4, 1, 1] : [1, 0.35, 1],
        c: ORANGE,
        c2: FEU,
        ch: 'g',
        jit: 0
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const flamme = (f, sd) => {
      const x = sd * 0.365;
      SH.motif(f, ELK, { p: [x, 1.05, -0.24], r: [0, sd * 0.6, 0], s: 0.42 });
      [
        [0.04, 0.3, 0.02, 0.018],
        [-0.05, 0.36, -0.01, 0.014],
        [0.015, 0.43, 0.03, 0.011]
      ].forEach(q => f.add(K.oct(q[3]), { p: [x + sd * q[0], 1.05 + q[1], -0.24 + q[2]], c: FEU, ch: 'g', jit: 0 }));
    };
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      flamme(fL, -1);
      flamme(fR, 1);
      parts.push(
        {
          name: 'flamL',
          b: fL,
          parent: 'armL',
          pivot: [-0.365, 1.05, -0.24],
          anim: [{ k: 'scl', axis: 'y', amp: 0.35, sp: 11 }]
        },
        {
          name: 'flamR',
          b: fR,
          parent: 'armR',
          pivot: [0.365, 1.05, -0.24],
          anim: [{ k: 'scl', axis: 'y', amp: 0.35, sp: 13, ph: 2 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.2,
      jambes,
      pas: 0.5,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x6b4030,
    CUIR_D = 0x46291e,
    PEAU = PAL.skin,
    HY = 1.655;
  let ELK, E, PL, PL_D, PL_L, FER, FER_D, TISSU, TISSU_D, MOUST;
  const palRoc = el => {
    ELK = K.EL[el] ? el : 'terre';
    E = K.EL[ELK];
    PL = K.mix(E.main, E.dark, 0.68);
    PL_D = K.mix(E.dark, E.deep, 0.5);
    PL_L = E.main;
    FER = K.mix(0x737b84, E.dark, 0.15);
    FER_D = K.mix(PAL.ironL, E.deep, 0.25);
    TISSU = K.mix(E.dark, E.deep, 0.3);
    TISSU_D = K.mix(E.deep, PAL.black, 0.3);
    MOUST = K.mix(0x8a4a22, E.dark, 0.3);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const ECU = [
    [-0.25, 0.3],
    [0.25, 0.3],
    [0.28, 0.24],
    [0.28, -0.06],
    [0.17, -0.27],
    [0, -0.38],
    [-0.17, -0.27],
    [-0.28, -0.06],
    [-0.28, 0.24]
  ];
  const CHEVRON = [
    [-0.2, 0.02],
    [0, 0.16],
    [0.2, 0.02],
    [0.2, -0.06],
    [0, 0.08],
    [-0.2, -0.06]
  ];
  const bouclier = (b, o) =>
    b.group(o, b => {
      plaque(b, ECU, 0.05, { p: [0, 0, 0.03], c: OR_D, c2: OR, ch: 's' });
      plaque(b, ECU, 0.03, { p: [0, 0.005, -0.02], s: [0.86, 0.86, 1], c: PL_D, c2: PL });
      plaque(b, CHEVRON, 0.015, { p: [0, -0.05, -0.05], c: PL_L });
      b.add(K.cyl(0.085, 0.1, 0.04, 8), { p: [0, 0.07, -0.06], r: [-PI / 2, 0, 0], c: OR, ch: 's' });
      b.add(K.oct(0.06), { p: [0, 0.07, -0.09], s: [1, 1.25, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    });
  MODELS['hero.roc'] = ctx => {
    palRoc(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2701),
      aL = K.make(2702),
      aR = K.make(2703),
      mR = K.make(2704);
    b.sym(sd => {
      const x = sd * 0.15;
      b.add(K.box(0.19, 0.13, 0.34, 0.8, 0.7), { p: [x, 0.065, -0.05], c: PL_D, c2: PL });
      b.add(K.cyl(0.1, 0.115, 0.3, 6), { p: [x, 0.28, 0], c: PL_D, c2: PL });
      b.add(K.cyl(0.12, 0.124, 0.035, 6), { p: [x, 0.145, 0], c: OR, ch: 's' });
      b.add(K.ico(0.095, 0), { p: [x, 0.46, -0.05], s: [1.05, 0.95, 0.9], c: PL_L, c2: PL });
      b.add(K.cyl(0.12, 0.1, 0.32, 6), { p: [x, 0.62, 0], c: FER_D, c2: FER });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.3, 0.355, 0.24, 8), { p: [0, 0.86, 0], s: [1, 1, 0.78], c: PL_D, c2: PL });
    b.add(K.cyl(0.357, 0.362, 0.03, 8), { p: [0, 0.745, 0], s: [1, 1, 0.78], c: OR, ch: 's' });
    b.add(K.cyl(0.305, 0.305, 0.1, 8), { p: [0, 1.0, 0], s: [1, 1, 0.8], c: CUIR });
    b.add(K.box(0.14, 0.12, 0.04), { p: [0, 1.0, -0.25], c: OR, ch: 's' });
    b.add(K.oct(0.035), { p: [0, 1.0, -0.275], s: [1, 1.2, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.13, -0.32],
        [0, -0.4],
        [-0.13, -0.32]
      ],
      0.02,
      { p: [0, 0.95, -0.275], r: [0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.1, -0.01],
        [0.1, -0.01],
        [0.11, -0.3],
        [0, -0.37],
        [-0.11, -0.3]
      ],
      0.02,
      { p: [0, 0.95, -0.285], r: [0.12, 0, 0], c: TISSU, c2: K.mix(TISSU, PL, 0.35) }
    );
    plaque(b, CHEVRON, 0.012, { p: [0, 0.8, -0.322], r: [0.12, 0, 0], s: 0.62, c: OR, ch: 's' });
    b.add(K.cyl(0.36, 0.29, 0.46, 8), { p: [0, 1.27, 0], s: [1, 1, 0.78], c: PL, c2: K.mix(PL, PL_L, 0.3) });
    b.add(K.cyl(0.305, 0.31, 0.045, 8), { p: [0, 1.08, 0], s: [1, 1, 0.8], c: FER });
    const PEC = [
      [-0.2, 0],
      [0.2, 0],
      [0.23, -0.1],
      [0.13, -0.24],
      [0, -0.28],
      [-0.13, -0.24],
      [-0.23, -0.1]
    ];
    plaque(b, PEC, 0.03, { p: [0, 1.47, -0.245], r: [-0.18, 0, 0], c: OR, ch: 's' });
    plaque(b, PEC, 0.03, {
      p: [0, 1.46, -0.255],
      r: [-0.18, 0, 0],
      s: [0.88, 0.88, 1],
      c: PL_L,
      c2: K.mix(PL_L, E.light, 0.4)
    });
    b.add(K.torus(0.045, 0.012, 4, 8), { p: [0, 1.33, -0.31], r: [-0.18, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.045), { p: [0, 1.33, -0.315], s: [1, 1.3, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    b.add(K.cyl(0.19, 0.28, 0.14, 8), { p: [0, 1.52, 0.01], s: [1, 1, 0.85], c: PL_D, c2: PL });
    b.add(K.cyl(0.195, 0.2, 0.025, 8), { p: [0, 1.59, 0.01], s: [1, 1, 0.85], c: OR, ch: 's' });
    b.sym(sd =>
      b.group({ p: [sd * 0.43, 1.5, 0], r: [0, 0, -sd * 0.3] }, b => {
        b.add(K.cyl(0.2, 0.235, 0.09, 7), { p: [sd * 0.02, -0.07, 0], s: [1.1, 1, 1.1], c: PL_D, c2: PL });
        b.add(K.dome(0.23, 7, 3), { s: [1.1, 0.7, 1.1], c: PL, c2: PL_L });
        b.add(K.cyl(0.24, 0.245, 0.035, 7), { p: [0, -0.005, 0], s: [1.1, 1, 1.1], c: OR, ch: 's' });
        [-0.09, 0, 0.09].forEach(z => b.add(K.oct(0.024), { p: [0, 0.155, z], c: OR, ch: 's' }));
      })
    );
    b.add(K.cyl(0.075, 0.085, 0.1, 6), { p: [0, 1.56, -0.01], c: K.shade(PEAU, 0.85) });
    b.group({ p: [0, HY, 0], s: 1.1 }, b => {
      b.add(K.sph(0.16, 9, 7), { p: [0, 0, -0.03], s: [1.02, 1, 0.95], c: PEAU, flat: false, jit: 0 });
      b.sym(sd => {
        SH.eye(b, { p: [sd * 0.058, 0.008, -0.16], r: 0.04, rot: [0, PI - sd * 0.22, 0], iris: 0x2a1a0c });
        b.add(K.box(0.062, 0.022, 0.02), {
          p: [sd * 0.062, 0.062, -0.158],
          r: [0, -sd * 0.2, sd * 0.1],
          c: MOUST,
          jit: 0
        });
        b.add(K.sph(0.026, 5, 3), {
          p: [sd * 0.1, -0.04, -0.14],
          s: [1, 0.6, 0.4],
          c: 0xf0937a,
          flat: false,
          jit: 0
        });
        b.add(
          K.tube(
            K.curve(
              [
                [sd * 0.004, -0.042, -0.188],
                [sd * 0.045, -0.052, -0.18],
                [sd * 0.088, -0.045, -0.158],
                [sd * 0.108, -0.016, -0.138]
              ],
              4
            ),
            [0.013, 0.016, 0.015, 0.011, 0.006, 0.002],
            5
          ),
          { c: MOUST, jit: 0 }
        );
      });
      b.add(K.cone(0.026, 0.05, 4), { p: [0, -0.015, -0.2], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
      b.add(K.torus(0.046, 0.012, 3, 8, PI), { p: [0, -0.088, -0.158], r: [-0.3, 0, PI], c: 0x7a2a1a, jit: 0 });
      b.add(K.dome(0.2, 9, 4), { p: [0, 0.015, 0], r: [0.32, 0, 0], s: [1.03, 1, 1.08], c: PL, c2: PL_L });
      b.add(K.torus(0.2, 0.016, 4, 14), {
        p: [0, 0.015, 0],
        r: [PI / 2 + 0.32, 0, 0],
        s: [1.03, 1.08, 1],
        c: OR,
        ch: 's'
      });
      b.sym(sd =>
        b.add(K.box(0.035, 0.14, 0.14, 1, 0.75), {
          p: [sd * 0.18, -0.03, 0.01],
          r: [0.12, 0, sd * 0.1],
          c: PL_D,
          c2: PL
        })
      );
      b.add(K.torus(0.212, 0.03, 4, 9, PI * 0.8), {
        p: [0, 0.03, 0],
        r: [-PI / 2 + 1.05, 0, PI / 2 - PI * 0.4],
        s: [1.03, 1.03, 1.3],
        c: PL_L,
        c2: K.mix(PL_L, E.light, 0.3)
      });
      b.sym(sd => b.add(K.oct(0.03), { p: [sd * 0.205, 0.03, -0.01], c: OR, ch: 's' }));
      b.group({ p: [0, 0.015, 0], r: [0.32, 0, 0], s: [0.45, 1, 1] }, b =>
        b.add(
          K.tube(
            [-1.0, -0.5, 0, 0.5, 0.95].map(a => [0, 0.2 * Math.cos(a), -0.215 * Math.sin(a)]),
            [0.025, 0.045, 0.05, 0.045, 0.025],
            5
          ),
          { c: OR_D, c2: OR, ch: 's' }
        )
      );
    });
    const capeF = (u, v) => {
      const a = (u - 0.5) * 2.2,
        r = 0.33 + 0.08 * v;
      return [Math.sin(a) * r * 1.05, 1.5 - 0.75 * v, 0.05 + Math.cos(a) * r * 0.72 + 0.08 * v * v];
    };
    b.add(nappe(capeF, 8, 3, false), { c: TISSU, c2: K.mix(TISSU, PL, 0.3), jit: 0.05 });
    b.add(nappe(capeF, 8, 3, true), { c: TISSU_D, jit: 0.05 });
    b.add(
      K.tube(
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => capeF(k / 8, 1)),
        0.016,
        4
      ),
      { c: OR, ch: 's' }
    );
    plaque(b, CHEVRON, 0.012, { p: [0, 1.2, 0.45], r: [-0.12, PI, 0], s: 0.68, c: OR, ch: 's' });
    if (arme) bouclier(b, { p: [0, 1.12, 0.4], r: [0.08, PI, 0], s: 0.95 });
    const bras = (a, sd) => {
      const S = [sd * 0.42, 1.44, 0],
        gauche = sd < 0,
        C = arme ? [sd * 0.44, 1.15, 0.01] : gauche ? [sd * 0.46, 1.17, 0.04] : [sd * 0.46, 1.16, 0.02],
        W = arme ? [sd * 0.44, 0.96, -0.01] : gauche ? [sd * 0.46, 1.12, -0.2] : [sd * 0.47, 0.98, -0.12],
        H = arme ? [sd * 0.44, 0.88, -0.01] : gauche ? [sd * 0.46, 1.1, -0.28] : [sd * 0.475, 0.92, -0.18],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.44, 1.3, 0.01], C], [0.105, 0.1, 0.092], 6), { c: FER_D, c2: FER });
      a.add(K.cyl(0.11, 0.105, 0.09, 6), { p: [sd * 0.44, 1.27, 0.01], c: PL_D, c2: PL });
      a.add(K.ico(0.08, 0), { p: C, c: PL_L, c2: PL });
      a.add(K.tube([C, W], [0.09, 0.098], 6), { c: PL, c2: PL_L });
      a.add(K.cyl(0.104, 0.104, 0.035, 6), { p: W, r: [th, 0, 0], c: OR, ch: 's' });
      a.group({ p: H, r: [th, 0, 0] }, a => {
        a.add(K.box(0.15, 0.15, 0.15, 0.9, 0.9), { c: PL_D, c2: PL });
        if (arme || sd > 0)
          a.add(K.box(0.16, 0.05, 0.08), { p: [0, -0.05, -0.05], c: FER, c2: K.mix(FER, 0xffffff, 0.2) });
        a.add(K.box(0.05, 0.08, 0.06), { p: [-sd * 0.08, 0.0, -0.04], r: [0, 0, sd * 0.3], c: PL_D });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    if (!arme) bouclier(aL, { p: [-0.58, 1.08, -0.12], r: [0, 0.95, 0] });
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      SH.motif(mR, ELK, { p: [0.475, 1.0, -0.18], r: [0, 0.6, 0], s: 0.42 });
      [
        [0.05, 0.3, 0.02, 0.018],
        [-0.05, 0.36, -0.01, 0.014],
        [0.015, 0.43, 0.03, 0.011]
      ].forEach(q => mR.add(K.oct(q[3]), { p: [0.475 + q[0], 1.0 + q[1], -0.18 + q[2]], c: E.glow, ch: 'g', jit: 0 }));
      parts.push({
        name: 'motR',
        b: mR,
        parent: 'armR',
        pivot: [0.475, 1.0, -0.18],
        anim: [{ k: 'scl', axis: 'y', amp: 0.3, sp: 9 }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.2,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x7a4a30,
    CUIR_D = 0x4a2c1e,
    ACIER = PAL.steel,
    PEAU = 0xf0c49a,
    HY = 1.66;
  let ELK, E, PL, PL_D, PL_L, LEG, FOUL, CHEVEUX, CHEVEUX_D;
  const palSylve = el => {
    ELK = K.EL[el] ? el : 'bois';
    E = K.EL[ELK];
    PL = K.mix(E.main, E.dark, 0.45);
    PL_D = K.mix(E.dark, E.deep, 0.3);
    PL_L = K.mix(E.main, E.light, 0.4);
    LEG = K.mix(K.mix(E.dark, E.deep, 0.5), 0x4a3a30, 0.4);
    FOUL = K.mix(E.main, E.light, 0.6);
    CHEVEUX = 0x4a3668;
    CHEVEUX_D = 0x2a1d3d;
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const FEUILLE = [
    [-0.22, 0],
    [0.22, 0],
    [0.3, -0.45],
    [0, -1],
    [-0.3, -0.45]
  ];
  const LAME = [
    [-0.03, 0],
    [0.03, 0],
    [0.036, 0.37],
    [0, 0.5],
    [-0.036, 0.37]
  ];
  const lame = (b, o) =>
    b.group(o, b => {
      plaque(b, LAME, 0.012, { p: [0, 0, 0.006], c: ACIER, c2: 0xe8eef2, ch: 's', jit: 0 });
      b.add(K.box(0.14, 0.025, 0.035), { p: [0, 0, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.016, 0.018, 0.11, 5), { p: [0, -0.068, 0], c: CUIR_D });
      b.add(K.oct(0.024), { p: [0, -0.135, 0], s: [1, 1.3, 1], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    });
  MODELS['hero.sylve'] = ctx => {
    palSylve(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2801),
      aL = K.make(2802),
      aR = K.make(2803),
      mL = K.make(2804);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.115, 0.09, 0.26, 0.85, 0.65), { p: [x, 0.045, -0.035], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.066, 0.07, 0.34, 6), { p: [x, 0.26, 0], c: CUIR_D, c2: CUIR });
      plaque(b, FEUILLE, 0.015, {
        p: [x + sd * 0.01, 0.37, -0.07],
        r: [PI - 0.15, 0, sd * 0.25],
        s: [0.32, 0.16, 1],
        c: PL,
        c2: PL_L
      });
      b.add(K.oct(0.055), { p: [x, 0.47, -0.055], s: [0.9, 1.3, 0.6], c: PL_L, c2: E.light });
      b.add(K.cyl(0.074, 0.064, 0.36, 6), { p: [x, 0.6, 0], c: LEG });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.175, 0.195, 0.16, 8), { p: [0, 0.89, 0], s: [1, 1, 0.8], c: LEG });
    b.add(K.cyl(0.185, 0.19, 0.06, 8), { p: [0, 0.99, 0], s: [1, 1, 0.8], c: CUIR });
    plaque(b, FEUILLE, 0.015, { p: [0, 1.035, -0.155], s: [0.16, 0.09, 1], c: OR, ch: 's' });
    [-1.25, -0.62, 0, 0.62, 1.25, PI - 0.55, PI, PI + 0.55].forEach((a, i) =>
      b.group({ p: [Math.sin(a) * 0.18, 0.975, -Math.cos(a) * 0.145], r: [0, -a, 0] }, b =>
        plaque(b, FEUILLE, 0.014, {
          p: [0, 0, 0],
          r: [0.22, 0, 0],
          s: [0.36, i === 2 || i === 6 ? 0.3 : 0.24, 1],
          c: i % 2 ? PL_D : PL,
          c2: i % 2 ? PL : PL_L
        })
      )
    );
    b.add(K.cyl(0.205, 0.165, 0.4, 8), { p: [0, 1.22, 0], s: [1, 1, 0.74], c: PL, c2: K.mix(PL, PL_L, 0.25) });
    plaque(
      b,
      [
        [-0.13, 0],
        [0.13, 0],
        [0, -0.22]
      ],
      0.02,
      { p: [0, 1.42, -0.135], r: [-0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.105, -0.01],
        [0.105, -0.01],
        [0, -0.185]
      ],
      0.02,
      { p: [0, 1.42, -0.145], r: [-0.12, 0, 0], c: PL_L }
    );
    b.add(K.box(0.05, 0.56, 0.02), { p: [0.0, 1.22, -0.143], r: [-0.04, 0, -0.72], c: CUIR_D });
    b.add(K.oct(0.022), { p: [0.095, 1.33, -0.152], c: OR, ch: 's' });
    b.add(K.cyl(0.1, 0.135, 0.08, 8), { p: [0, 1.47, 0], s: [1, 1, 0.85], c: FOUL, c2: K.mix(FOUL, E.light, 0.4) });
    b.add(K.oct(0.04), { p: [0.085, 1.455, -0.105], s: [1, 0.8, 0.7], c: FOUL });
    [
      [0.07, 0.25],
      [0.1, -0.2]
    ].forEach(q =>
      plaque(
        b,
        [
          [-0.022, 0],
          [0.022, 0],
          [0.03, -0.12],
          [0, -0.09],
          [-0.03, -0.12]
        ],
        0.012,
        { p: [q[0], 1.45, -0.115], r: [-0.25, 0, q[1]], c: FOUL, c2: K.mix(FOUL, E.light, 0.4) }
      )
    );
    b.group({ p: [-0.27, 1.47, 0] }, b => {
      b.add(K.dome(0.1, 6, 2), { s: [1.1, 0.7, 1.1], c: CUIR, c2: K.mix(CUIR, PL, 0.3) });
      [
        [-0.065, 0.85],
        [0.065, 0.85],
        [0, 1]
      ].forEach((q, i) =>
        b.group({ p: [-0.01, 0.045, q[0]], r: [0, PI / 2, 0] }, b =>
          plaque(b, FEUILLE, 0.018, {
            p: [0, 0, 0],
            r: [0.85, 0, i === 2 ? 0 : i ? -0.3 : 0.3],
            s: [0.3 * q[1], 0.21 * q[1], 1],
            c: i === 2 ? PL_L : PL,
            c2: i === 2 ? E.light : PL_L
          })
        )
      );
      b.add(K.oct(0.025), { p: [-0.03, 0.08, 0], c: OR, ch: 's' });
    });
    b.add(K.dome(0.085, 6, 2), { p: [0.27, 1.46, 0], s: [1.1, 0.7, 1.1], c: CUIR, c2: K.mix(CUIR, OR, 0.15) });
    b.sym(sd => lame(b, { p: [sd * 0.14, 1.41, 0.2 + sd * 0.012], r: [-0.12, 0, PI - sd * 0.5] }));
    b.add(K.box(0.08, 0.08, 0.03), { p: [0, 1.15, 0.19], r: [0, 0, PI / 4], c: CUIR_D });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.152, 9, 7), { p: [0, HY, -0.03], s: [0.95, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, {
        p: [sd * 0.055, HY + 0.008, -0.155],
        r: 0.041,
        rot: [0, PI - sd * 0.22, 0],
        iris: K.mix(E.dark, 0x1c2a16, 0.3)
      });
      b.add(K.box(0.035, 0.014, 0.012), {
        p: [sd * 0.086, HY + 0.04, -0.148],
        r: [0, -sd * 0.35, sd * 0.5],
        c: 0x2a1810,
        jit: 0
      });
      b.add(K.box(0.046, 0.011, 0.014), {
        p: [sd * 0.058, HY + 0.07, -0.152],
        r: [0, -sd * 0.2, -sd * 0.18],
        c: CHEVEUX_D,
        jit: 0
      });
      b.add(K.sph(0.024, 5, 3), {
        p: [sd * 0.093, HY - 0.035, -0.132],
        s: [1, 0.6, 0.4],
        c: 0xf2907e,
        flat: false,
        jit: 0
      });
      b.add(K.cone(0.03, 0.1, 4), {
        p: [sd * 0.155, HY + 0.01, 0.0],
        r: [0.5, 0, -sd * 1.15],
        s: [1, 1, 0.45],
        c: PEAU,
        c2: K.shade(PEAU, 1.05)
      });
    });
    b.add(K.cone(0.015, 0.032, 4), { p: [0, HY - 0.02, -0.18], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.9) });
    b.add(K.torus(0.03, 0.008, 3, 6, PI), { p: [0, HY - 0.058, -0.152], r: [-0.25, 0, PI], c: 0xb03a3a, jit: 0 });
    b.add(K.ico(0.168, 1), { p: [0, HY + 0.035, 0.03], s: [1.0, 1.0, 1.06], c: CHEVEUX_D, c2: CHEVEUX });
    [
      [-0.1, 0.11, 0.12],
      [-0.04, 0.13, 0.13],
      [0.025, 0.125, 0.11],
      [0.085, 0.105, 0.08]
    ].forEach(q =>
      b.add(K.cone(0.045, q[2], 4), {
        p: [q[0], HY + q[1], -0.125],
        r: [PI + 0.45, 0, -1.0],
        s: [1, 1, 0.45],
        c: CHEVEUX,
        c2: K.mix(CHEVEUX, 0xffd9a0, 0.2)
      })
    );
    b.sym(sd =>
      b.add(
        K.tube(
          K.curve(
            [
              [sd * 0.118, HY + 0.09, -0.11],
              [sd * 0.15, HY - 0.0, -0.105],
              [sd * 0.145, HY - 0.1, -0.08],
              [sd * 0.12, HY - 0.17, -0.06]
            ],
            5
          ),
          [0.035, 0.038, 0.034, 0.028, 0.02, 0.01],
          5
        ),
        { c: CHEVEUX, c2: K.mix(CHEVEUX, 0xffd9a0, 0.15), jit: 0.03 }
      )
    );
    b.add(K.torus(0.163, 0.009, 3, 10, PI), {
      p: [0, HY + 0.085, -0.02],
      r: [-PI / 2 - 0.35, 0, PI],
      s: [1.02, 1.1, 1],
      c: OR,
      ch: 's'
    });
    plaque(b, FEUILLE, 0.012, {
      p: [-0.075, HY + 0.155, -0.14],
      r: [-0.45, 0.3, 0.4],
      s: [0.11, 0.085, 1],
      c: E.main,
      c2: E.glow,
      ch: 'g',
      jit: 0
    });
    const TRESSE = K.curve(
      [
        [0, HY - 0.01, 0.15],
        [0.02, HY - 0.13, 0.22],
        [0.0, 1.36, 0.3],
        [-0.06, 1.2, 0.37],
        [-0.1, 1.04, 0.46]
      ],
      10
    );
    b.add(K.ico(0.075, 0), { p: [0, HY - 0.0, 0.13], s: [1.1, 1, 0.9], c: CHEVEUX_D, c2: CHEVEUX });
    TRESSE.forEach((p, i) => {
      if (i === 0) return;
      const r = 0.058 - i * 0.0025;
      b.add(K.ico(r, 0), {
        p,
        r: [0.3, 0, i % 2 ? 0.55 : -0.55],
        s: [1.05, 1.45, 0.85],
        c: i % 2 ? CHEVEUX : CHEVEUX_D,
        c2: CHEVEUX
      });
    });
    const fin = TRESSE[TRESSE.length - 1];
    b.add(K.cyl(0.03, 0.03, 0.04, 6), { p: [fin[0], fin[1] - 0.04, fin[2]], c: OR, ch: 's' });
    b.add(K.cone(0.045, 0.13, 5), {
      p: [fin[0], fin[1] - 0.12, fin[2] + 0.01],
      r: [PI, 0, 0],
      c: CHEVEUX,
      c2: CHEVEUX_D
    });
    const bras = (a, sd) => {
      const S = [sd * 0.275, 1.43, 0],
        gauche = sd < 0,
        C = arme ? [sd * 0.3, 1.15, 0.01] : gauche ? [sd * 0.33, 1.2, 0.04] : [sd * 0.32, 1.16, 0.03],
        W = arme ? [sd * 0.3, 0.97, -0.01] : gauche ? [sd * 0.31, 1.15, -0.2] : [sd * 0.31, 1.02, -0.15],
        H = arme ? [sd * 0.3, 0.9, -0.01] : gauche ? [sd * 0.305, 1.16, -0.27] : [sd * 0.3, 0.99, -0.215],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.3, 1.3, 0.02], C], [0.058, 0.052, 0.046], 6), { c: K.shade(PEAU, 0.95), c2: PEAU });
      a.add(K.tube([C, W], [0.05, 0.058], 6), { c: CUIR, c2: K.mix(CUIR, 0xffffff, 0.1) });
      a.group({ p: [(C[0] + W[0]) / 2 + sd * 0.045, (C[1] + W[1]) / 2, (C[2] + W[2]) / 2], r: [th - PI, 0, 0] }, a =>
        plaque(a, FEUILLE, 0.012, { p: [0, 0.1, 0], r: [0, (sd * PI) / 2, 0], s: [0.22, 0.2, 1], c: PL, c2: PL_L })
      );
      a.add(K.cyl(0.062, 0.062, 0.025, 6), { p: W, r: [th, 0, 0], c: OR, ch: 's' });
      a.add(K.ico(0.06, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.8, 1.05, 1] : [0.9, 1.05, 0.75],
        c: PEAU,
        c2: K.shade(PEAU, 1.04)
      });
      a.add(K.cone(0.02, 0.055, 4), { p: [H[0] - sd * 0.05, H[1] + 0.01, H[2] - 0.01], r: [th, 0, sd * 0.9], c: PEAU });
    };
    bras(aL, -1);
    bras(aR, 1);
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      const M = [-0.305, 1.2, -0.275];
      SH.motif(mL, ELK, { p: M, r: [0, -0.5, 0], s: 0.34 });
      mL.add(K.torus(0.075, 0.009, 3, 10), {
        p: [M[0], M[1] + 0.05, M[2]],
        r: [PI / 2 - 0.3, 0, 0],
        c: E.light,
        c2: E.glow,
        ch: 'g',
        jit: 0
      });
      [
        [-0.05, 0.28, 0.02, 0.016],
        [0.05, 0.33, -0.01, 0.013],
        [-0.015, 0.4, 0.03, 0.01]
      ].forEach(q => mL.add(K.oct(q[3]), { p: [M[0] + q[0], M[1] + q[1], M[2] + q[2]], c: E.glow, ch: 'g', jit: 0 }));
      parts.push({
        name: 'motL',
        b: mL,
        parent: 'armL',
        pivot: M,
        anim: [{ k: 'scl', axis: 'y', amp: 0.3, sp: 10 }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    CUIR_D = 0x3a2a22,
    ACIER = PAL.steel,
    PEAU = PAL.skin,
    HY = 1.66,
    PENCHE = -0.1;
  let ELK, E, TEN, TEN_D, TEN_L, VIF, VIF_D, VESTE, CHEV;
  const palVolt = el => {
    ELK = K.EL[el] ? el : 'elec';
    E = K.EL[ELK];
    TEN = K.mix(E.deep, 0x343a44, 0.7);
    TEN_D = K.mix(E.deep, 0x252a31, 0.72);
    TEN_L = K.mix(E.dark, 0x5a6470, 0.6);
    VIF = E.main;
    VIF_D = K.mix(E.main, E.dark, 0.45);
    VESTE = K.mix(E.main, E.dark, 0.3);
    CHEV = K.mix(E.light, 0xffffff, 0.35);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const ECLAIR = [
    [-0.02, -0.15],
    [0.07, 0.0],
    [0.015, 0.0],
    [0.06, 0.15],
    [-0.06, -0.01],
    [-0.005, -0.01],
    [-0.05, -0.15]
  ];
  const LAME = [
    [-0.022, 0],
    [0.028, 0],
    [0.05, 0.16],
    [0.03, 0.3],
    [-0.005, 0.38],
    [0.0, 0.24],
    [-0.02, 0.1]
  ];
  MODELS['hero.volt'] = ctx => {
    palVolt(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2901),
      aL = K.make(2902),
      aR = K.make(2903),
      mL = K.make(2904),
      mR = K.make(2905);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.11, 0.09, 0.25, 0.8, 0.6), { p: [x, 0.045, -0.03], c: TEN_D, c2: TEN });
      b.add(K.cone(0.05, 0.12, 4), { p: [x, 0.04, -0.19], r: [-PI / 2, 0, 0], s: [1.1, 1, 0.6], c: TEN_D, c2: TEN_L });
      b.add(K.cyl(0.062, 0.068, 0.34, 6), { p: [x, 0.26, 0], c: TEN, c2: TEN_L });
      plaque(
        b,
        [
          [-0.05, 0],
          [0.05, 0],
          [0.035, 0.1],
          [0, 0.2],
          [-0.035, 0.1]
        ],
        0.03,
        { p: [x, 0.38, -0.06], r: [0.25, 0, 0], c: VIF_D, c2: VIF }
      );
      b.add(K.cyl(0.072, 0.062, 0.36, 6), { p: [x, 0.6, 0], c: TEN_D, c2: TEN });
      plaque(b, ECLAIR, 0.012, {
        p: [x + sd * 0.066, 0.62, 0],
        r: [0, (-sd * PI) / 2, 0],
        s: [0.5, 0.95, 1],
        c: VIF,
        c2: E.light,
        jit: 0
      });
    });
    const jambes = b.items.length;
    b.group({ p: [0, 0.9, 0], r: [PENCHE, 0, 0] }, b =>
      b.group({ p: [0, -0.9, 0] }, b => {
        b.add(K.cyl(0.17, 0.185, 0.16, 8), { p: [0, 0.88, 0], s: [1, 1, 0.8], c: TEN_D, c2: TEN });
        b.add(K.cyl(0.18, 0.185, 0.055, 8), { p: [0, 0.97, 0], s: [1, 1, 0.8], c: CUIR_D });
        plaque(b, ECLAIR, 0.02, { p: [0, 0.97, -0.15], s: 0.33, c: VIF, c2: E.glow, ch: 'g', jit: 0 });
        plaque(
          b,
          [
            [-0.05, 0],
            [0.05, 0],
            [0.06, -0.2],
            [0.02, -0.14],
            [0, -0.3],
            [-0.03, -0.16],
            [-0.06, -0.24]
          ],
          0.012,
          { p: [-0.15, 0.95, -0.06], r: [0.1, 0.9, 0.12], c: VIF_D, c2: VIF }
        );
        b.group({ p: [0.18, 0.9, 0.05], r: [0.3, 0, 2.5] }, b => {
          b.add(K.cyl(0.024, 0.03, 0.2, 5), { p: [0, 0.1, 0], c: CUIR_D });
          b.add(K.box(0.08, 0.02, 0.03), { p: [0, -0.005, 0], c: OR, ch: 's' });
          b.add(K.cyl(0.013, 0.015, 0.08, 5), { p: [0, -0.05, 0], c: TEN_D });
          b.add(K.oct(0.018), { p: [0, -0.1, 0], c: VIF, c2: E.glow, ch: 'g', jit: 0 });
        });
        b.add(K.cyl(0.2, 0.16, 0.42, 8), { p: [0, 1.2, 0], s: [1, 1, 0.72], c: K.mix(VESTE, E.dark, 0.3), c2: VESTE });
        b.add(K.cyl(0.165, 0.17, 0.05, 8), { p: [0, 1.015, 0], s: [1, 1, 0.74], c: TEN_D });
        b.add(K.box(0.035, 0.5, 0.015), { p: [0, 1.2, -0.13], r: [-0.05, 0, 0.6], c: CUIR_D });
        b.add(K.box(0.035, 0.5, 0.015), { p: [0, 1.2, -0.128], r: [-0.05, 0, -0.6], c: CUIR_D });
        b.add(K.oct(0.03), { p: [0, 1.21, -0.14], s: [1, 1, 0.5], c: OR, ch: 's' });
        plaque(b, ECLAIR, 0.015, { p: [0.085, 1.33, -0.135], r: [-0.1, -0.35, 0], s: 0.42, c: TEN_D, c2: TEN, jit: 0 });
        b.group({ p: [-0.27, 1.44, -0.01], r: [0, 0, 0.35] }, b => {
          b.add(K.dome(0.105, 6, 2), { s: [1.15, 0.6, 1.15], c: TEN_L, c2: K.mix(TEN_L, VIF, 0.25) });
          b.add(K.cyl(0.12, 0.124, 0.025, 6), { p: [0, -0.005, 0], s: [1, 1, 1.05], c: VIF, c2: E.light });
          [-0.06, 0, 0.06].forEach((z, i) =>
            b.add(K.cone(0.03, i === 1 ? 0.1 : 0.075, 4), {
              p: [-0.1, -0.04, z],
              r: [PI, 0, -0.35],
              s: [1, 1, 0.5],
              c: VIF,
              c2: VIF_D
            })
          );
        });
        b.add(K.cyl(0.11, 0.14, 0.1, 8), { p: [0, 1.48, 0.0], s: [1, 1, 0.9], c: VIF_D, c2: VIF });
        const pan = (L, lar, dy, dx, ph) => {
          const f = (u, v) => {
            const a = 1.3 * u * u + 0.2 * Math.sin(u * 5 + ph),
              w = (v - 0.5) * lar * (1 - 0.3 * u),
              z = 0.1 + u * L,
              y = 1.49 + dy * u * u - 0.07 * Math.sin(u * 6 + ph) * u - w * Math.cos(a),
              x = 0.04 + dx * u + 0.04 * Math.sin(u * 4 + ph) + w * Math.sin(a);
            return [x, y, z];
          };
          b.add(nappe(f, 9, 1, false), { c: VIF_D, c2: VIF, jit: 0.04 });
          b.add(nappe(f, 9, 1, true), { c: VIF_D, jit: 0.04 });
          const p = f(1, 0.5);
          b.add(K.cone(lar * 0.4, 0.14, 4), {
            p: [p[0], p[1], p[2] + 0.06],
            r: [PI / 2, 0, 0.6],
            s: [1, 1, 0.25],
            c: VIF,
            c2: E.light
          });
        };
        pan(0.66, 0.14, -0.22, 0.14, 0);
        pan(0.5, 0.12, -0.34, 0.05, 1.8);
        b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
        b.add(K.sph(0.152, 9, 7), { p: [0, HY, -0.03], s: [0.96, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
        b.sym(sd => {
          SH.eye(b, {
            p: [sd * 0.056, HY + 0.012, -0.155],
            r: 0.04,
            rot: [0, PI - sd * 0.22, 0],
            iris: K.mix(E.dark, 0x1a1410, 0.4)
          });
          b.add(K.box(0.055, 0.014, 0.016), {
            p: [sd * 0.06, HY + 0.072, -0.152],
            r: [0, -sd * 0.2, sd * 0.1],
            c: K.mix(CHEV, 0x3a2a20, 0.5),
            jit: 0
          });
        });
        b.add(K.sph(0.158, 9, 4, { t0: PI * 0.58, t1: PI * 0.9 }), {
          p: [0, HY - 0.005, -0.035],
          r: [0, -PI / 2, 0],
          s: [1.0, 1.04, 0.98],
          c: TEN_D,
          c2: TEN
        });
        b.add(K.torus(0.152, 0.01, 3, 10, PI), {
          p: [0, HY - 0.038, -0.04],
          r: [PI / 2 + 0.1, 0, PI],
          s: [1.04, 1.02, 1],
          c: VIF
        });
        b.add(K.ico(0.19, 1), { p: [0, HY + 0.03, 0.04], s: [1.03, 1.0, 1.08], c: VIF_D, c2: VIF });
        b.add(K.torus(0.152, 0.016, 4, 12, PI * 1.3), {
          p: [0, HY + 0.005, -0.13],
          r: [0, 0, -PI * 0.15],
          c: TEN_D,
          c2: TEN
        });
        b.add(
          K.tube(
            K.curve(
              [
                [0, HY + 0.12, 0.1],
                [0, HY + 0.17, 0.22],
                [0, HY + 0.16, 0.33],
                [0, HY + 0.2, 0.44]
              ],
              5
            ),
            [0.1, 0.08, 0.055, 0.035, 0.018, 0],
            5
          ),
          { c: VIF_D, c2: VIF }
        );
        [
          [-0.07, 0.5, 0.09],
          [-0.015, 0.1, 0.1],
          [0.05, -0.35, 0.085],
          [0.1, -0.7, 0.06]
        ].forEach(q =>
          b.add(K.cone(0.032, q[2], 4), {
            p: [q[0], HY + 0.12, -0.14],
            r: [PI - 0.55, 0, q[1]],
            s: [1, 1, 0.45],
            c: CHEV,
            c2: K.mix(CHEV, E.glow, 0.5)
          })
        );
      })
    );
    const bras = (a, sd) => {
      const S = [sd * 0.27, 1.42, -0.05],
        C = arme ? [sd * 0.29, 1.15, -0.03] : [sd * 0.31, 1.18, 0.04],
        W = arme ? [sd * 0.29, 0.97, -0.04] : [sd * 0.33, 1.03, -0.14],
        H = arme ? [sd * 0.29, 0.9, -0.04] : [sd * 0.335, 0.99, -0.2],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.29, 1.3, -0.01], C], [0.058, 0.052, 0.046], 6), { c: TEN, c2: TEN_L });
      a.add(K.tube([C, W], [0.046, 0.052], 6), { c: TEN_D, c2: TEN });
      [0.3, 0.65].forEach(t =>
        a.add(K.cyl(0.055, 0.055, 0.02, 6), {
          p: [C[0] + (W[0] - C[0]) * t, C[1] + dy * t, C[2] + dz * t],
          r: [th, 0, 0],
          c: VIF_D
        })
      );
      a.add(K.ico(0.058, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.8, 1.05, 1] : [0.9, 1.05, 0.75],
        c: CUIR_D,
        c2: K.mix(CUIR_D, TEN, 0.4)
      });
      a.add(K.cone(0.02, 0.055, 4), {
        p: [H[0] - sd * 0.05, H[1] + 0.01, H[2] - 0.01],
        r: [th, 0, sd * 0.9],
        c: CUIR_D
      });
      a.group({ p: [W[0] + sd * 0.05, W[1], W[2]], r: [th, 0, 0] }, a => {
        plaque(a, LAME, 0.01, {
          p: [0, -0.02, 0.0],
          r: [0, (sd * PI) / 2, 0],
          c: ACIER,
          c2: 0xe8eef2,
          ch: 's',
          jit: 0
        });
        a.add(K.box(0.03, 0.1, 0.05), { p: [-sd * 0.01, 0.0, 0], c: CUIR_D });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    const magie = (m, sd) => {
      const M = [sd * 0.335, 1.02, -0.21];
      SH.motif(m, ELK, { p: M, r: [0, sd * 0.7, sd * 0.25], s: 0.36 });
      [
        [0.05, 0.12, 0.02, 0.015],
        [-0.06, 0.2, -0.02, 0.012],
        [0.02, 0.27, 0.03, 0.01]
      ].forEach(q =>
        m.add(K.oct(q[3]), { p: [M[0] + sd * q[0], M[1] + q[1], M[2] + q[2]], c: E.glow, ch: 'g', jit: 0 })
      );
    };
    if (!arme) {
      magie(mL, -1);
      magie(mR, 1);
      parts.push(
        {
          name: 'motL',
          b: mL,
          parent: 'armL',
          pivot: [-0.335, 1.02, -0.21],
          anim: [{ k: 'scl', axis: 'y', amp: 0.4, sp: 17 }]
        },
        {
          name: 'motR',
          b: mR,
          parent: 'armR',
          pivot: [0.335, 1.02, -0.21],
          anim: [{ k: 'scl', axis: 'y', amp: 0.4, sp: 19, ph: 2 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    PEAU = PAL.skin,
    HY = 1.67;
  let ELK, E, ROBE, ROBE_D, ROBE_L, CREME, CREME_D, JUPON, CHALE, CHEV, CHEV_L, LUEUR;
  const plafond = (c, L) => {
    const q = K.mix(c, c, 0),
      l = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
    return l > L ? K.shade(q, L / l) : q;
  };
  const palOndine = el => {
    ELK = K.EL[el] ? el : 'eau';
    E = K.EL[ELK];
    ROBE = plafond(E.main, 0.66);
    ROBE_D = K.mix(ROBE, E.dark, 0.6);
    ROBE_L = plafond(K.mix(E.main, E.light, 0.5), 0.74);
    CREME = plafond(K.mix(0xeee2cc, E.light, 0.3), 0.8);
    CREME_D = plafond(K.mix(0xcfbea2, E.main, 0.3), 0.68);
    JUPON = plafond(K.mix(CREME, E.light, 0.45), 0.8);
    CHALE = plafond(K.mix(E.light, 0xf4ecdc, 0.3), 0.8);
    CHEV = K.mix(E.dark, E.deep, 0.25);
    CHEV_L = K.mix(E.dark, E.main, 0.55);
    LUEUR = plafond(E.glow, 0.9);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const vise = (A, B) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      l = Math.hypot(d[0], d[1], d[2]) || 1;
    return [Math.atan2(d[2] / l, d[1] / l), 0, -Math.asin(d[0] / l)];
  };
  MODELS['hero.ondine'] = ctx => {
    palOndine(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2611),
      aL = K.make(2612),
      aR = K.make(2613),
      mL = K.make(2614),
      mR = K.make(2615);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.11, 0.08, 0.23, 0.8, 0.6), { p: [x, 0.04, -0.05], c: CREME_D, c2: CREME });
      b.add(K.cyl(0.065, 0.06, 0.6, 6), { p: [x, 0.38, 0], c: CREME_D });
    });
    const jambes = b.items.length;
    b.add(
      K.lathe(
        [
          [0.4, 0.1],
          [0.37, 0.36],
          [0.28, 0.74],
          [0.205, 1.05]
        ],
        10
      ),
      {
        s: [1, 1, 0.82],
        c: K.shade(JUPON, 0.85),
        c2: JUPON
      }
    );
    b.add(K.cyl(0.405, 0.41, 0.04, 10, { open: true }), { p: [0, 0.11, 0], s: [1, 1, 0.82], c: ROBE_L });
    const A0 = 2.9;
    const robeF = (u, v) => {
      const A = A0 - 0.38 * v,
        a = (u - 0.5) * 2 * A,
        dos = Math.max(0, Math.cos(a)),
        r = 0.218 + 0.205 * Math.pow(v, 1.3) + 0.03 * Math.sin(v * PI),
        y = 1.05 - v * (0.86 + 0.06 * dos) + 0.03 * Math.sin(u * PI * 8) * Math.pow(v, 6);
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.82 + 0.07 * v * v * dos];
    };
    b.add(nappe(robeF, 16, 5, false), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(nappe(robeF, 16, 5, true), { c: ROBE_L, c2: CREME, jit: 0.04 });
    const ourlet = [];
    for (let k = 0; k <= 16; k++) {
      const p = robeF(k / 16, 1);
      ourlet.push([p[0] * 1.01, p[1] + 0.008, p[2] * 1.01]);
    }
    b.add(K.tube(ourlet, 0.014, 3), { c: OR, ch: 's', jit: 0 });
    const basqueF = (u, v) => {
      const a = (u - 0.5) * 2 * PI,
        devant = Math.pow(Math.max(0, -Math.cos(a)), 3),
        r = 0.222 + 0.1 * v,
        y = 1.07 - v * (0.17 + 0.1 * devant) + 0.02 * Math.sin(u * PI * 10) * v;
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.84];
    };
    b.add(nappe(basqueF, 16, 2, false), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(K.cyl(0.208, 0.21, 0.07, 8, { open: true }), { p: [0, 1.07, 0], s: [1, 1, 0.82], c: CREME });
    b.add(K.cyl(0.05, 0.05, 0.022, 7), { p: [0, 1.07, -0.18], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.028), { p: [0, 1.07, -0.195], s: [0.9, 1.25, 0.6], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
    b.group({ p: [-0.27, 0.86, -0.12], r: [0, 0.5, 0] }, b => {
      b.add(K.box(0.012, 0.06, 0.012), { p: [0, 0.15, 0], c: OR_D, ch: 's' });
      b.add(K.cone(0.055, 0.05, 6), { p: [0, 0.1, 0], c: OR, ch: 's' });
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * PI * 2 + PI / 3;
        b.add(K.box(0.01, 0.12, 0.01), { p: [Math.sin(a) * 0.04, 0.02, Math.cos(a) * 0.04], c: OR_D, ch: 's' });
      }
      b.add(K.oct(0.036), { p: [0, 0.02, 0], s: [1, 1.35, 1], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
      b.add(K.cyl(0.05, 0.04, 0.025, 6, { open: true }), { p: [0, -0.045, 0], c: OR, ch: 's' });
      b.add(K.cone(0.018, 0.04, 4), { p: [0, -0.075, 0], r: [PI, 0, 0], c: OR, ch: 's' });
    });
    b.group({ p: [0, 1.07, 0.18] }, b => {
      b.sym(sd => {
        b.add(K.cone(0.055, 0.13, 4), {
          p: [sd * 0.065, 0.015, 0.01],
          r: [0, 0, sd * 1.75],
          s: [1, 1, 0.45],
          c: CHALE,
          c2: CREME_D
        });
        b.add(K.cone(0.04, 0.34, 4), {
          p: [sd * 0.035, -0.18, 0.045],
          r: [PI - 0.22, 0, -sd * 0.1],
          s: [1, 1, 0.35],
          c: CHALE,
          c2: CREME_D
        });
      });
      b.add(K.oct(0.032), { s: [1, 1, 0.6], c: OR, ch: 's' });
    });
    b.add(K.cyl(0.235, 0.19, 0.42, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: ROBE, c2: ROBE_L });
    plaque(
      b,
      [
        [-0.13, 0],
        [-0.05, 0.02],
        [0, -0.02],
        [0.05, 0.02],
        [0.13, 0],
        [0.07, -0.2],
        [0, -0.3],
        [-0.07, -0.2]
      ],
      0.02,
      { p: [0, 1.42, -0.16], r: [-0.1, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.11, -0.01],
        [-0.045, 0.008],
        [0, -0.03],
        [0.045, 0.008],
        [0.11, -0.01],
        [0.058, -0.19],
        [0, -0.275],
        [-0.058, -0.19]
      ],
      0.02,
      { p: [0, 1.42, -0.17], r: [-0.1, 0, 0], c: CREME }
    );
    const A1 = 2.78;
    const chaleF = (u, v) => {
      const a = (u - 0.5) * 2 * A1,
        devant = Math.pow(Math.abs(a) / A1, 5),
        r = 0.13 + 0.245 * (1 - Math.pow(1 - v, 2)),
        y = 1.565 - 0.27 * Math.pow(v, 1.2) - 0.22 * devant * v + 0.02 * Math.cos(u * PI * 12) * v * v;
      return [Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.8 + 0.01];
    };
    b.add(nappe(chaleF, 14, 3, false), { c: K.shade(CHALE, 0.82), c2: CHALE, jit: 0.04 });
    b.add(nappe(chaleF, 14, 3, true), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(K.oct(0.03), { p: [0, 1.5, -0.13], s: [1, 1.2, 0.6], c: OR, ch: 's' });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.54, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, {
        p: [sd * 0.057, HY + 0.012, -0.163],
        r: 0.042,
        rot: [0, PI - sd * 0.22, 0],
        iris: K.mix(E.deep, 0x101820, 0.3)
      });
      b.add(K.box(0.05, 0.01, 0.014), {
        p: [sd * 0.062, HY + 0.075, -0.158],
        r: [0, -sd * 0.2, sd * 0.16],
        c: K.shade(CHEV, 0.8),
        jit: 0
      });
      b.add(K.cone(0.012, 0.04, 3), {
        p: [sd * 0.098, HY + 0.04, -0.15],
        r: [0, 0, -sd * 1.0],
        c: 0x241812,
        jit: 0
      });
      b.add(K.sph(0.026, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xf3a08e,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.016, 0.036, 4), { p: [0, HY - 0.022, -0.194], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.9) });
    b.add(K.torus(0.03, 0.008, 3, 6, PI), { p: [0, HY - 0.058, -0.165], r: [-0.25, 0, PI], c: 0xa0383a, jit: 0 });
    b.add(K.ico(0.178, 1), { p: [0, HY + 0.03, 0.035], s: [1.05, 1.03, 1.08], c: CHEV, c2: CHEV_L });
    b.sym(sd => {
      b.add(
        K.tube(
          K.curve(
            [
              [sd * 0.01, HY + 0.165, -0.1],
              [sd * 0.08, HY + 0.13, -0.158],
              [sd * 0.135, HY + 0.06, -0.16],
              [sd * 0.16, HY - 0.03, -0.13]
            ],
            5
          ),
          [0.04, 0.045, 0.042, 0.035, 0.026, 0.014],
          5
        ),
        { c: CHEV, c2: CHEV_L }
      );
      const L = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        L.push([sd * (0.16 + 0.03 * t + 0.025 * Math.sin(t * PI * 2.5)), HY - 0.02 - 0.42 * t, -0.07 - 0.07 * t]);
      }
      b.add(K.tube(L, [0.045, 0.05, 0.048, 0.045, 0.04, 0.03, 0], 5), { c: CHEV, c2: CHEV_L });
    });
    for (let i = 0; i < 4; i++) {
      const x0 = (i - 1.5) * 0.07,
        L = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        L.push([
          x0 * (1 + 0.8 * t) + 0.035 * Math.sin(t * PI * 2.6 + i * 1.3),
          HY + 0.06 - (0.6 + 0.05 * (i % 2)) * t,
          0.1 + 0.19 * Math.sin(t * PI * 0.75) - 0.03 * t
        ]);
      }
      b.add(K.tube(L, [0.085, 0.1, 0.092, 0.078, 0.05, 0], 5), { c: CHEV, c2: CHEV_L });
    }
    b.group({ p: [0, HY + 0.1, 0.0], r: [-0.12, 0, 0] }, b =>
      b.group({ r: [0, PI * 0.1, 0] }, b =>
        b.add(K.torus(0.17, 0.011, 3, 8, PI * 0.8), { r: [-PI / 2, 0, 0], s: [1.04, 1, 1], c: OR, ch: 's' })
      )
    );
    b.add(K.oct(0.028), { p: [0, HY + 0.125, -0.182], s: [0.85, 1.35, 0.6], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
    b.sym(sd =>
      b.add(K.cone(0.016, 0.05, 4), { p: [sd * 0.05, HY + 0.13, -0.17], r: [-0.3, 0, -sd * 0.35], c: OR, ch: 's' })
    );
    const bras = (a, sd) => {
      const S = [sd * 0.26, 1.46, 0],
        C = arme ? [sd * 0.315, 1.15, 0] : [sd * 0.36, 1.17, 0.0],
        W = arme ? [sd * 0.31, 0.98, -0.01] : [sd * 0.42, 1.04, -0.16],
        H = arme ? [sd * 0.3, 0.9, -0.01] : [sd * 0.44, 1.01, -0.225],
        rw = vise(W, C),
        L = Math.hypot(C[0] - W[0], C[1] - W[1], C[2] - W[2]);
      a.add(K.tube([S, [sd * 0.33, 1.32, 0.005], C], [0.06, 0.07, 0.06], 6), { c: ROBE, c2: ROBE_L });
      const M = [(W[0] + C[0]) / 2, (W[1] + C[1]) / 2, (W[2] + C[2]) / 2];
      a.add(K.cyl(0.062, 0.125, L * 1.05, 7, { open: true }), { p: M, r: rw, c: ROBE_D, c2: ROBE });
      a.add(
        K.lathe(
          [
            [0.058, L * 0.52],
            [0.118, -L * 0.52]
          ],
          7
        ),
        { p: M, r: rw, c: CREME, c2: CREME_D }
      );
      a.group(
        { p: [M[0] + (W[0] - C[0]) * 0.52, M[1] + (W[1] - C[1]) * 0.52, M[2] + (W[2] - C[2]) * 0.52], r: rw },
        a => a.add(K.cyl(0.128, 0.128, 0.022, 7, { open: true }), { c: OR, ch: 's' })
      );
      a.add(K.tube([C, W], [0.045, 0.04], 5), { c: K.shade(PEAU, 0.92) });
      a.add(K.cyl(0.046, 0.046, 0.022, 6, { open: true }), { p: W, r: rw, c: OR, ch: 's' });
      a.add(K.ico(0.066, 1), { p: H, r: rw, s: arme ? [0.85, 1, 1] : [0.95, 0.85, 0.75], c: PEAU });
      a.add(K.cone(0.022, 0.06, 4), {
        p: [H[0] - sd * 0.055, H[1] + 0.01, H[2] - 0.01],
        r: [rw[0], 0, sd * 0.9],
        c: PEAU
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const magie = (f, sd) => {
      const x = sd * 0.445;
      SH.motif(f, ELK, { p: [x, 1.07, -0.235], r: [0, sd * 0.5, 0], s: 0.36 });
      [
        [0.06, 0.25, 0.02, 0.016],
        [-0.05, 0.31, -0.02, 0.012],
        [0.02, 0.37, 0.03, 0.01]
      ].forEach(q => f.add(K.oct(q[3]), { p: [x + sd * q[0], 1.07 + q[1], -0.235 + q[2]], c: LUEUR, ch: 'g', jit: 0 }));
    };
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      magie(mL, -1);
      magie(mR, 1);
      parts.push(
        {
          name: 'magL',
          b: mL,
          parent: 'armL',
          pivot: [-0.445, 1.07, -0.235],
          anim: [{ k: 'pos', axis: 'y', amp: 0.025, sp: 3 }]
        },
        {
          name: 'magR',
          b: mR,
          parent: 'armR',
          pivot: [0.445, 1.07, -0.235],
          anim: [{ k: 'pos', axis: 'y', amp: 0.025, sp: 3, ph: 1.5 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 0.4,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    BRONZE = PAL.bronze,
    BRONZE_L = PAL.bronzeL,
    CUIR_REF = 0x8a5a3c,
    PEAU = PAL.skin,
    HY = 1.67;
  let CUIR, CUIR_L, CUIR_D, ELK, E, MANT, MANT_D, MANT_L, DOUBL, CHEMISE, PANT, CHEV, FOUL, FOUL_D;
  const plafond = (c, L) => {
    const q = K.mix(c, c, 0),
      l = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
    return l > L ? K.shade(q, L / l) : q;
  };
  const palZephyr = el => {
    ELK = K.EL[el] ? el : 'vent';
    E = K.EL[ELK];
    MANT = K.mix(E.main, E.dark, 0.45);
    MANT_D = K.mix(E.dark, E.deep, 0.3);
    MANT_L = E.main;
    DOUBL = plafond(K.mix(0xe8dcc4, E.light, 0.3), 0.8);
    CHEMISE = plafond(K.mix(0xf0e6d0, E.light, 0.15), 0.82);
    PANT = K.mix(0x5a4a3c, E.deep, 0.35);
    CHEV = K.mix(E.main, E.light, 0.35);
    FOUL = plafond(E.light, 0.84);
    FOUL_D = K.mix(E.main, E.light, 0.4);
    const q = K.rgb(CUIR_REF);
    const proche = Math.hypot(MANT[0] - q[0], MANT[1] - q[1], MANT[2] - q[2]) < 0.3;
    CUIR = proche ? 0x33241c : 0x6b4030;
    CUIR_L = proche ? 0x4e382c : 0x93603e;
    CUIR_D = proche ? 0x1f140e : 0x46291e;
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const nappe2 = (b, f, nu, nv, o1, o2) => {
    b.add(nappe(f, nu, nv, false), o1);
    b.add(nappe(f, nu, nv, true), o2);
  };
  const vise = (A, B) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      l = Math.hypot(d[0], d[1], d[2]) || 1;
    return [Math.atan2(d[2] / l, d[1] / l), 0, -Math.asin(d[0] / l)];
  };
  MODELS['hero.zephyr'] = ctx => {
    palZephyr(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2621),
      aL = K.make(2622),
      aR = K.make(2623),
      mR = K.make(2624);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.12, 0.09, 0.27, 0.85, 0.7), { p: [x, 0.045, -0.04], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.066, 0.074, 0.42, 6), { p: [x, 0.29, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.088, 0.076, 0.08, 6), { p: [x, 0.52, 0], c: CUIR_L });
      b.add(K.cyl(0.076, 0.068, 0.3, 6), { p: [x, 0.69, 0], c: PANT });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.19, 0.17, 0.2, 8), { p: [0, 0.9, 0], s: [1, 1, 0.8], c: PANT });
    b.add(K.cyl(0.198, 0.2, 0.06, 8, { open: true }), { p: [0, 1.03, 0], s: [1, 1, 0.8], c: CUIR_D });
    b.add(K.box(0.06, 0.05, 0.02), { p: [0, 1.03, -0.163], c: OR, ch: 's' });
    b.group({ p: [0.215, 0.92, -0.06], r: [0.15, 0, 0.45] }, b => {
      b.add(K.cyl(0.032, 0.032, 0.13, 6), { p: [0, 0.06, 0], c: BRONZE, c2: BRONZE_L, ch: 's' });
      b.add(K.cyl(0.027, 0.027, 0.1, 6), { p: [0, -0.05, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.023, 0.023, 0.07, 6), { p: [0, -0.13, 0], c: BRONZE, ch: 's' });
      b.add(K.cyl(0.036, 0.034, 0.02, 6), { p: [0, 0.13, 0], c: CUIR_D });
    });
    const panF = sd => (u, v) => {
      const a = sd * (0.05 + 2.3 * u),
        dos = Math.max(0, Math.cos(a)),
        r = 0.21 + 0.13 * v,
        y = 1.04 - v * (0.66 + 0.1 * Math.pow(dos, 3)) + 0.04 * v * v * dos;
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.82 + 0.24 * Math.pow(v, 1.6) * dos];
    };
    b.add(nappe(panF(1), 8, 4, false), { c: MANT_D, c2: MANT, jit: 0.04 });
    b.add(nappe(panF(1), 8, 4, true), { c: K.shade(DOUBL, 0.8), c2: DOUBL, jit: 0.04 });
    b.add(nappe(panF(-1), 8, 4, true), { c: MANT_D, c2: MANT, jit: 0.04 });
    b.add(nappe(panF(-1), 8, 4, false), { c: K.shade(DOUBL, 0.8), c2: DOUBL, jit: 0.04 });
    b.sym(sd => {
      const L = [];
      for (let k = 0; k <= 4; k++) L.push(panF(sd)(1, k / 4));
      for (let k = 7; k >= 0; k--) L.push(panF(sd)(k / 8, 1));
      b.add(K.tube(L, 0.012, 3), { c: OR, ch: 's', jit: 0 });
    });
    b.add(K.cyl(0.232, 0.19, 0.44, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: MANT, c2: K.mix(MANT, MANT_L, 0.3) });
    plaque(
      b,
      [
        [-0.1, 0],
        [0.1, 0],
        [0.06, -0.2],
        [0.035, -0.4],
        [-0.035, -0.4],
        [-0.06, -0.2]
      ],
      0.02,
      { p: [0, 1.45, -0.16], r: [-0.12, 0, 0], c: CHEMISE }
    );
    b.sym(sd => {
      plaque(
        b,
        [
          [sd * 0.1, 0],
          [sd * 0.16, -0.02],
          [sd * 0.07, -0.2],
          [sd * 0.04, -0.4],
          [sd * 0.025, -0.4],
          [sd * 0.05, -0.2]
        ],
        0.02,
        { p: [0, 1.45, -0.168], r: [-0.12, 0, 0], c: MANT_D }
      );
      [1.32, 1.2].forEach(y =>
        b.add(K.oct(0.014), { p: [sd * 0.075, y, -0.192 + (1.45 - y) * 0.11], c: OR, ch: 's', jit: 0 })
      );
    });
    b.add(K.box(0.05, 0.62, 0.02), { p: [-0.02, 1.25, -0.178], r: [-0.08, 0, -0.62], c: CUIR, c2: CUIR_L });
    b.add(K.box(0.05, 0.03, 0.026), { p: [0.07, 1.37, -0.19], r: [-0.08, 0, -0.62], c: OR, ch: 's' });
    b.group({ p: [-0.27, 1.47, 0], r: [0, 0, 0.35] }, b => {
      b.add(K.dome(0.115, 7, 2), { s: [1, 0.6, 1.05], c: CUIR, c2: CUIR_L });
      b.add(K.cyl(0.117, 0.12, 0.022, 7, { open: true }), { s: [1, 1, 1.05], c: OR, ch: 's' });
      b.add(K.box(0.02, 0.03, 0.2), { p: [0.02, 0.045, 0], c: CUIR_D });
    });
    b.group({ p: [0.06, 1.24, 0.215], r: [0.18, 0, -0.42] }, b => {
      b.add(K.cyl(0.075, 0.06, 0.56, 6), { c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.08, 0.08, 0.035, 6, { open: true }), { p: [0, 0.26, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.066, 0.066, 0.03, 6, { open: true }), { p: [0, -0.2, 0], c: OR, ch: 's' });
      [
        [-0.03, 0.02, 0.36],
        [0.025, -0.025, 0.4],
        [0.03, 0.03, 0.33],
        [-0.02, -0.03, 0.43]
      ].forEach((q, i) => {
        b.add(K.cyl(0.007, 0.007, 0.16, 3), { p: [q[0], q[2] - 0.06, q[1]], c: PAL.woodL });
        b.add(K.cone(0.03, 0.1, 3), {
          p: [q[0], q[2] + 0.06, q[1]],
          s: [1, 1, 0.3],
          r: [0, i * 0.8, 0],
          c: i % 2 ? FOUL_D : MANT_L,
          c2: FOUL,
          jit: 0
        });
      });
    });
    nappe2(
      b,
      (u, v) => {
        const a = (u - 0.5) * 4.2,
          r = 0.15 + 0.035 * v;
        return [Math.sin(a) * r, 1.46 + 0.14 * v, Math.cos(a) * r * 0.85 + 0.01];
      },
      10,
      1,
      { c: MANT_D, c2: MANT, jit: 0.04 },
      { c: K.shade(MANT_D, 0.9), jit: 0.04 }
    );
    b.add(K.torus(0.095, 0.038, 5, 8), {
      p: [0, 1.5, -0.005],
      r: [PI / 2, 0, 0],
      s: [1, 0.85, 1],
      c: FOUL_D,
      c2: FOUL
    });
    b.add(K.oct(0.04), { p: [-0.06, 1.46, -0.105], s: [1, 0.8, 0.7], c: FOUL });
    const panFoul = (x0, y0, z0, dx, dy, dz, w, ond) => (u, v) => {
      const l = w * (1 - 0.65 * v);
      return [
        x0 + dx * v + 0.03 * Math.sin(v * PI * 2 + ond),
        y0 + dy * v + (u - 0.5) * l + 0.03 * Math.sin(v * PI * 3 + ond),
        z0 + dz * v
      ];
    };
    nappe2(b, panFoul(-0.06, 1.47, 0.08, -0.12, -0.12, 0.5, 0.1, 0), 1, 6, { c: FOUL_D, c2: FOUL }, { c: FOUL_D });
    nappe2(b, panFoul(-0.07, 1.43, -0.11, -0.05, -0.22, -0.03, 0.07, 1), 1, 3, { c: FOUL_D, c2: FOUL }, { c: FOUL_D });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.54, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, { p: [sd * 0.057, HY + 0.012, -0.163], r: 0.041, rot: [0, PI - sd * 0.22, 0], iris: 0x2a1c12 });
      b.add(K.box(0.056, 0.016, 0.016), {
        p: [sd * 0.06, HY + 0.07 + (sd > 0 ? 0.008 : 0), -0.16],
        r: [0, -sd * 0.2, sd * (sd > 0 ? 0.18 : -0.06)],
        c: K.shade(CUIR_D, 0.9),
        jit: 0
      });
      b.add(K.sph(0.024, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xe8907a,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.019, 0.042, 4), { p: [0, HY - 0.022, -0.196], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
    b.add(K.torus(0.032, 0.008, 3, 6, PI), {
      p: [0.008, HY - 0.06, -0.165],
      r: [-0.25, 0, PI - 0.18],
      c: 0x7a2a1a,
      jit: 0
    });
    b.add(K.ico(0.168, 1), { p: [0, HY + 0.02, 0.04], s: [1.02, 0.95, 1.05], c: K.shade(CHEV, 0.8), c2: CHEV });
    [
      [-0.145, 0.0, -0.02, 2.0, -0.5, 0.13],
      [0.145, 0.0, -0.02, 2.0, 0.5, 0.13],
      [-0.1, 0.0, 0.11, 2.2, -0.35, 0.16],
      [0.1, 0.0, 0.11, 2.2, 0.35, 0.16],
      [0.0, 0.02, 0.15, 2.0, 0, 0.17],
      [-0.075, 0.115, -0.15, 0.55, 0.9, 0.08]
    ].forEach(q =>
      b.add(K.cone(0.05, q[5], 4), {
        p: [q[0], HY + q[1], q[2]],
        r: [q[3], 0, q[4]],
        s: [1, 1, 0.45],
        c: K.shade(CHEV, 0.85),
        c2: CHEV
      })
    );
    b.group({ p: [0, HY + 0.075, 0.0], r: [-0.08, 0, 0.06] }, b => {
      b.add(
        K.lathe(
          [
            [0.17, 0],
            [0.165, 0.06],
            [0.145, 0.12],
            [0.1, 0.158],
            [0, 0.168]
          ],
          8
        ),
        { c: MANT_D, c2: MANT }
      );
      b.add(K.cyl(0.172, 0.172, 0.04, 8, { open: true }), { p: [0, 0.03, 0], c: CUIR });
      const bordF = (u, v) => {
        const a = u * PI * 2,
          r = 0.155 + 0.15 * v,
          g = Math.max(0, -Math.sin(a));
        return [Math.sin(a) * r, 0.005 + 0.11 * g * g * v - 0.02 * v * v * (1 - g), Math.cos(a) * r];
      };
      nappe2(b, bordF, 14, 1, { c: MANT_D, c2: MANT }, { c: K.shade(MANT_D, 0.85) });
      const BORD = [];
      for (let k = 0; k <= 14; k++) BORD.push(bordF(k / 14, 1));
      b.add(K.tube(BORD, 0.011, 3, { open: true }), { c: OR, ch: 's', jit: 0 });
      b.sym(sd =>
        b.group({ p: [sd * 0.052, 0.045, -0.162], r: [-PI / 2 + 0.35, 0, 0] }, b => {
          b.add(K.cyl(0.04, 0.042, 0.035, 7), { c: BRONZE, c2: BRONZE_L, ch: 's' });
          b.add(K.dome(0.031, 7, 2), { p: [0, 0.017, 0], c: E.light, c2: E.glow, ch: 's', jit: 0 });
        })
      );
      b.add(K.box(0.03, 0.016, 0.014), { p: [0, 0.045, -0.17], c: BRONZE, ch: 's' });
      b.group({ p: [-0.16, 0.05, 0.03], r: [0, 0.25, 0], s: [0.32, 1, 1] }, b => {
        b.add(
          K.tube(
            K.curve(
              [
                [0, 0, 0],
                [-0.02, 0.15, 0.04],
                [0, 0.32, 0.12],
                [0.02, 0.44, 0.26],
                [0.03, 0.48, 0.4]
              ],
              7
            ),
            [0.015, 0.04, 0.05, 0.052, 0.048, 0.04, 0.026, 0.012, 0],
            5
          ),
          { c: MANT_L, c2: E.glow }
        );
        b.add(
          K.tube(
            K.curve(
              [
                [0.02, 0, 0.02],
                [0.0, 0.12, 0.1],
                [0.02, 0.22, 0.22]
              ],
              4
            ),
            [0.01, 0.03, 0.032, 0.02, 0],
            4
          ),
          { c: OR, ch: 's' }
        );
      });
    });
    const bras = (a, sd) => {
      const S = [sd * 0.27, 1.46, 0],
        C = arme ? [sd * 0.31, 1.15, 0] : [sd * 0.33, 1.17, 0.02],
        W = arme ? [sd * 0.31, 0.98, -0.01] : sd < 0 ? [sd * 0.35, 1.0, -0.07] : [sd * 0.37, 1.03, -0.15],
        H = arme ? [sd * 0.3, 0.9, -0.01] : sd < 0 ? [sd * 0.355, 0.935, -0.09] : [sd * 0.375, 1.0, -0.215],
        rw = vise(W, C),
        u = [(C[0] - W[0]) * 0.2, (C[1] - W[1]) * 0.2, (C[2] - W[2]) * 0.2];
      a.add(K.tube([S, [sd * 0.31, 1.32, 0.01], C], [0.07, 0.066, 0.06], 6), { c: MANT, c2: K.mix(MANT, MANT_L, 0.3) });
      a.add(K.tube([C, W], [0.06, 0.056], 6), { c: MANT });
      a.add(K.cyl(0.066, 0.078, 0.07, 6), { p: [W[0] + u[0], W[1] + u[1], W[2] + u[2]], r: rw, c: DOUBL });
      a.add(K.oct(0.013), {
        p: [W[0] + u[0] * 1.2 + sd * 0.075, W[1] + u[1] * 1.2, W[2] + u[2] * 1.2 - 0.01],
        c: OR,
        ch: 's',
        jit: 0
      });
      a.add(K.ico(0.07, 1), {
        p: H,
        r: rw,
        s: arme ? [0.85, 1, 1] : [0.9, 1.05, 0.8],
        c: CUIR_L,
        c2: K.mix(CUIR_L, PEAU, 0.2)
      });
      a.add(K.cone(0.023, 0.062, 4), {
        p: [H[0] - sd * 0.058, H[1] + 0.01, H[2] - 0.01],
        r: [rw[0], 0, sd * 0.9],
        c: CUIR_L
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    if (!arme)
      aL.group({ p: [-0.36, 0.95, -0.1], r: [0, -0.9, 0.06] }, b => {
        const A = [
          [0, -0.68, 0.03],
          [0, -0.6, -0.03],
          [0, -0.42, -0.075],
          [0, -0.2, -0.065],
          [0, 0, -0.035],
          [0, 0.2, -0.065],
          [0, 0.42, -0.075],
          [0, 0.6, -0.03],
          [0, 0.68, 0.03]
        ];
        b.add(
          K.tube(
            K.curve(A, 12),
            [0.01, 0.016, 0.02, 0.024, 0.027, 0.03, 0.03, 0.03, 0.027, 0.024, 0.02, 0.016, 0.01],
            5
          ),
          {
            c: PAL.woodD,
            c2: PAL.wood
          }
        );
        b.add(K.cyl(0.034, 0.034, 0.12, 6), { p: [0, 0, -0.035], c: MANT_D, c2: MANT });
        [1, -1].forEach(s =>
          b.add(K.cone(0.018, 0.06, 4), { p: [0, s * 0.69, 0.035], r: [s > 0 ? 0.5 : PI - 0.5, 0, 0], c: OR, ch: 's' })
        );
        b.add(K.cyl(0.004, 0.004, 1.34, 3), { p: [0, 0, 0.03], c: DOUBL });
      });
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      SH.motif(mR, ELK, { p: [0.375, 1.05, -0.215], r: [0, 0.5, 0], s: 0.4 });
      [
        [0.05, 0.3, 0.02, 0.016],
        [-0.04, 0.37, -0.02, 0.012]
      ].forEach(q =>
        mR.add(K.oct(q[3]), { p: [0.375 + q[0], 1.05 + q[1], -0.215 + q[2]], c: E.glow, ch: 'g', jit: 0 })
      );
      parts.push({
        name: 'magR',
        b: mR,
        parent: 'armR',
        pivot: [0.375, 1.05, -0.215],
        anim: [{ k: 'rot', axis: 'y', sp: 2.5, spin: true }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.4,
      jambes,
      pas: 0.75,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const ZC = {
    a: { skin: 0x96a67e, skinD: 0x6c7c5a, shirt: 0x4f7f8e, shirtD: 0x33596a, pants: 0x4c3e31, shoe: 0x2a2420, hair: 0x2c241c },
    b: { skin: 0xa9ad8c, skinD: 0x7c8165, shirt: 0xc4bca6, shirtD: 0x8f8876, pants: 0x3d5679, shoe: 0x30302c, hair: 0x6a5236 },
    c: { skin: 0x8f9d7a, skinD: 0x66735a, shirt: 0xb0443a, shirtD: 0x77302a, pants: 0x2c2d32, shoe: 0xd9d5cc, hair: 0x1e1a16 },
    d: { skin: 0x86966f, skinD: 0x5e6b4f, shirt: 0xc77d31, shirtD: 0x8d5822, pants: 0xc77d31, shoe: 0x3a2c20, hair: 0x3a3530 },
    e: { skin: 0x93a37c, skinD: 0x6a785a, shirt: 0xdcf524, shirtD: 0xa2bc12, pants: 0x24272d, shoe: 0xff6526, hair: 0x2a221a },
    f: {
      skin: 0x86966f,
      skinD: 0x5e6b4f,
      shirt: 0xff6a10,
      shirtD: 0xc04a06,
      pants: 0x2b3950,
      shoe: 0x6b4a2a,
      hair: 0x3a3530,
      sleeve: 0x56606c
    },
    g: { skin: 0x96a67e, skinD: 0x6c7c5a, shirt: 0x45404e, shirtD: 0x28262e, pants: 0x4c4036, shoe: 0x1e1c1a, hair: 0x16161a },
    h: { skin: 0xe8ecdc, skinD: 0xbcc3b2, shirt: 0xc8eee8, shirtD: 0x94bdb8, pants: 0xe8ecdc, shoe: 0x9aa194, hair: 0x3a3530 }
  };
  const BLOOD = 0x7a1616,
    BLOODD = 0x4a0c0c,
    EYE = 0xf2e47c,
    MOUTH = 0x2e0808;
  const REFL = 0xf4f8ee,
    HELM = 0xffd21c,
    GLOVE = 0x9c7a48,
    BAR = 0xc4221a,
    SACK = 0x5cb24a,
    SACKD = 0x2a6626,
    BILL = 0xd2f0b8,
    BILLD = 0x8cc47a,
    GOLD = 0xffc83a;
  const ZPOSE = {
    w0: { lL: -0.5, lR: 0.38, kL: 0.12, kR: 0.55, aL: -1.12, aR: -1.48, hu: 0.3, hd: 0.12 },
    w1: { lL: 0, lR: 0, kL: 0.18, kR: 0.18, aL: -1.3, aR: -1.32, hu: 0.32, hd: 0.18 },
    w2: { lL: 0.38, lR: -0.5, kL: 0.55, kR: 0.12, aL: -1.48, aR: -1.12, hu: 0.3, hd: 0.12 },
    c0: { lL: -1.15, lR: 0.15, kL: 1.7, kR: 0.35, aL: -2.95, aR: -2.2, hu: 0.06, hd: -0.25 },
    c1: { lL: 0.15, lR: -1.15, kL: 0.35, kR: 1.7, aL: -2.2, aR: -2.95, hu: 0.06, hd: -0.25 },
    lie: { lL: 0.12, lR: -0.18, kL: 0.15, kR: 0.1, aL: -2.75, aR: -2.55, hu: 0, hd: 0.7 }
  };
  const ZRUN = {
    w0: { lL: -0.9, lR: 0.62, kL: 0.35, kR: 1.15, aL: 0.75, aR: -1, hu: 0.55, hd: -0.35, y: 0.8 },
    w1: { lL: -0.15, lR: 0.05, kL: 1.25, kR: 0.3, aL: 0.1, aR: -0.25, hu: 0.55, hd: -0.35, y: 0.88 },
    w2: { lL: 0.62, lR: -0.9, kL: 1.15, kR: 0.35, aL: -1, aR: 0.75, hu: 0.55, hd: -0.35, y: 0.8 }
  };
  const ZK = 'abcdefgh';
  const zq = (b, x0, y0, x1, y1, z, c) =>
    b.add(
      K.face(
        [
          [x0, y0, z],
          [x1, y0, z],
          [x1, y1, z],
          [x0, y1, z]
        ],
        { dbl: true }
      ),
      { c, ch: 'g', jit: 0 }
    );
  const zombie = (kind, pose) => {
    const C = ZC[kind],
      run = kind === 'e' && ZRUN[pose],
      P = run || ZPOSE[pose],
      b = K.make(301 + ZK.indexOf(kind) * 13 + Object.keys(ZPOSE).indexOf(pose)),
      big = kind === 'd',
      thin = kind === 'c',
      spr = kind === 'e',
      cas = kind === 'f',
      por = kind === 'g',
      hur = kind === 'h',
      W = big ? 1.3 : thin ? 0.88 : spr ? 0.82 : cas ? 1.22 : hur ? 0.92 : 1,
      hipY = run ? run.y : 0.9,
      hd = P.hd + (hur && pose !== 'lie' ? -0.42 : 0),
      spread = hur ? 0.5 : 0.1,
      armK = hur ? 0.75 : 1;
    b.sym(s => {
      const l = s < 0 ? P.lL : P.lR,
        k = s < 0 ? P.kL : P.kR;
      b.group({ p: [s * 0.105 * W, hipY, 0], r: [l, 0, s * 0.04] }, b => {
        b.add(K.box(0.17 * W, 0.46, 0.19 * W, 0.9, 0.92), { p: [0, -0.23, 0], c: K.shade(C.pants, 0.9), c2: C.pants });
        b.group({ p: [0, -0.44, 0], r: [k, 0, 0] }, b => {
          b.add(K.box(0.14 * W, 0.44, 0.15 * W, 1.08, 1), { p: [0, -0.22, 0], c: K.shade(C.pants, 0.8), c2: C.pants });
          if (kind === 'b' && s > 0) b.add(K.box(0.15 * W, 0.12, 0.16 * W), { p: [0, -0.12, 0], c: C.skinD }); // jean déchiré au genou
          if (spr) {
            b.add(K.box(0.15, 0.1, 0.29, 1, 0.85), { p: [0, -0.45, 0.05], c: C.shoe });
            b.add(K.box(0.155, 0.035, 0.3), { p: [0, -0.5, 0.05], c: REFL });
          } // baskets orange, semelle blanche
          else b.add(K.box(0.13 * W, 0.09, 0.25 * W, 1, 0.85), { p: [0, -0.46, 0.045], c: C.shoe });
        });
      });
    });
    if (hur) b.add(K.box(0.44 * W, 0.4, 0.3 * W, 0.9, 0.92), { p: [0, hipY - 0.12, -0.01], c: C.shirtD, c2: C.shirt });
    b.group({ p: [0, hipY, 0], r: [P.hu, 0, 0] }, b => {
      b.add(K.box(0.36 * W, 0.18, 0.22 * W), { p: [0, 0.06, 0], c: big ? C.pants : hur ? C.shirtD : PAL.black }); // ceinture
      if (big) {
        b.add(K.box(0.46 * W, 0.52, 0.27 * W, 1.1, 1.02), { p: [0, 0.38, 0], c: C.skinD, c2: C.skin }); // torse nu
        b.add(K.ico(0.25, 0), { p: [0, 0.27, 0.1], s: [1.25, 1, 1], c: C.skin }); // ventre
        b.add(K.box(0.46 * W, 0.3, 0.28 * W), { p: [0, 0.17, 0], c: K.shade(C.pants, 0.9), c2: C.pants }); // bavette du bleu de travail
        b.sym(s => b.add(K.box(0.06, 0.48, 0.02), { p: [s * 0.14, 0.42, 0.15], r: [0.12, 0, 0], c: C.pants })); // bretelles
        b.add(K.box(0.2, 0.14, 0.02), { p: [-0.08, 0.5, 0.16], c: BLOOD });
      } else {
        b.add(K.box(0.43 * W, 0.52, 0.25 * W, 1.1, 1.05), { p: [0, 0.38, 0], c: C.shirtD, c2: C.shirt });
        b.add(K.box(0.15, 0.12, 0.02), { p: [0.09, 0.44, 0.13 * W], r: [0, 0, 0.35], c: C.skinD }); // déchirure
        b.add(K.box(0.13, 0.2, 0.02), { p: [-0.1, 0.26, 0.13 * W], r: [0, 0, -0.2], c: BLOOD });
        b.add(K.box(0.09, 0.07, 0.02), { p: [-0.05, 0.13, 0.13 * W], c: BLOODD });
        if (thin) b.add(K.box(0.3, 0.22, 0.12), { p: [0, 0.6, -0.14], r: [-0.3, 0, 0], c: C.shirtD }); // capuche rabattue
        if (spr) b.add(K.box(0.46 * W + 0.014, 0.055, 0.26 * W + 0.014, 1.04, 1.02), { p: [0, 0.44, 0], c: REFL, jit: 0 });
        if (cas)
          for (const y of [0.25, 0.46])
            b.add(K.box(0.45 * W * (1 + (0.1 * (y - 0.12)) / 0.52) + 0.016, 0.05, 0.26 * W + 0.016), { p: [0, y, 0], c: REFL, jit: 0 });
        if (por) {
          b.sym(s => b.add(K.box(0.06, 0.46, 0.03), { p: [s * 0.12, 0.4, 0.135], r: [0.06, 0, 0], c: 0x3a2a1c }));
          b.group({ p: [0, 0.42, -0.43], r: [-0.16, 0, 0], s: 1.18 }, b => {
            b.add(
              K.lathe(
                [
                  [0, -0.3],
                  [0.26, -0.21],
                  [0.3, 0.0],
                  [0.22, 0.22],
                  [0.07, 0.3],
                  [0.12, 0.37]
                ],
                6,
                { capT: true }
              ),
              { c: SACKD, c2: SACK }
            );
            b.add(K.cyl(0.085, 0.085, 0.05, 6), { p: [0, 0.3, 0], c: 0x5a3e22 });
            for (const q of [
              [-0.05, 0.43, 0.03, -0.4],
              [0.05, 0.45, -0.02, 0.3],
              [0, 0.46, 0.05, 0.05]
            ])
              b.add(
                K.face(
                  [
                    [-0.075, -0.1, 0],
                    [0.075, -0.1, 0],
                    [0.075, 0.1, 0],
                    [-0.075, 0.1, 0]
                  ],
                  { dbl: true }
                ),
                { p: [q[0], q[1], q[2]], r: [-0.25, q[3] * 2, q[3]], c: BILLD, c2: BILL, jit: 0 }
              ); // billets qui dépassent
            b.add(K.oct(0.05), { p: [0.08, 0.4, 0.03], c: GOLD, ch: 'g', jit: 0 });
            b.add(K.oct(0.045), { p: [-0.07, 0.39, -0.04], c: GOLD, ch: 'g', jit: 0 });
            const z = -0.312,
              X = u => -u * 1.25,
              Y = v => v * 1.2;
            zq(b, X(-0.075), Y(0.075), X(0.075), Y(0.11), z, GOLD);
            zq(b, X(-0.075), 0, X(-0.04), Y(0.11), z, GOLD);
            zq(b, X(-0.075), Y(-0.018), X(0.075), Y(0.018), z, GOLD);
            zq(b, X(0.04), Y(-0.11), X(0.075), 0, z, GOLD);
            zq(b, X(-0.075), Y(-0.11), X(0.075), Y(-0.075), z, GOLD);
            zq(b, X(-0.013), -0.17, X(0.013), 0.17, z - 0.003, GOLD);
          });
        }
      }
      b.group({ p: [0, 0.66, 0], r: [hd, 0, kind === 'a' ? 0.2 : kind === 'b' ? -0.14 : hur ? 0.22 : 0.06] }, b => {
        b.add(K.box(0.11 * W, 0.12, 0.11 * W), { p: [0, 0.03, 0], c: C.skinD });
        b.add(K.box(0.22, 0.25, 0.24, 0.88, 0.95), { p: [0, 0.2, 0.02], c: C.skinD, c2: C.skin });
        if (cas) {
          b.add(K.dome(0.16, 8, 3), { p: [0, 0.29, 0.0], s: [1, 0.95, 1.12], c: K.shade(HELM, 0.85), c2: HELM }); // casque de chantier jaune
          b.add(K.cyl(0.19, 0.2, 0.03, 8), { p: [0, 0.29, 0.02], s: [1, 1, 1.12], c: K.shade(HELM, 0.8) });
          b.add(K.box(0.04, 0.035, 0.34), { p: [0, 0.44, 0], c: HELM });
        } else if (por)
          b.add(K.box(0.25, 0.13, 0.27, 0.9, 0.88), { p: [0, 0.33, -0.01], c: C.hair }); // bonnet
        else if (!big && !hur) b.add(K.box(0.235, 0.07, 0.255, 0.92, 0.9), { p: [0, 0.32, -0.01], c: C.hair });
        if (hur) {
          b.add(K.box(0.17, 0.07, 0.08), { p: [0, 0.03, 0.09], r: [1, 0, 0], c: C.skinD });
          b.add(K.box(0.14, 0.13, 0.03), { p: [0, 0.1, 0.13], c: MOUTH, jit: 0 });
        } // bouche grande ouverte
        else {
          b.add(K.box(0.17, 0.06, 0.08), { p: [0, 0.075, 0.1], r: [0.45, 0, 0], c: C.skinD }); // mâchoire
          b.add(K.box(0.13, 0.06, 0.03), { p: [0, 0.12, 0.135], c: MOUTH, jit: 0 });
        }
        b.sym(e => b.add(K.box(0.05, 0.04, 0.02), { p: [e * 0.055, 0.22, 0.142], c: EYE, jit: 0 }));
        b.add(K.box(0.08, 0.06, 0.02), { p: [0.06, 0.29, 0.13], c: BLOOD });
      });
      b.sym(s => {
        const a = (s < 0 ? P.aL : P.aR) * armK;
        b.group({ p: [s * 0.27 * W, 0.56, 0], r: [a, 0, s * spread] }, b => {
          b.add(K.box(0.12 * W, 0.3, 0.13 * W, 0.95, 1), { p: [0, -0.14, 0], c: big ? C.skin : cas ? C.sleeve : C.shirt });
          const fore = b => {
            if (spr) {
              b.add(K.box(0.095 * W, 0.3, 0.1 * W, 0.85, 1), { p: [0, -0.43, 0], c: C.shirtD, c2: C.shirt });
              b.add(K.box(0.1 * W + 0.014, 0.045, 0.105 * W + 0.014), { p: [0, -0.38, 0], c: REFL, jit: 0 });
              b.add(K.box(0.1 * W, 0.11, 0.08 * W), { p: [0, -0.63, 0.01], c: C.skin });
              return;
            } // manche de la veste, bande, poing
            b.add(K.box(0.095 * W, 0.3, 0.1 * W, 0.85, 1), { p: [0, -0.43, 0], c: C.skinD, c2: C.skin });
            if (cas) {
              b.add(K.box(0.15, 0.19, 0.14, 0.9, 1), { p: [0, -0.65, 0.01], c: K.shade(GLOVE, 0.8), c2: GLOVE }); // gros gant
              if (s < 0) {
                b.add(K.box(0.05, 0.05, 0.86), { p: [0, -0.66, 0.2], c: BAR });
                b.add(K.box(0.05, 0.16, 0.05), { p: [0, -0.6, 0.62], r: [-0.5, 0, 0], c: BAR });
              }
              return;
            } // pied-de-biche
            if (por) {
              b.add(K.box(0.1 * W, 0.11, 0.08 * W), { p: [0, -0.63, 0.01], c: C.skin });
              return;
            }
            b.add(K.box(0.1 * W, 0.11, 0.06 * W), { p: [0, -0.63, 0.012], c: C.skin });
            if (hur && s > 0) b.add(K.box(0.1 * W + 0.012, 0.035, 0.105 * W + 0.012), { p: [0, -0.53, 0], c: 0xf2f2ea, jit: 0 }); // bracelet d'hôpital
            for (const q of [-0.03, 0, 0.03])
              b.add(K.box(0.018, 0.07, 0.018), { p: [q * W, -0.71, 0.02], r: [0.3, 0, 0], c: C.skinD, jit: 0 });
          };
          if (run) b.group({ p: [0, -0.28, 0], r: [-1.35, 0, 0] }, b => b.group({ p: [0, 0.28, 0] }, fore));
          else fore(b);
        });
      });
    });
    return b;
  };
  for (const k of ZK) for (const p in ZPOSE) MODELS['z.' + k + '.' + p] = () => zombie(k, p);
  MODELS['z.all'] = () => {
    const b = K.make(399);
    let x = 0;
    for (const k of ZK) {
      let z = 0;
      for (const p in ZPOSE) {
        b.use(zombie(k, p), { p: [x, 0, z] });
        z += 1.2;
      }
      x += 1.3;
    }
    return b;
  };

  const PL = 0xcdb592,
    PLD = 0xa58f6c,
    BASE = 0x7a6f63,
    LEDGE = 0xe2d7bf,
    GLASS = 0x27333d,
    FRAME = 0x5c5149,
    ROOF = 0x8b877e;
  const fp = (f, u, d) => {
    const n = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0]
    ][f];
    return [n[0] * (9 + d) - n[1] * u, n[1] * (9 + d) + n[0] * u];
  };
  const fr = f => [0, -PI / 2, PI, PI / 2][f]; // rotation qui tourne une pièce « face à +Z » vers l'extérieur de la façade f… (+Z vers −Z pour le nord)
  const INTC = [0xd8cfbd, 0xc9d6c4, 0xc8d2dc, 0xe0d0c0, 0xd6cbd8, 0xd0d8c8],
    PARQ = [0x9a6b44, 0xa77c52, 0x8e7a66, 0xb08a5c, 0x7f6650, 0x9c8a72];
  const boxOf = (b, o, c, c2, ch, shrink) => {
    const s = shrink || 0;
    b.add(K.box(o.x1 - o.x0 - s, o.y1 - o.y0, o.z1 - o.z0 - s), {
      p: [(o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, (o.z0 + o.z1) / 2],
      c,
      c2,
      ch: ch || 'm',
      jit: 0.03
    });
  };
  const meuble = (b, o) => {
    const cx = (o.x0 + o.x1) / 2,
      cz = (o.z0 + o.z1) / 2,
      y = o.y0,
      w = o.x1 - o.x0,
      d = o.z1 - o.z0,
      ry = w >= d ? 0 : PI / 2,
      L = Math.max(w, d),
      P = Math.min(w, d);
    b.group({ p: [cx, y, cz], r: [0, ry, 0] }, b => {
      const t = o.t;
      if (t === 'lit') {
        b.add(K.box(L, 0.32, P), { p: [0, 0.16, 0], c: 0x6b4a30 });
        b.add(K.box(L - 0.1, 0.16, P - 0.08), { p: [0, 0.4, 0], c: 0xe8e2d6 });
        b.add(K.box(L * 0.5, 0.08, P - 0.06), { p: [L * 0.2, 0.5, 0], c: 0x5a6f9a });
        b.add(K.box(0.35, 0.1, P * 0.6), { p: [-L / 2 + 0.25, 0.52, 0], c: 0xf4f0e8 });
        b.add(K.box(0.08, 0.9, P), { p: [-L / 2 + 0.04, 0.45, 0], c: 0x5a3e28 });
        b.add(K.box(0.5, 0.02, 0.4), { p: [L * 0.1, 0.49, 0.1], r: [0, 0.3, 0], c: 0x6e1414, jit: 0 });
      } else if (t === 'armoire') {
        b.add(K.box(L, 2, P), { p: [0, 1, 0], c: 0x7a5536, c2: 0x8f6640 });
        b.add(K.box(0.02, 1.8, P + 0.01), { p: [0, 1, 0], c: 0x4a3220 });
        for (const s of [-1, 1]) b.add(K.box(0.04, 0.12, 0.03), { p: [s * 0.08, 1.05, P / 2 + 0.01], c: 0xc9b07a, ch: 's' });
      } else if (t === 'canape') {
        b.add(K.box(L, 0.42, P), { p: [0, 0.21, 0], c: 0x5a4a6a });
        b.add(K.box(L, 0.5, 0.2), { p: [0, 0.55, -P / 2 + 0.1], c: 0x4e4060 });
        for (const s of [-1, 1]) b.add(K.box(0.18, 0.62, P), { p: [s * (L / 2 - 0.09), 0.31, 0], c: 0x4e4060 });
        b.add(K.box(0.5, 0.12, 0.4), { p: [-0.3, 0.48, 0.05], r: [0, 0.4, 0], c: 0xc9a24a });
      } else if (t === 'table_basse') {
        b.add(K.box(L, 0.06, P), { p: [0, 0.42, 0], c: 0x6b4a30 });
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) b.add(K.box(0.05, 0.4, 0.05), { p: [sx * (L / 2 - 0.06), 0.2, sz * (P / 2 - 0.06)], c: 0x4a3220 });
      } else if (t === 'meuble_tv') {
        b.add(K.box(L, 0.5, P), { p: [0, 0.25, 0], c: 0x3a2c22 });
        b.add(K.box(L * 0.85, 0.55, 0.06), { p: [0, 0.8, 0], c: 0x14181c, ch: 's' });
        b.add(K.box(L * 0.7, 0.42, 0.02), { p: [0, 0.8, 0.035], c: 0x1e2a33, jit: 0 });
      } else if (t === 'cuisine') {
        b.add(K.box(L, 0.86, P), { p: [0, 0.43, 0], c: 0xd8d2c6 });
        b.add(K.box(L + 0.02, 0.05, P + 0.02), { p: [0, 0.89, 0], c: 0x5a5550 });
        for (let k = -1; k <= 1; k++) b.add(K.box(0.02, 0.7, 0.02), { p: [(k * L) / 3, 0.45, P / 2 + 0.01], c: 0x8a8f94, ch: 's' });
        b.add(K.cyl(0.12, 0.12, 0.04, 8), { p: [-L / 4, 0.93, 0], c: 0x2a2c30 });
        b.add(K.box(0.25, 0.15, 0.2), { p: [L / 4, 0.98, 0], c: 0xb0b4b8, ch: 's' });
      } else if (t === 'table') {
        b.add(K.box(L, 0.05, P), { p: [0, 0.73, 0], c: 0x8f6640 });
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) b.add(K.box(0.05, 0.72, 0.05), { p: [sx * (L / 2 - 0.07), 0.36, sz * (P / 2 - 0.07)], c: 0x5a3e28 });
        for (const sx of [-1, 1]) {
          b.add(K.box(0.4, 0.05, 0.4), { p: [sx * (L / 2 + 0.1), 0.45, 0.3], r: [0, 0, sx * 0.9], c: 0x6b4a30 });
        }
        b.add(K.cyl(0.05, 0.05, 0.12, 6), { p: [0.2, 0.82, 0], c: 0xd8d8d0 });
      } else if (t === 'bureau') {
        b.add(K.box(L, 0.04, P), { p: [0, 0.74, 0], c: 0xd8d2c4 });
        for (const sx of [-1, 1]) b.add(K.box(0.05, 0.72, P - 0.1), { p: [sx * (L / 2 - 0.05), 0.36, 0], c: 0x6c7278, ch: 's' });
        b.add(K.box(0.55, 0.34, 0.04), { p: [0, 1.0, -P / 2 + 0.18], c: 0x1e2328, ch: 's' });
        b.add(K.box(0.5, 0.29, 0.01), { p: [0, 1.0, -P / 2 + 0.205], c: 0x3a5a78, ch: 'g', jit: 0 });
        b.add(K.box(0.4, 0.02, 0.14), { p: [0, 0.77, 0.05], c: 0x2a2c30 });
        b.add(K.box(0.46, 0.08, 0.46), { p: [0, 0.47, P / 2 + 0.1], c: 0x2e3238 });
        b.add(K.box(0.46, 0.5, 0.06), { p: [0, 0.75, P / 2 + 0.32], c: 0x2e3238 });
        b.add(K.cyl(0.03, 0.03, 0.42, 5), { p: [0, 0.22, P / 2 + 0.1], c: 0x6c7278, ch: 's' });
      } else if (t === 'plante') {
        b.add(K.cyl(0.22, 0.17, 0.42, 8), { p: [0, 0.21, 0], c: 0xb06a44, c2: 0xc27a50 });
        b.add(K.sph(0.36, 7, 5), { p: [0, 0.78, 0], s: [1, 1.25, 1], c: 0x3f7a3a, c2: 0x5a9a4a });
        b.add(K.sph(0.24, 6, 4), { p: [0.14, 1.08, -0.05], c: 0x4a8a40 });
      } else if (t === 'etagere') {
        b.add(K.box(L, o.y1 - o.y0, P), { p: [0, (o.y1 - o.y0) / 2, 0], c: 0x7a5536, c2: 0x8f6640 });
        for (let k = 1; k < 5; k++)
          for (let q = 0; q < Math.floor(L / 0.18); q++)
            b.add(K.box(0.07 + ((q * 37) % 5) * 0.01, 0.26, P * 0.7), {
              p: [-L / 2 + 0.12 + q * 0.17, k * 0.38 - 0.05, 0.02],
              c: [0x8a3a2a, 0x3a5a7a, 0x6a6a3a, 0xc9a24a, 0x4a3a5a][(q * 7 + k) % 5],
              jit: 0
            });
      } else if (t === 'banc') {
        b.add(K.box(L, 0.08, P), { p: [0, 0.44, 0], c: 0x8f6640 });
        for (const sx of [-1, 1]) b.add(K.box(0.06, 0.42, P - 0.06), { p: [sx * (L / 2 - 0.1), 0.21, 0], c: 0x3a3f45, ch: 's' });
      } else if (t === 'frigo') {
        b.add(K.box(L, 1.8, P), { p: [0, 0.9, 0], c: 0xe6e6e2, c2: 0xf2f2ee, ch: 's' });
        b.add(K.box(L + 0.01, 0.02, P + 0.01), { p: [0, 1.2, 0], c: 0x9a9a96 });
        b.add(K.box(0.03, 0.4, 0.04), { p: [L / 2 - 0.08, 1.45, P / 2 + 0.02], c: 0x8a8f94, ch: 's' });
      }
    });
  };
  MODELS['imm'] = () => {
    const b = K.make(101),
      R = K.rng(11);
    for (const o of BOX) {
      const t = o.t,
        lv = Math.max(0, levelOf(o.y0 + 0.05));
      if (t === 'bar' || t === 'tank' || t === 'ac' || t === 'shop' || t === 'pass' || o.destr) continue; // V1.5 : les cloisons cassables (o.destr) sont dessinées à part (MODELS.cloison, affichage/cloisons.js)
      if (t === 'ext') boxOf(b, o, PLD, PL);
      else if (t === 'ext0') boxOf(b, o, K.shade(BASE, 0.85), BASE);
      else if (t === 'dalle') boxOf(b, o, 0xd9d4c8, 0xd9d4c8);
      else if (t === 'toit') boxOf(b, o, 0xb8b2a6, ROOF);
      else if (t === 'parapet') boxOf(b, o, PLD, PL);
      else if (t === 'cage' || t === 'cloison') boxOf(b, o, 0x9c978e, 0xb0aba2);
      else if (t === 'int') boxOf(b, o, K.shade(INTC[lv % 6], 0.92), INTC[lv % 6]);
      else if (t === 'hut') boxOf(b, o, PLD, PL);
      else if (t === 'hutroof') boxOf(b, o, LEDGE, LEDGE);
      else if (t === 'rail') boxOf(b, o, 0x3a3f45, 0x3a3f45, 's');
      else if (t === 'placard') boxOf(b, o, 0x6b4a30, 0x7a5536);
      else if (t === 'pilier') boxOf(b, o, 0xa8a39a, 0xbab5ac);
      else if (t === 'comptoir') {
        boxOf(b, o, 0x7a5536, 0x8f6640);
        b.add(K.box(o.x1 - o.x0 + 0.04, 0.05, o.z1 - o.z0 + 0.04), { p: [(o.x0 + o.x1) / 2, o.y1 + 0.02, (o.z0 + o.z1) / 2], c: 0x3a3530 });
      } else if (t === 'rayon') {
        boxOf(b, o, 0x6c7278, 0x7a8288, 's');
        for (let k = 1; k < 4; k++)
          for (let q = 0; q < 5; q++)
            b.add(K.box(0.18, 0.22, 0.14), {
              p: [(o.x0 + o.x1) / 2 + (R() - 0.5) * 0.3, o.y0 + k * 0.48 + 0.12, o.z0 + 0.2 + q * 0.38],
              c: [0xc9a24a, 0xb0443a, 0x3d6aa0, 0x6a9a4a][Math.floor(R() * 4)]
            });
      } else meuble(b, o);
    }
    for (const f of FLOORS) {
      if (f.ramp || f.bal !== undefined || f.st) continue;
      const x0 = Math.max(f.x0, -BX + 0.3),
        x1 = Math.min(f.x1, BX - 0.3),
        z0 = Math.max(f.z0, -BZ + 0.3),
        z1 = Math.min(f.z1, BZ - 0.3);
      if (x1 <= x0 || z1 <= z0) continue;
      const c = f.lv === 0 ? 0x8a857c : f.lv === NLV ? ROOF : PARQ[f.lv % 6];
      b.add(K.box(x1 - x0, 0.02, z1 - z0), { p: [(x0 + x1) / 2, f.y + 0.012, (z0 + z1) / 2], c, jit: 0.02 });
    }
    for (let k = 0; k < NLV; k++) {
      const L = LVY(k),
        h = LVY(k + 1) - L,
        m = L + h / 2,
        n = 10;
      for (let i = 0; i < n; i++) {
        const za = -1.5 + (i * 3) / n;
        b.add(K.box(1.86, h / 2 / n + 0.1, 3 / n), {
          p: [-1, L + ((i + 1) * h) / 2 / n - (h / 2 / n + 0.1) / 2, za + 1.5 / n],
          c: 0x8f8a82,
          c2: 0xa8a39a
        });
        b.add(K.box(1.86, h / 2 / n + 0.1, 3 / n), {
          p: [1, m + ((i + 1) * h) / 2 / n - (h / 2 / n + 0.1) / 2, 1.5 - (i * 3) / n - 1.5 / n],
          c: 0x8f8a82,
          c2: 0xa8a39a
        });
      }
      b.add(K.box(3.9, 0.2, 1), { p: [0, m - 0.1, 2], c: 0x8f8a82, c2: 0xa8a39a });
      for (const sx of [-1, 1])
        b.add(K.box(0.05, 0.05, 3.1), {
          p: [sx * 1.93, (sx < 0 ? L + h / 4 : m + h / 4) + 0.95, 0],
          r: [sx < 0 ? -Math.atan2(h / 2, 3) : Math.atan2(h / 2, 3), 0, 0],
          c: 0x3a3f45,
          ch: 's'
        });
    }
    for (let k = 1; k <= NLV; k++)
      for (let f = 0; f < 4; f++)
        b.group({ r: [0, fr(f), 0] }, b => b.add(K.box(2 * FHL(f) + 0.5, 0.2, 0.22), { p: [0, LVY(k) - 0.12, -FDI(f) - 0.08], c: LEDGE }));
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        b.add(K.box(0.55, H, 0.55), { p: [sx * (BX - 0.05), H / 2, sz * (BZ - 0.05)], c: K.shade(PL, 0.92), c2: PL });
        b.add(K.cyl(0.07, 0.07, H + 0.3, 6), { p: [sx * (BX + 0.14), H / 2, sz * (BZ - 0.6)], c: 0x7d8288, ch: 's' });
      }
    for (const o of OPEN) {
      const u = o.u,
        w = o.u1 - o.u0,
        hh = o.y1 - o.y0,
        D = FDI(o.f),
        yc = (o.y0 + o.y1) / 2;
      b.group({ r: [0, fr(o.f), 0] }, b => {
        if (o.k === 'fen') {
          b.add(K.box(w + 0.2, 0.12, 0.32), { p: [u, o.y0 - 0.04, -D - 0.12], c: LEDGE });
          b.add(K.box(w + 0.12, 0.1, 0.08), { p: [u, o.y1 + 0.03, -D - 0.04], c: FRAME });
          for (const s of [-1, 1]) b.add(K.box(0.07, hh, 0.08), { p: [u + s * (w / 2 + 0.02), yc, -D - 0.04], c: FRAME });
          b.add(K.box(0.05, hh, 0.05), { p: [u, yc, -D + 0.05], c: FRAME });
          if (R() < 0.45)
            for (const s of [-1, 1])
              b.add(K.box(0.4, hh, 0.05), {
                p: [u + s * (w / 2 + 0.24), yc, -D - 0.07],
                r: [0, s * 0.5, 0],
                c: R() < 0.5 ? 0x4f6a5a : 0x6b5040
              });
        } else if (o.k === 'porte') {
          b.add(K.box(w + 0.14, 0.1, 0.08), { p: [u, o.y1 + 0.03, -D - 0.04], c: FRAME });
          for (const s of [-1, 1]) b.add(K.box(0.07, hh, 0.08), { p: [u + s * (w / 2 + 0.02), yc, -D - 0.04], c: FRAME });
        } else if (o.k === 'vol')
          b.add(K.box(w + 0.3, 0.55, 0.16), {
            p: [u, o.y1 + 0.32, -D - 0.06],
            c: [0x9a2f2a, 0x2f6a52, 0x2d4f7a, 0xb07a2a][(o.f + Math.round(u) + 9) % 4]
          });
      });
    }
    const MET = 0x5c6268,
      MET2 = 0x70767c,
      RAIL = 0x3a3f45;
    for (const f of FLOORS) {
      if (f.bal === undefined) continue;
      const y = f.y,
        E2 = FHL(f.bal) + BALD,
        D = FDI(f.bal),
        L2 = 2 * E2;
      b.group({ r: [0, fr(f.bal), 0] }, b => {
        for (let d = 0.13; d < BALD - 0.05; d += 0.26)
          b.add(K.box(L2, 0.04, 0.06), { p: [0, y - 0.03, -D - d], c: MET2, c2: MET, ch: 's', jit: 0 }); // lames du caillebotis
        for (const d of [0.06, BALD - 0.06]) b.add(K.box(L2, 0.16, 0.1), { p: [0, y - 0.1, -D - d], c: MET, ch: 's', jit: 0 }); // longerons
        for (let u = -E2 + 0.6; u < E2; u += 2.6) {
          b.add(K.box(0.1, 0.14, BALD), { p: [u, y - 0.12, -D - BALD / 2], c: MET, ch: 's', jit: 0 }); // traverses et consoles
          b.add(K.box(0.08, 0.08, 1.2), { p: [u, y - 0.55, -D - 0.55], r: [-0.62, 0, 0], c: RAIL, ch: 's', jit: 0 });
        }
        const zo = -D - BALD + 0.05;
        b.add(K.box(L2, 0.06, 0.06), { p: [0, y + 1.05, zo], c: RAIL, ch: 's' });
        b.add(K.box(L2, 0.04, 0.04), { p: [0, y + 0.55, zo], c: RAIL, ch: 's', jit: 0 });
        for (let u = -E2 + 0.05; u <= E2; u += 1.3) b.add(K.box(0.05, 1.05, 0.05), { p: [u, y + 0.52, zo], c: RAIL, ch: 's', jit: 0 });
      });
    }
    for (const r of ROOMS) {
      const y = LVY(r.lv),
        cx = (r.x0 + r.x1) / 2,
        cz = (r.z0 + r.z1) / 2;
      b.add(K.box(Math.min(2.4, r.x1 - r.x0 - 1.5), 0.012, Math.min(1.6, r.z1 - r.z0 - 1.5)), {
        p: [cx, y + 0.03, cz],
        c: [0x8a3a2a, 0x3a5a7a, 0x6a6a3a][r.lv % 3],
        jit: 0
      });
      if (R() < 0.6)
        b.add(K.box(0.9 + R(), 0.01, 0.5 + R() * 0.6), {
          p: [cx + (R() - 0.5) * 2, y + 0.04, cz + (R() - 0.5) * 2],
          r: [0, R() * 3, 0],
          c: 0x5a0c0c,
          jit: 0
        });
      b.add(K.cyl(0.2, 0.12, 0.18, 8), { p: [cx, LVY(r.lv + 1) - 0.34, cz], c: 0xf2ead0, ch: 'g' });
    }
    for (let k = 1; k < NLV; k++) {
      const y = LVY(k);
      b.add(K.box(1.4, 0.01, 0.5), { p: [(R() - 0.5) * 8, y + 0.04, -4 + (R() - 0.5)], r: [0, R() * 3, 0], c: 0x5a0c0c, jit: 0 });
      for (const q of [
        [0, -4],
        [0, 4.6],
        [-4.3, 0.5],
        [4.3, 0.5]
      ])
        b.add(K.box(0.5, 0.06, 0.5), { p: [q[0], LVY(k + 1) - 0.3, q[1]], c: 0xfff0c0, ch: 'g' });
    }
    for (const o of BOX) {
      if (o.t === 'tank') {
        const x = (o.x0 + o.x1) / 2,
          z = (o.z0 + o.z1) / 2;
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) b.add(K.box(0.14, 2.3, 0.14), { p: [x + sx * 0.75, H + 1.15, z + sz * 0.75], c: 0x4a4f55, ch: 's' });
        b.add(K.cyl(1, 1, 1.8, 10), { p: [x, H + 3.2, z], c: 0x8a6a4a, c2: 0xa07c58 });
        b.add(K.cone(1.1, 0.6, 10), { p: [x, H + 4.4, z], c: 0x6b5038 });
        for (const y of [H + 2.6, H + 3.8]) b.add(K.cyl(1.04, 1.04, 0.08, 10), { p: [x, y, z], c: 0x3a3f45, ch: 's' });
      }
      if (o.t === 'ac') {
        const x = (o.x0 + o.x1) / 2,
          z = (o.z0 + o.z1) / 2;
        b.add(K.box(o.x1 - o.x0, 1, o.z1 - o.z0), { p: [x, H + 0.5, z], c: 0xb9bcbd, c2: 0xd6d8d8 });
        b.add(K.cyl(0.33, 0.33, 0.04, 10), { p: [x, H + 1.02, z], c: 0x3a3f45 });
      }
    }
    b.add(K.cyl(0.05, 0.07, 4.5, 5), { p: [-1.8, H + 2.9 + 2.25, 2.2], c: 0x6c7278, ch: 's' });
    b.add(K.dome(0.55, 8, 3), { p: [1.2, H + 2.95, 1.4], r: [-1.1, 0.6, 0], c: 0xd8d8d2 });
    b.add(K.box(0.3, 0.16, 0.16), { p: [1, H + 2.35, -2.85], c: 0xfff0c0, ch: 'g' });
    b.add(K.torus(2.7, 0.11, 4, 24), { p: [HELI[0], H + 0.05, HELI[1]], r: [PI / 2, 0, 0], c: 0xe8c547, jit: 0 });
    for (const s of [-1, 1]) b.add(K.box(0.3, 0.03, 2.2), { p: [HELI[0] + s * 0.75, H + 0.05, HELI[1]], c: 0xe8c547, jit: 0 });
    b.add(K.box(1.5, 0.03, 0.3), { p: [HELI[0], H + 0.05, HELI[1]], c: 0xe8c547, jit: 0 });
    return b;
  };
  MODELS['volets'] = ctx => {
    const b = K.make(111),
      open = ctx.open === '1' || ctx.open === true;
    for (const o of OPEN) {
      if (o.k !== 'vol') continue;
      const w = o.u1 - o.u0;
      b.group({ r: [0, fr(o.f), 0] }, b => {
        if (open) {
          b.add(K.box(w, 0.42, 0.4), { p: [o.u, o.y1 - 0.15, -FDI(o.f) + 0.05], c: 0x5d646b, c2: 0x7a8288, ch: 's' });
        } else {
          b.add(K.box(w, o.y1 - o.y0, 0.1), { p: [o.u, (o.y0 + o.y1) / 2, -FDI(o.f) + 0.05], c: 0x5d646b, c2: 0x7a8288, ch: 's' });
          for (let k = 0; k < 6; k++)
            b.add(K.box(w, 0.04, 0.04), { p: [o.u, o.y0 + 0.4 + k * 0.4, -FDI(o.f) - 0.02], c: 0x464c52, jit: 0 });
        }
      });
    }
    return b;
  };
  const PLATRE = 0xeee9df,
    FISS = 0x3a332c;
  const ngon = (b, R, cx, cy, r, n, ky, z, s, c) => {
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2,
        q = r * (0.72 + R() * 0.45);
      P.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * ky, z]);
    }
    if (s < 0) P.reverse();
    b.add(K.face(P), { c, jit: 0 });
  };
  const crack = (b, x0, y0, x1, y1, w, z, s, c) => {
    const l = Math.hypot(x1 - x0, y1 - y0) || 1,
      nx = (-(y1 - y0) / l) * w,
      ny = ((x1 - x0) / l) * w,
      P = [
        [x0 - nx, y0 - ny, z],
        [x1 - nx, y1 - ny, z],
        [x1 + nx, y1 + ny, z],
        [x0 + nx, y0 + ny, z]
      ];
    if (s < 0) P.reverse();
    b.add(K.face(P), { c, jit: 0 });
  };
  MODELS['cloison'] = ctx => {
    const lv = +ctx.lv || 0,
      bad = +ctx.bad || 0,
      C = INTC[lv % 6],
      b = K.make(121 + lv * 2 + bad),
      R = K.rng(51 + lv);
    if (!bad) {
      b.add(K.box(1, 1, 1), { c: K.shade(C, 0.96), c2: K.shade(C, 0.96), jit: 0 });
      return b;
    }
    b.add(K.box(1, 1, 1), { c: K.shade(C, 0.8), c2: K.shade(C, 0.8), jit: 0 });
    const FS = K.shade(C, 0.5);
    for (const s of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const cx = (R() - 0.5) * 0.6,
          cy = (R() - 0.5) * 0.55;
        ngon(b, R, cx, cy, 0.07 + R() * 0.05, 8, 0.55, s * 0.512, s, PLATRE);
        ngon(b, R, cx, cy, 0.025 + R() * 0.02, 6, 0.55, s * 0.52, s, 0x2a2420);
        const n = 3 + Math.floor(R() * 3);
        for (let j = 0; j < n; j++) {
          let a = (j / n) * PI * 2 + R() * 0.8,
            x = cx,
            y = cy;
          for (let q = 0; q < 3; q++) {
            const l = 0.08 + R() * 0.1,
              nx = x + Math.cos(a) * l,
              ny = y + Math.sin(a) * l * 0.55;
            if (Math.abs(nx) > 0.47 || Math.abs(ny) > 0.47) break;
            crack(b, x, y, nx, ny, 0.0022, s * 0.516, s, FS);
            x = nx;
            y = ny;
            a += (R() - 0.5) * 1.1;
          }
        }
      }
    return b;
  };
  MODELS['trou'] = () => {
    const b = K.make(131),
      R = K.rng(61);
    ngon(b, R, 0, 0, 0.05, 9, 1, 0.001, 1, PLATRE);
    ngon(b, R, 0, 0, 0.032, 7, 1, 0.002, 1, K.shade(PLATRE, 0.86));
    ngon(b, R, 0, 0, 0.018, 6, 1, 0.003, 1, 0x221d19);
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + R();
      crack(b, Math.cos(a) * 0.03, Math.sin(a) * 0.03, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.0025, 0.0025, 1, FISS);
    }
    return b;
  };
  MODELS['gravats'] = () => {
    const b = K.make(141),
      R = K.rng(71);
    for (let k = 0; k < 5; k++) {
      const s = 0.05 + R() * 0.06;
      b.add(K.rock(s, k + 3, 0, 0.35), {
        p: [(R() - 0.5) * 0.85, s * 0.4, (R() - 0.5) * 0.35],
        s: [1, 0.65, 1],
        c: [0xdcd5c6, 0xc4bba9, 0xb2a998][k % 3],
        jit: 0.06
      });
    }
    for (let k = 0; k < 4; k++)
      b.add(K.box(0.1 + R() * 0.1, 0.014, 0.07 + R() * 0.06), {
        p: [(R() - 0.5) * 0.9, 0.012, (R() - 0.5) * 0.45],
        r: [0, R() * 3, (R() - 0.5) * 0.25],
        c: k % 2 ? 0xd8d1c2 : 0xc2b9a8
      });
    b.add(
      K.face([
        [-0.47, 0.004, 0.22],
        [0.47, 0.004, 0.25],
        [0.44, 0.004, -0.2],
        [0.1, 0.004, -0.27],
        [-0.45, 0.004, -0.18]
      ]),
      { c: 0xa59d8e, jit: 0 }
    ); // poussière au sol
    return b;
  };
  MODELS['planche'] = ctx => {
    const v = +ctx.v || 0,
      W = [0xa87a48, 0x9c8866][v],
      b = K.make(151 + v);
    b.add(K.box(1, 0.16, 0.035, 1, 0.9), { c: K.shade(W, 0.8), c2: W, jit: 0.05 });
    for (const q of [
      [-0.045, 0.08],
      [0.012, -0.12],
      [0.052, 0.05]
    ])
      b.add(K.box(0.86, 0.005, 0.003), { p: [q[1], q[0], 0.018], c: K.shade(W, 0.68), jit: 0 }); // veines
    b.add(K.box(0.04, 0.159, 0.002), { p: [0.48, 0, 0.018], c: K.shade(W, 0.6), jit: 0 });
    b.add(K.box(0.04, 0.159, 0.002), { p: [-0.48, 0, 0.018], c: K.shade(W, 0.6), jit: 0 }); // bouts plus sombres
    for (const x of [-0.43, 0.43])
      for (const y of [-0.042, 0.042])
        b.add(K.box(0.011, 0.014, 0.008), { p: [x + (y > 0 ? 0.006 : -0.006), y, 0.02], c: 0x34383d, jit: 0 }); // clous
    return b;
  };
  const car = (b, o, col, wreck) =>
    b.group(o, b => {
      const c = wreck ? K.shade(col, 0.6) : col;
      b.add(K.box(1.8, 0.7, 4.2, 1, 0.96), { p: [0, 0.55, 0], c: K.shade(c, 0.85), c2: c });
      b.add(K.box(1.6, 0.55, 2.1, 0.86, 0.8), { p: [0, 1.15, -0.2], c: wreck ? 0x2a2522 : 0x2e3a44, c2: c });
      b.add(K.box(1.82, 0.2, 4.25), { p: [0, 0.3, 0], c: 0x2a2c30 });
      for (const sx of [-1, 1])
        for (const sz of [-1.35, 1.35]) b.add(K.cyl(0.34, 0.34, 0.24, 8), { p: [sx * 0.86, 0.34, sz], r: [0, 0, PI / 2], c: 0x1c1e21 });
      b.sym(s => {
        b.add(K.box(0.3, 0.16, 0.05), { p: [s * 0.6, 0.66, 2.11], c: wreck ? 0x555555 : 0xf2efe0, ch: wreck ? 'm' : 'g', jit: 0 });
        b.add(K.box(0.3, 0.14, 0.05), { p: [s * 0.6, 0.66, -2.11], c: 0x8a1a14, jit: 0 });
      });
      if (wreck) {
        b.add(K.box(1.2, 0.05, 1.6), { p: [0, 1.44, -0.2], c: 0x1a1715 });
        b.add(K.box(0.5, 0.4, 0.5), { p: [0.4, 0.9, 1.6], r: [0.3, 0.4, 0.2], c: K.shade(col, 0.4) });
      }
    });
  MODELS['ville'] = ctx => {
    const b = K.make(201),
      R = K.rng(23),
      geante = ctx.geante === '1';
    b.add(K.box(280, 0.1, 280), { p: [0, -0.06, 0], c: 0x3a3d42, jit: 0 });
    const CARS = [0x9a2f2a, 0x2d4f7a, 0xd8d4c8, 0x3b5a3f, 0xc49a3a, 0x5c5f66];
    if (geante) {
      for (const s of [-1, 1]) {
        b.add(K.box(52, 0.06, 127), { p: [0, 0.0, s * (BZ + 63.5)], c: 0x41454b, jit: 0.01 }); // chaussée
        b.add(K.box(0.3, 0.012, 127), { p: [-0.3, 0.036, s * (BZ + 63.5)], c: 0xd9b23a, jit: 0 }); // double ligne jaune
        b.add(K.box(0.3, 0.012, 127), { p: [0.3, 0.036, s * (BZ + 63.5)], c: 0xd9b23a, jit: 0 });
        for (const x of [-19.5, -13, -6.5, 6.5, 13, 19.5])
          for (let z = BZ + 21; z < BZ + 124; z += 6) b.add(K.box(0.18, 0.01, 3), { p: [x, 0.036, s * z], c: 0xe8e4d8, jit: 0 }); // voies pointillées
        for (let k = -21; k <= 21; k++) b.add(K.box(0.7, 0.01, 3), { p: [k * 1.2, 0.036, s * (PLAZA + 1.8)], c: 0xe8e4d8, jit: 0 }); // passage piéton, devant le mur
        for (const z of [40, 62, 84])
          for (const e of [-1, 1]) {
            b.add(K.cyl(0.08, 0.1, 6, 6), { p: [e * 28.6, 3, s * z], c: 0x4a4f55, ch: 's' });
            b.add(K.box(1.2, 0.1, 0.18), { p: [e * 28.1, 6, s * z], c: 0x4a4f55, ch: 's' });
            b.add(K.box(0.4, 0.1, 0.3), { p: [e * 27.6, 5.92, s * z], c: 0xfff0c0, ch: 'g' });
          }
        for (const z of [44, 70, 96])
          if (R() < 0.85)
            car(
              b,
              { p: [(R() - 0.5) * 44, 0, s * (z + R() * 6)], r: [0, (R() - 0.5) * 0.5 + (R() < 0.5 ? PI : 0), 0] },
              CARS[Math.floor(R() * 6)],
              R() < 0.5
            );
      }
      for (const e of [-1, 1]) b.add(K.box(6, 0.16, 270), { p: [e * 29, 0.05, 0], c: 0x9a958d }); // trottoirs, le long de la route et des façades est et ouest
      for (const e of [-1, 1])
        for (const z of [-20, 0, 20]) {
          b.add(K.cyl(0.08, 0.1, 6, 6), { p: [e * 31.2, 3, z], c: 0x4a4f55, ch: 's' }); // et de l'immeuble : des réverbères sur le trottoir
          b.add(K.box(0.4, 0.1, 0.3), { p: [e * 30.7, 5.92, z], c: 0xfff0c0, ch: 'g' });
        }
    } else {
      b.add(K.box(2 * PLAZAX, 0.06, 2 * PLAZA), { p: [0, 0.0, 0], c: 0x8f8b84, c2: 0x8f8b84, jit: 0.02 });
      for (let i = -29; i <= 29; i += 4) b.add(K.box(2 * PLAZAX, 0.008, 0.06), { p: [0, 0.035, i], c: 0x7c7871, jit: 0 });
      for (let i = -45; i <= 45; i += 5) b.add(K.box(0.06, 0.008, 2 * PLAZA), { p: [i, 0.035, 0], c: 0x7c7871, jit: 0 });
      for (const a of [0, PI / 2, PI, -PI / 2])
        b.group({ r: [0, a, 0] }, b => {
          const pd = a === 0 || a === PI ? PLAZA : PLAZAX,
            sh = pd - 30;
          for (const s of [-1, 1]) b.add(K.box(3, 0.16, 58), { p: [s * 7.6, 0.05, -60 - sh], c: 0x9a958d }); // trottoirs de l'avenue
          for (let z = -36 - sh; z > -120 - sh; z -= 6) b.add(K.box(0.18, 0.01, 3), { p: [0, 0.005, z], c: 0xe8e4d8, jit: 0 }); // pointillés
          for (let k = -5; k <= 5; k++) b.add(K.box(0.7, 0.01, 3), { p: [k * 1.2, 0.006, -31.8 - sh], c: 0xe8e4d8, jit: 0 }); // passage piéton
          for (const z of [-40, -62, -84])
            for (const s of [-1, 1]) {
              b.add(K.cyl(0.08, 0.1, 6, 6), { p: [s * 8.4, 3, z - sh], c: 0x4a4f55, ch: 's' });
              b.add(K.box(1.2, 0.1, 0.18), { p: [s * 7.9, 6, z - sh], c: 0x4a4f55, ch: 's' });
              b.add(K.box(0.4, 0.1, 0.3), { p: [s * 7.4, 5.92, z - sh], c: 0xfff0c0, ch: 'g' });
            }
          for (const z of [-44, -70, -96])
            if (R() < 0.85)
              car(
                b,
                { p: [(R() < 0.5 ? -1 : 1) * 5, 0, z + R() * 6 - sh], r: [0, (R() - 0.5) * 0.5 + (R() < 0.5 ? PI : 0), 0] },
                CARS[Math.floor(R() * 6)],
                R() < 0.5
              );
        });
      for (let k = 4; k < 8; k++) {
        const Rr = ROADS[k];
        b.add(K.box(7, 0.02, Rr.len + 8), {
          p: [(Rr.a[0] + Rr.b[0]) / 2, 0.004, (Rr.a[1] + Rr.b[1]) / 2],
          r: [0, Math.atan2(Rr.dx, Rr.dz), 0],
          c: 0x33363a,
          jit: 0
        });
      }
    }
    const COLS = [0xb8a27f, 0x9a5a45, 0x8b8f94, 0x7f97a6, 0xc4a46a, 0xa3876a, 0x6f7a6c, 0xb07060, 0xd0c4a8];
    for (let gx = -104; gx <= 104; gx += 13)
      for (let gz = -104; gz <= 104; gz += 13) {
        const x = gx + (R() - 0.5) * 2,
          z = gz + (R() - 0.5) * 2;
        if (
          geante
            ? Math.abs(x) < 38.5 || Math.hypot(x, z) > 140
            : (Math.abs(x) < PLAZAX + 8 && Math.abs(z) < PLAZA + 8) ||
              Math.abs(x) < 15.5 ||
              Math.abs(z) < 15.5 ||
              Math.abs(Math.abs(x) - Math.abs(z)) < 14 ||
              Math.hypot(x, z) > 140
        )
          continue;
        const w = 8.5 + R() * 3,
          d = 8.5 + R() * 3,
          fl = 2 + Math.floor(R() * (Math.hypot(x, z) < 60 ? 5 : 8)),
          h = fl * 3.3 + 1,
          col = COLS[Math.floor(R() * COLS.length)];
        b.add(K.box(w, h, d), { p: [x, h / 2, z], c: K.shade(col, 0.82), c2: col, jit: 0.02 });
        b.add(K.box(w + 0.3, 0.3, d + 0.3), { p: [x, h + 0.15, z], c: K.shade(col, 0.7) });
        b.add(K.box(w + 0.06, 3, d + 0.06), { p: [x, 1.5, z], c: K.shade(col, 0.55) });
        for (const q of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]) {
          if (q[0] * -x + q[1] * -z < 0.2 * Math.hypot(x, z)) continue;
          const ww = q[0] ? d : w,
            o = (q[0] ? w : d) / 2 + 0.03;
          for (let k = 1; k < fl; k++) {
            const y = k * 3.3 + 1.6,
              lit = R() < 0.12;
            b.add(K.box(q[0] ? 0.06 : ww - 1.4, 1.3, q[0] ? ww - 1.4 : 0.06), {
              p: [x + q[0] * o, y, z + q[1] * o],
              c: lit ? 0xffd28a : 0x2a3540,
              ch: lit ? 'g' : 'm',
              jit: 0
            });
          }
          b.add(K.box(q[0] ? 0.08 : ww - 1, 2.2, q[0] ? ww - 1 : 0.08), {
            p: [x + q[0] * o, 1.3, z + q[1] * o],
            c: R() < 0.5 ? 0x4b5157 : 0x3a2f2a,
            jit: 0
          });
        }
        if (R() < 0.4) b.add(K.cyl(0.9, 0.9, 1.6, 8), { p: [x + (R() - 0.5) * 3, h + 1.1, z + (R() - 0.5) * 3], c: 0x7a6048 });
        if (R() < 0.5) b.add(K.box(1.6, 1, 1.2), { p: [x + (R() - 0.5) * 4, h + 0.8, z + (R() - 0.5) * 4], c: 0xb9bcbd });
      }
    if (!geante) {
      for (const q of [
        [-33, -22],
        [33, -22],
        [33, 22],
        [-33, 22],
        [-21, -24],
        [21, 24],
        [-36, 14],
        [36, -14]
      ]) {
        b.add(K.box(2.2, 0.6, 2.2), { p: [q[0], 0.3, q[1]], c: 0x8a857c });
        b.add(K.cyl(0.14, 0.2, 2.6, 6), { p: [q[0], 1.9, q[1]], c: 0x5a4330 });
        b.add(K.ico(1.6, 1), { p: [q[0], 3.9, q[1]], s: [1, 0.85, 1], c: 0x3f6a35, c2: 0x5d8a45, jit: 0.08 });
      }
      for (const q of [
        [-39, -8, 0],
        [39, 8, PI],
        [-8, 26, PI / 2],
        [8, -26, -PI / 2],
        [-40, 24, 0.4],
        [38, -27, 2.1]
      ])
        car(
          b,
          { p: [q[0], 0, q[1]], r: [0, q[2], 0] },
          [0x9a2f2a, 0x2d4f7a, 0xd8d4c8, 0x3b5a3f, 0xc49a3a, 0x5c5f66][Math.floor(R() * 6)],
          true
        );
      for (const q of [
        [-18, -20],
        [18, 20],
        [-31, 12],
        [31, -12]
      ]) {
        b.add(K.box(1.8, 0.08, 0.5), { p: [q[0], 0.45, q[1]], c: 0x6b5038 });
        for (const s of [-1, 1]) b.add(K.box(0.08, 0.45, 0.45), { p: [q[0] + s * 0.8, 0.22, q[1]], c: 0x3a3f45 });
      }
    }
    return b;
  };
  MODELS['barricade'] = ctx => {
    const b = K.make(211 + (+ctx.n || 0)),
      R = K.rng(31 + (+ctx.n || 0)),
      w = +ctx.w || 12;
    car(b, { p: [-w * 0.22, 0, -0.8], r: [0, 1.4 + R() * 0.3, 0.1] }, 0x5c5f66, true);
    car(b, { p: [w * 0.25, 0, 0.4], r: [0, -1.7 + R() * 0.3, 0] }, 0x9a2f2a, true);
    for (let x = -w / 2; x <= w / 2; x += 1.9)
      b.add(K.box(1.8, 0.9, 0.6, 1, 0.5), { p: [x, 0.45, 2], r: [0, (R() - 0.5) * 0.2, 0], c: 0xb8b3a8, c2: 0xd0cbc0 });
    for (let x = -w / 2; x <= w / 2; x += 2.4) {
      b.add(K.box(0.08, 2.2, 0.08), { p: [x, 1.1, -2.4], c: 0x6c7278, ch: 's' });
    }
    b.add(K.box(w, 1.6, 0.03), { p: [0, 1.3, -2.4], c: 0x8a8f94, jit: 0 });
    for (let k = 0; k < 5; k++)
      b.add(K.box(0.7, 0.5, 0.5), { p: [(R() - 0.5) * w, 0.25, (R() - 0.5) * 2], r: [R(), R(), R()], c: 0x6a4a30 });
    return b;
  };
  MODELS['mur'] = ctx => {
    const b = K.make(221),
      N = ctx.long === '1' ? 15 : 3;
    for (let k = -N; k <= N; k++) {
      b.add(K.box(2.1, 1, 1, 1, 0.92), { p: [k * 2.14, 0.5, 0], c: 0x9d988e, c2: 0xb8b3a8, jit: 0.05 });
      b.add(K.box(0.08, 1, 0.06), { p: [k * 2.14 + 1.07, 0.5, 0.52], c: 0x6f6a62, jit: 0 });
    }
    b.add(K.box(N === 15 ? 66.3 : 15.2, 0.06, 1.1), { p: [0, 1.01, 0], c: 0x7a756c });
    return b;
  };
  MODELS['nid'] = () => {
    const b = K.make(231);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      b.add(K.box(0.55, 0.28, 0.32, 0.9, 0.8), {
        p: [Math.cos(a) * 0.75, 0.14, Math.sin(a) * 0.75],
        r: [0, -a, 0],
        c: 0xb8a476,
        c2: 0xcbb98a
      });
    }
    b.add(K.box(1.7, 0.12, 1.7), { p: [0, 0.04, 0], c: 0x6b5a3e });
    return b;
  };

  const socle = b => {
    b.add(K.cyl(0.55, 0.62, 0.16, 8), { p: [0, 0.08, 0], c: 0x4a4f55, ch: 's' });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      b.add(K.box(0.42, 0.2, 0.26, 0.9, 0.8), {
        p: [Math.cos(a) * 0.6, 0.26, Math.sin(a) * 0.6],
        r: [0, -a, 0],
        c: 0xb8a476,
        c2: 0xcbb98a
      });
    }
    b.add(K.cyl(0.12, 0.16, 0.62, 6), { p: [0, 0.5, 0], c: 0x3a3f45, ch: 's' });
  };
  const TURRET = {
    mg: () => {
      const base = K.make(401),
        head = K.make(402),
        gun = K.make(403);
      socle(base);
      head.group({ p: [0, 0.82, 0] }, head => {
        head.add(K.cyl(0.22, 0.22, 0.12, 8), { c: 0x3a3f45, ch: 's' });
        head.sym(s => head.add(K.box(0.06, 0.36, 0.28), { p: [s * 0.26, 0.16, 0], c: 0x4a5148 }));
        head.add(K.box(0.8, 0.5, 0.06), { p: [0, 0.28, 0.32], r: [-0.15, 0, 0], c: 0x5b6450, c2: 0x6f7a62 });
      }); // bouclier
      gun.group({ p: [0, 1.12, 0] }, gun => {
        gun.add(K.box(0.3, 0.24, 0.62), { p: [0, 0, -0.05], c: 0x2e3236, ch: 's' });
        gun.add(K.box(0.14, 0.2, 0.24), { p: [0.25, -0.04, -0.08], c: 0x4f5a3a }); // carcasse, caisse de munitions
        gun.sym(s => {
          gun.add(K.cyl(0.035, 0.035, 0.95, 6), { p: [s * 0.07, 0.02, 0.62], r: [PI / 2, 0, 0], c: 0x1e2124, ch: 's' });
          gun.add(K.cyl(0.05, 0.05, 0.12, 6), { p: [s * 0.07, 0.02, 1.06], r: [PI / 2, 0, 0], c: 0x3a3f45, ch: 's' });
        });
        gun.add(K.box(0.05, 0.09, 0.05), { p: [0, 0.16, 0.3], c: 0x1e2124 });
      });
      return {
        parts: [
          { name: 'base', b: base },
          { name: 'head', b: head, parent: 'base', pivot: [0, 0.82, 0] },
          { name: 'gun', b: gun, parent: 'head', pivot: [0, 1.12, 0] }
        ],
        tip: 1.12
      };
    },
    la: () => {
      const base = K.make(411),
        head = K.make(412),
        gun = K.make(413);
      socle(base);
      head.group({ p: [0, 0.82, 0] }, head => {
        head.add(K.cyl(0.26, 0.3, 0.16, 8), { c: 0xd8dade, ch: 's' });
        head.sym(s => head.add(K.box(0.07, 0.42, 0.34), { p: [s * 0.3, 0.2, 0], c: 0xc8ccd2, ch: 's' }));
      });
      gun.group({ p: [0, 1.12, 0] }, gun => {
        gun.add(K.box(0.42, 0.38, 0.7, 1, 0.85), { c: 0xe6e8ec, c2: 0xffffff, ch: 's' });
        gun.add(K.box(0.44, 0.06, 0.72), { p: [0, 0.06, 0], c: 0xc03040, jit: 0 });
        gun.add(K.cyl(0.13, 0.17, 0.32, 10), { p: [0, 0, 0.48], r: [PI / 2, 0, 0], c: 0x3a3f45, ch: 's' });
        gun.add(K.cyl(0.1, 0.1, 0.04, 10), { p: [0, 0, 0.65], r: [PI / 2, 0, 0], c: 0xff6070, ch: 'g', jit: 0 });
        for (let k = 0; k < 4; k++) gun.add(K.box(0.5, 0.03, 0.12), { p: [0, -0.12 + k * 0.08, -0.32], c: 0x8a9098, ch: 's' });
        gun.add(
          K.tube(
            [
              [0.2, -0.1, -0.2],
              [0.35, -0.3, -0.1],
              [0.3, -0.5, 0.05]
            ],
            0.025,
            4
          ),
          { c: 0x1e2124 }
        );
      });
      return {
        parts: [
          { name: 'base', b: base },
          { name: 'head', b: head, parent: 'base', pivot: [0, 0.82, 0] },
          { name: 'gun', b: gun, parent: 'head', pivot: [0, 1.12, 0] }
        ],
        tip: 0.7
      };
    },
    mo: () => {
      const base = K.make(421),
        head = K.make(422),
        gun = K.make(423);
      socle(base);
      head.group({ p: [0, 0.68, 0] }, head => {
        head.add(K.box(0.9, 0.08, 0.9), { c: 0x4a4f55, ch: 's' });
        head.add(K.box(0.35, 0.25, 0.25), { p: [0.35, 0.15, -0.3], c: 0x5b6a3e });
        for (let k = 0; k < 3; k++) head.add(K.cyl(0.06, 0.06, 0.3, 6), { p: [0.25 + k * 0.09, 0.42, -0.3], c: 0xb0a060, ch: 's' });
      });
      gun.group({ p: [0, 0.75, 0] }, gun => {
        gun.add(K.cyl(0.13, 0.15, 1.2, 8), { p: [0, 0.5, 0], c: 0x4f5a3a, c2: 0x66734c });
        gun.add(K.cyl(0.17, 0.17, 0.08, 8), { p: [0, 1.08, 0], c: 0x2e3236, ch: 's' });
        gun.sym(s => gun.add(K.cyl(0.025, 0.025, 0.75, 5), { p: [s * 0.22, 0.18, 0.25], r: [0.6, 0, s * 0.35], c: 0x2e3236, ch: 's' }));
      });
      return {
        parts: [
          { name: 'base', b: base },
          { name: 'head', b: head, parent: 'base', pivot: [0, 0.68, 0] },
          { name: 'gun', b: gun, parent: 'head', pivot: [0, 0.75, 0] }
        ],
        tip: 1.1
      };
    },
    fl: () => {
      const base = K.make(431),
        head = K.make(432),
        gun = K.make(433);
      socle(base);
      head.group({ p: [0, 0.82, 0] }, head => {
        head.add(K.cyl(0.22, 0.22, 0.12, 8), { c: 0x3a3f45, ch: 's' });
        head.sym(s => head.add(K.cyl(0.15, 0.15, 0.7, 8), { p: [s * 0.2, 0.42, -0.25], c: 0xb0301e, c2: 0xd04a2a, ch: 's' }));
        head.sym(s => head.add(K.dome(0.15, 8, 3), { p: [s * 0.2, 0.77, -0.25], c: 0xd04a2a, ch: 's' }));
      });
      gun.group({ p: [0, 1.12, 0] }, gun => {
        gun.add(K.box(0.2, 0.2, 0.5), { p: [0, 0, 0.1], c: 0x2e3236, ch: 's' });
        gun.add(K.cyl(0.06, 0.09, 0.6, 8), { p: [0, 0, 0.6], r: [PI / 2, 0, 0], c: 0x6c7278, ch: 's' });
        gun.add(K.cyl(0.1, 0.1, 0.06, 8), { p: [0, 0, 0.9], r: [PI / 2, 0, 0], c: 0x2e3236, ch: 's' });
        gun.add(K.ico(0.045, 0), { p: [0, -0.09, 0.92], c: 0x6ac8ff, ch: 'g' });
        gun.add(
          K.tube(
            [
              [0, -0.1, -0.1],
              [-0.1, -0.3, -0.25],
              [-0.2, -0.25, -0.35]
            ],
            0.03,
            4
          ),
          { c: 0x1e2124 }
        );
      });
      return {
        parts: [
          { name: 'base', b: base },
          { name: 'head', b: head, parent: 'base', pivot: [0, 0.82, 0] },
          { name: 'gun', b: gun, parent: 'head', pivot: [0, 1.12, 0] }
        ],
        tip: 0.92
      };
    }
  };
  for (const k in TURRET) MODELS['tour.' + k] = TURRET[k];

  MODELS['heli'] = () => {
    const b = K.make(501),
      rot = K.make(502),
      tr = K.make(503),
      C = 0x2f4a3a,
      CL = 0x4a6a52;
    b.add(K.box(2.2, 2, 4.2, 0.9, 0.85), { p: [0, 1.7, 0.4], c: C, c2: CL });
    b.add(K.box(2, 1.5, 1.6, 0.8, 0.7), { p: [0, 1.6, 2.9], r: [0.25, 0, 0], c: 0x253038, c2: 0x9ab8c8, ch: 's' });
    b.add(K.box(0.7, 0.7, 5.5, 0.6, 0.6), { p: [0, 2.1, -3.8], c: C });
    b.add(K.box(0.12, 1.6, 1.1, 1, 0.5), { p: [0, 2.9, -6.3], r: [-0.3, 0, 0], c: CL });
    b.add(K.box(2, 0.1, 0.6), { p: [0, 2.3, -5.9], c: CL });
    b.sym(s => {
      b.add(K.box(0.12, 0.12, 4.6), { p: [s * 1.1, 0.12, 0.6], c: 0x2a2c30, ch: 's' });
      for (const z of [-0.4, 1.6]) b.add(K.box(0.08, 0.7, 0.08), { p: [s * 0.95, 0.5, z], r: [0, 0, -s * 0.3], c: 0x2a2c30, ch: 's' });
      b.add(K.box(0.04, 0.8, 1.4), { p: [s * 1.12, 1.9, 0.6], c: 0x1a2228 });
      b.add(K.box(0.04, 0.12, 1.2), { p: [s * 1.12, 1.2, 0.4], c: 0xe8e4d8, jit: 0 });
    });
    b.add(K.box(0.5, 0.5, 0.5), { p: [0, 2.9, 0], c: 0x3a3f45, ch: 's' });
    b.add(K.box(0.3, 0.12, 0.05), { p: [0, 1.2, 2.4], c: 0xffffff, ch: 'g' });
    b.add(K.box(0.2, 0.12, 0.05), { p: [0, 2.75, -6.6], c: 0xff3030, ch: 'g' });
    for (let k = 0; k < 4; k++) rot.add(K.box(0.35, 0.05, 6), { p: [0, 0, 3], r: [0, (k * PI) / 2, 0], c: 0x1e2124 });
    rot.group({ r: [0, PI / 4, 0] }, r => {});
    rot.add(K.cyl(0.2, 0.2, 0.3, 6), { c: 0x2e3236, ch: 's' });
    for (let k = 0; k < 2; k++) tr.add(K.box(0.05, 1.4, 0.18), { r: [(k * PI) / 2, 0, 0], c: 0x1e2124 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'rotor', b: rot, parent: 'body', pivot: [0, 3.25, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 22 }] },
        { name: 'tail', b: tr, parent: 'body', pivot: [0.4, 2.9, -6.4], anim: [{ k: 'rot', axis: 'x', spin: true, sp: 30 }] }
      ]
    };
  };
  MODELS['tyro'] = () => {
    const b = K.make(551),
      AC = 0x5d646c,
      ACD = 0x3e444b,
      JA = 0xe2b13a,
      NO = 0x1d2024;
    for (const Z of ZIPS) {
      const n = Z.n,
        t = Z.t,
        PW = Z.hw,
        P = (d, u, y) => [Z.c[0] + n[0] * (d - PASSD) + t[0] * u, y, Z.c[2] + n[1] * (d - PASSD) + t[1] * u],
        ry = Math.atan2(n[0], n[1]);
      for (const q of [Z.a, Z.b]) {
        b.add(K.cyl(0.09, 0.11, ZIPH + 0.35, 8), { p: [q[0], q[1] + (ZIPH + 0.35) / 2, q[2]], c: ACD, c2: AC, ch: 's' });
        b.add(K.box(0.5, 0.1, 0.5), { p: [q[0], q[1] + 0.05, q[2]], c: ACD });
        b.add(K.cyl(0.13, 0.13, 0.06, 10), { p: [q[0], q[1] + ZIPH, q[2]], r: [0, ry, PI / 2], c: JA, ch: 's' });
        b.add(K.ico(0.09, 0), { p: [q[0], q[1] + ZIPH + 0.42, q[2]], c: 0xff5a3a, ch: 'g' });
      }
      b.add(
        K.tube(
          [
            [Z.a[0], Z.a[1] + ZIPH, Z.a[2]],
            [Z.b[0], Z.b[1] + ZIPH, Z.b[2]]
          ],
          0.035,
          5
        ),
        { c: NO, jit: 0 }
      );
      b.group({ p: [Z.c[0], PASSY, Z.c[2]], r: [0, ry, 0] }, b => {
        b.add(K.box(PW * 2, 0.3, 2.5), { p: [0, -0.15, 0], c: 0x6f757c, c2: 0x8c929a });
        for (const s of [-1, 1]) {
          b.add(K.box(PW * 2, 0.45, 0.18), { p: [0, -0.45, s * 1.15], c: ACD, ch: 's' });
          b.add(K.box(PW * 2, 0.07, 0.07), { p: [0, 1.05, s * 1.2], c: JA, ch: 's' });
          b.add(K.box(PW * 2, 0.05, 0.05), { p: [0, 0.55, s * 1.2], c: JA, ch: 's' });
          for (let i = -Math.floor(PW / 1.2); i <= Math.floor(PW / 1.2); i++)
            b.add(K.box(0.06, 1.05, 0.06), { p: [i * 1.2, 0.52, s * 1.2], c: JA, ch: 's', jit: 0 });
          for (const e of [-1, 1]) {
            b.add(K.box(0.3, PASSY, 0.3), { p: [e * (PW - 0.15), -PASSY / 2, s * 1.05], c: ACD, c2: AC, ch: 's' });
            for (let y = 0.5; y < PASSY; y += 0.45)
              b.add(K.box(0.5, 0.04, 0.04), { p: [e * (PW - 0.15), -PASSY + y, s * 1.32], c: AC, ch: 's', jit: 0 });
          }
        }
        for (let i = -Math.floor(PW / 1.35); i <= Math.floor(PW / 1.35); i++)
          b.add(K.box(0.04, 0.4, 2.3), { p: [i * 1.35, -0.5, 0], r: [i % 2 ? 0.6 : -0.6, 0, 0], c: ACD, ch: 's', jit: 0 });
      });
    }
    return b;
  };
  MODELS['boutique'] = () => {
    const b = K.make(541),
      h = K.make(542),
      gy = K.make(543),
      OD = 0x4a5638,
      ODL = 0x5d6b47,
      ODD = 0x333c27,
      NO = 0x23262a,
      AC = 0x5b6168,
      JA = 0xe8b52a,
      VE = 0x3dff8e;
    b.add(K.box(1.7, 0.95, 1, 0.97, 0.97), { p: [0, 0.5, 0], c: ODD, c2: OD });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) b.add(K.box(0.12, 0.99, 0.12), { p: [sx * 0.8, 0.5, sz * 0.45], c: AC, c2: 0x7a8088, ch: 's' });
    for (const y of [0.08, 0.9]) b.add(K.box(1.74, 0.08, 1.04), { p: [0, y, 0], c: ODD });
    for (let i = 0; i < 9; i++)
      b.add(K.box(0.12, 0.07, 0.01), { p: [-0.72 + i * 0.18, 0.2, 0.506], r: [0, 0, 0.6], c: i % 2 ? NO : JA, jit: 0 });
    b.add(K.box(1.5, 0.6, 0.02), { p: [0, 0.52, 0.51], c: ODL, c2: OD });
    b.add(K.box(0.36, 0.14, 0.01), { p: [-0.5, 0.6, 0.525], c: 0xd8d2b8, jit: 0 });
    for (const sx of [-1, 1]) b.add(K.box(0.08, 0.3, 0.06), { p: [sx * 0.88, 0.6, 0], c: NO });
    b.add(K.box(1.1, 0.16, 0.5), { p: [0, 1.05, -0.15], c: NO });
    b.group({ p: [0, 1.38, -0.2], r: [-0.42, 0, 0] }, b => {
      b.add(K.box(0.98, 0.6, 0.08), { c: NO, c2: 0x30343a, ch: 's' });
      b.add(K.box(0.86, 0.48, 0.01), { p: [0, 0, 0.045], c: 0x0f3a24, jit: 0 });
      b.add(K.box(0.8, 0.1, 0.012), { p: [0, 0.14, 0.05], c: VE, ch: 'g', jit: 0 });
      for (let i = 0; i < 3; i++)
        b.add(K.box(0.22, 0.14, 0.012), { p: [-0.27 + i * 0.27, -0.07, 0.05], c: i === 1 ? JA : 0x2ad07a, ch: 'g', jit: 0 });
    });
    for (let i = 0; i < 5; i++)
      b.add(K.box(0.1, 0.03, 0.08), { p: [-0.3 + i * 0.15, 1.15, 0.05], c: i % 2 ? JA : 0x2ad07a, ch: 'g', jit: 0 });
    b.add(K.cyl(0.02, 0.02, 0.7, 5), { p: [0.66, 1.45, -0.38], c: NO });
    gy.add(K.cyl(0.07, 0.08, 0.12, 8), { c: JA, ch: 'g' });
    gy.add(K.box(0.2, 0.03, 0.03), { p: [0, 0.07, 0], c: 0xfff0a0, ch: 'g', jit: 0 });
    h.add(K.oct(0.17), { s: [1, 1.35, 1], c: VE, ch: 'g', jit: 0 });
    h.add(K.box(0.04, 0.42, 0.04), { p: [0, 0, 0], c: 0xeafff2, ch: 'g', jit: 0 });
    return {
      parts: [
        { name: 'body', b },
        {
          name: 'holo',
          b: h,
          parent: 'body',
          pivot: [0, 2.15, 0],
          anim: [
            { k: 'rot', axis: 'y', spin: true, sp: 1.6 },
            { k: 'pos', axis: 'y', amp: 0.08, sp: 2.2 }
          ]
        },
        { name: 'gyro', b: gy, parent: 'body', pivot: [0.66, 1.84, -0.38], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 5 }] }
      ]
    };
  };
  MODELS['leurre'] = () => {
    const b = K.make(511),
      l = K.make(512);
    b.add(K.box(0.5, 0.35, 0.35), { p: [0, 0.18, 0], c: 0xd8c23a, c2: 0xe8d45a });
    b.add(K.cyl(0.12, 0.12, 0.04, 10), { p: [0, 0.2, 0.18], r: [PI / 2, 0, 0], c: 0x2e3236 });
    b.add(K.cyl(0.012, 0.012, 0.6, 4), { p: [0.18, 0.65, 0], c: 0x2e3236 });
    l.add(K.ico(0.07, 0), { c: 0xff3030, ch: 'g' });
    return {
      parts: [
        { name: 'body', b },
        { name: 'lamp', b: l, parent: 'body', pivot: [-0.12, 0.42, 0], anim: [{ k: 'scl', axis: 'x', amp: 0.5, sp: 14 }] }
      ]
    };
  };
  MODELS['missile'] = () => {
    const b = K.make(521);
    b.add(K.cyl(0.14, 0.14, 1.4, 8), { p: [0, 0, 0], r: [PI / 2, 0, 0], c: 0xd8dade, ch: 's' });
    b.add(K.cone(0.14, 0.4, 8), { p: [0, 0, 0.9], r: [PI / 2, 0, 0], c: 0xb03030 });
    for (let k = 0; k < 4; k++)
      b.group({ r: [0, 0, (k * PI) / 2] }, g => g.add(K.box(0.02, 0.4, 0.35), { p: [0, 0.2, -0.6], c: 0x3a3f45 }));
    b.add(K.cyl(0.11, 0.06, 0.2, 8), { p: [0, 0, -0.8], r: [PI / 2, 0, 0], c: 0xffb050, ch: 'g' });
    return b;
  };
}
{
const {PAL,TAU}=K,PI=Math.PI;
const NOIRC=0x15181d,OR=PAL.gold,ORD=PAL.goldD;
const PEAUX=[PAL.skin,0xc68e60,0xf2cfaa,0x9a6a45];
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const HY=1.45,HR=.21;                       // centre et rayon de la tête
const tete=(b,sk)=>{b.add(K.sph(HR,7,4),{p:[0,HY,0],s:[1,.96,1],c:sk,flat:false,jit:0});
  b.sym(sd=>b.add(K.oct(.034),{p:[sd*.078,HY+.025,-.186],s:[1,1.3,.5],c:NOIRC,jit:0}));
  b.add(K.cone(.028,.065,4),{p:[0,HY-.025,-.21],r:[-PI/2,0,0],c:K.shade(sk,.86),jit:0});
  b.add(K.box(.085,.016,.02),{p:[0,HY-.085,-.178],c:K.shade(sk,.5),jit:0});};
const jambe=(l,sd,o)=>{const x=sd*.115;l.add(K.box(.15,.11,.28,.86,.75),{p:[x,.055,-.03],c:o.bot,jit:.04});
  l.add(K.cyl(.082,.07,.52,5,{open:true}),{p:[x,.36,0],c:o.jam,c2:o.jam2||o.jam});
  if(o.rev!==undefined)l.add(K.cyl(.092,.08,.07,5,{open:true}),{p:[x,.15,0],c:o.rev,jit:0});};
const bras=(a,sd,x,o)=>{a.add(K.cyl(.074,.062,.4,5),{p:[sd*x,1.0,0],c:o.man,c2:o.man2||o.man});
  if(o.rev!==undefined)a.add(K.cyl(.07,.07,.06,5,{open:true}),{p:[sd*x,.83,0],c:o.rev,jit:0});
  a.add(K.ico(.068,0),{p:[sd*x,.755,-.008],s:[.85,1,1],c:o.main,jit:.04});};
const buste=(b,G,c,c2)=>b.add(K.cyl(.25*G,.215*G,.62,6,{a0:PI/6}),{p:[0,.93,0],s:[1,1,.8],c,c2:c2===undefined?c:c2,jit:.05});
const anneau=(b,y,rt,rb,h,c,o={})=>b.add(K.cyl(rt,rb,h,o.seg||6,{open:true,a0:PI/6}),{p:[0,y,o.z||0],s:[1,1,o.sz||.8],c,c2:o.c2===undefined?c:o.c2,ch:o.ch||'m',jit:o.jit===undefined?.04:o.jit});

MODELS['pnj.villageois']=ctx=>{const th=1,v=borne(Math.round(+ctx.v||0),0,2),b=K.make(800+th*10+v),lL=K.make(801+th*10+v),lR=K.make(802+th*10+v),aL=K.make(803+th*10+v),aR=K.make(804+th*10+v);
  const G=[1,1.16,.9][v],sk=PEAUX[(th*2+v)%4];let L,A;     // G : corpulence · L, A : habits des jambes et des bras
  {   // ---------------- Céleste : toge claire, galons d'or
    const T=[0xf3ecdc,0xdfe6f6,0xf2dfe6][v],TD=K.shade(T,.8),AC=[OR,0x4a5aa8,0xc9952a][v];
    buste(b,G,TD,T);anneau(b,.55,.215*G,.3*G,.34,TD,{c2:T});                                         // toge : buste et jupe longue
    anneau(b,.4,.305*G,.31*G,.045,OR,{jit:0});anneau(b,.74,.225*G,.225*G,.06,OR,{jit:0});            // ourlet et ceinture d'or
    b.add(K.box(.13,.6,.05),{p:[.02,.98,-.158*G],r:[0,0,.5],c:AC,jit:.03});                           // drapé en travers du buste
    b.add(K.oct(.05),{p:[-.17*G,1.21,-.14*G],s:[1,1,.6],c:OR,jit:0});                                  // agrafe à l'épaule
    tete(b,sk);
    if(v===0){b.add(K.dome(HR+.012,7,2),{p:[0,HY+.03,.02],c:0x6a4a2c,jit:.05});                        // cheveux bruns, couronne de laurier d'or
      b.add(K.cyl(.215,.225,.04,7,{open:true}),{p:[0,HY+.09,.02],r:[.18,0,0],c:OR,jit:0});
      b.sym(sd=>b.add(K.cone(.03,.09,3),{p:[sd*.19,HY+.14,-.05],r:[-.5,0,-sd*.3],c:OR,jit:0}));
    }else if(v===1){b.add(K.dome(HR+.03,7,3),{p:[0,HY+.02,.03],s:[1,1,1.05],c:0x3a4a98,c2:0x4a5aa8,jit:.04});   // voile bleu nuit galonné, corpulente
      b.add(K.box(.36,.4,.05,.8,1),{p:[0,HY-.2,.19],r:[.15,0,0],c:0x3a4a98});
      b.add(K.cyl(.243,.243,.03,7,{open:true}),{p:[0,HY+.03,.03],c:OR,jit:0});
      b.add(K.oct(.035),{p:[0,HY+.13,-.2],s:[1,1.3,.6],c:OR,jit:0});
    }else{b.add(K.cyl(.19,.215,.07,7,{open:true}),{p:[0,HY+.03,.03],c:PAL.white,jit:.03});               // ancien : couronne de cheveux blancs, barbe, diadème
      b.add(K.cone(.11,.24,5),{p:[0,HY-.2,-.13],r:[PI-.25,0,0],c:PAL.white,c2:0xd8d4c8,jit:.04});
      b.add(K.cyl(.2,.2,.03,7,{open:true}),{p:[0,HY+.115,0],r:[.2,0,0],c:OR,jit:0});b.add(K.oct(.035),{p:[0,HY+.15,-.19],c:0x7ff3ff,jit:0});
      b.add(K.prism([[-.2,0],[.2,0],[.27,.75],[-.27,.75]],.03),{p:[0,1.2,.21*G],r:[PI/2-.12,0,0],c:0xc9952a,c2:OR,jit:.05});}   // cape d'or dans le dos
    L={jam:sk,bot:[0xb58652,0x8f6236,0xb58652][v],rev:OR};A={man:sk,man2:T,rev:OR,main:sk};
  }
  jambe(lL,-1,L);jambe(lR,1,L);const ax=.25*G+.07;bras(aL,-1,ax,A);bras(aR,1,ax,A);
  const an=ph=>[{k:'rot',axis:'x',amp:.5,sp:6,ph}];
  return{parts:[{name:'corps',b},
      {name:'legL',b:lL,parent:'corps',pivot:[-.115,.62,0],anim:an(0)},{name:'legR',b:lR,parent:'corps',pivot:[.115,.62,0],anim:an(PI)},
      {name:'armL',b:aL,parent:'corps',pivot:[-ax,1.2,0],anim:an(PI)},{name:'armR',b:aR,parent:'corps',pivot:[ax,1.2,0],anim:an(0)}],
    bake:{ground:.1,groundH:.3,map:{s:'m',x:'g'}},h:1.7,r:.35};};

const renard=()=>{const b=K.make(861),t=K.make(862),q=K.make(863),W=0xf6f3ea,WD=0xcfd6e6,LU=0x9ff6ff;   // renard blanc à queue lumineuse (≈ 0,6 m)
  b.add(K.sph(.16,6,4),{p:[0,.3,.06],s:[1,1,1.85],c:WD,c2:W,flat:false,jit:0});
  b.add(K.cone(.13,.2,5),{p:[0,.32,-.2],r:[-1.9,0,0],c:W,jit:.04});                                           // jabot
  for(const sd of[1,-1])for(const z of[-.14,.26]){b.add(K.cyl(.04,.032,.2,4,{open:true}),{p:[sd*.085,.12,z],c:W,c2:WD});b.add(K.box(.07,.04,.1,.8,.8),{p:[sd*.085,.02,z-.015],c:0x3a4a78,jit:0});}   // pattes aux bouts bleu nuit
  b.add(K.cyl(.1,.11,.035,6,{open:true}),{p:[0,.37,-.2],r:[-.6,0,0],c:OR,jit:0});                              // collier d'or
  t.add(K.sph(.125,6,4),{p:[0,.47,-.3],s:[1,.92,1],c:W,flat:false,jit:0});
  t.add(K.cone(.07,.17,5),{p:[0,.44,-.44],r:[-PI/2-.1,0,0],c:W,c2:WD,jit:.03});t.add(K.oct(.024),{p:[0,.435,-.53],c:NOIRC,jit:0});
  t.sym(sd=>{t.add(K.cone(.05,.15,4),{p:[sd*.075,.6,-.27],r:[.1,0,-sd*.25],c:W,c2:0x3a4a78,jit:.03});t.add(K.oct(.024),{p:[sd*.06,.495,-.405],s:[.6,1.2,.6],c:0xffcf5a,ch:'g',jit:0});});
  q.add(K.tube([[0,.33,.33],[0,.4,.52],[0,.53,.66],[0,.64,.69]],[.05,.11,.115,.08],5),{c:WD,c2:W,jit:.04});
  q.add(K.tube([[0,.63,.69],[0,.74,.68],[0,.83,.62]],[.085,.06,0],5),{c:LU,c2:0xffffff,ch:'g',jit:0});
  return{parts:[{name:'corps',b},{name:'tete',b:t,parent:'corps',pivot:[0,.4,-.22],anim:[{k:'rot',axis:'x',amp:.1,sp:2.2},{k:'rot',axis:'y',amp:.25,sp:.9}]},
    {name:'queue',b:q,parent:'corps',pivot:[0,.33,.33],anim:[{k:'rot',axis:'y',amp:.45,sp:3.5}]}],bake:{ground:.1,groundH:.2},h:.9};};
MODELS['pnj.animal']=ctx=>renard();
MODELS['pnj.guide']=ctx=>{const r=MODELS['pnj.villageois']({v:0}),b=r.parts[0].b,aR=r.parts[4].b,BLEU=0x3fa7c9;
  b.add(K.cyl(.31,.31,.035,10),{p:[0,HY+.175,0],c:OR,jit:0});
  b.add(K.cone(.2,.44,8),{p:[0,HY+.4,0],c:OR,c2:ORD,jit:.02});
  b.add(K.oct(.075),{p:[0,HY+.7,0],c:0xfff3b0,ch:'g',jit:0});
  b.add(K.cyl(.2,.22,.11,6,{open:true,a0:PI/6}),{p:[0,1.21,0],s:[1,1,.82],c:BLEU,jit:.03});
  b.add(K.box(.09,.3,.04),{p:[.09,1.02,-.19],r:[0,0,-.12],c:BLEU,jit:.02});
  aR.add(K.box(.21,.27,.07),{p:[.32,.73,-.11],r:[.25,0,0],c:0x7a3b2e,jit:.02});aR.add(K.box(.17,.23,.075),{p:[.32,.73,-.11],r:[.25,0,0],c:0xf3ead2,jit:0});
  return r;};
}
const MODELS_JEU=Object.assign({},MODELS);const PROPOS_ERR=[];
try{(()=>{
{
  const PI = Math.PI;
  const ROUGE = 0xb5352b,
    ROUGE_BRULE = 0x5a2420,
    CAISSE = 0xd9d2c3,
    SUIE = 0x2b2725,
    NOIR = 0x1b1a19,
    PNEU = 0x1c1e21,
    ACIER = 0x6b7078,
    VERRE = 0x2e3a44;
  const F = K.EL.feu;
  const langue = (b, p, h, r, ry, rx, rz, sombre) =>
    b.add(K.cone(r, h, 5), {
      p: [p[0], p[1] + h / 2, p[2]],
      r: [rx, ry, rz],
      c: sombre ? F.dark : F.main,
      c2: F.glow,
      ch: 'g',
      jit: 0
    });
  const foyer = (b, p, taille, graine, large = 1) => {
    const R = K.rng(graine);
    langue(b, p, taille, 0.22 * taille * large, 0, 0, 0, true);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + R() * 0.6,
        d = (0.18 + R() * 0.22) * taille * large,
        h = taille * (0.45 + R() * 0.45);
      langue(
        b,
        [p[0] + Math.cos(a) * d, p[1], p[2] + Math.sin(a) * d],
        h,
        0.13 * taille * large,
        a,
        Math.sin(a) * 0.25,
        -Math.cos(a) * 0.25,
        i % 3 === 0
      );
    }
    b.add(K.ico(0.2 * taille * large, 0), { p: [p[0], p[1] + 0.05, p[2]], c: F.dark, ch: 'g', jit: 0.1 });
  };

  MODELS['camion.feu'] = ctx => {
    const b = K.make(4207);
    b.add(
      K.prism(
        [
          [-2.2, -3.6],
          [-0.6, -4.4],
          [1.6, -4.0],
          [2.6, -2.2],
          [2.3, 0.6],
          [2.8, 2.6],
          [1.4, 4.6],
          [-1.2, 4.4],
          [-2.7, 2.4],
          [-2.4, -0.4]
        ],
        0.02
      ),
      { p: [0, 0.005, 0], c: 0x262422, jit: 0.04 }
    );
    b.add(K.cyl(1.1, 1.1, 0.02, 9), { p: [0.9, 0.012, 3.9], s: [1, 1, 0.7], c: 0x141414, ch: 's', jit: 0 });

    b.group({ p: [0, 0, 0], r: [0.025, 0, 0.035] }, b => {
      b.add(K.box(1.9, 0.32, 7.3), { p: [0, 0.82, -0.05], c: 0x2a2c30 });
      b.sym(s => b.add(K.box(0.14, 0.42, 7.5), { p: [s * 0.88, 0.78, -0.05], c: SUIE }));
      for (const [x, z, plat] of [
        [1.05, 2.55, true],
        [-1.05, 2.55, false],
        [1.05, -1.75, false],
        [-1.05, -1.75, false],
        [1.05, -2.85, false],
        [-1.05, -2.85, false]
      ]) {
        const ry = plat ? 0.38 : 0.5;
        b.add(K.cyl(0.5, 0.5, 0.38, 12), {
          p: [x, ry, z],
          r: [0, 0, PI / 2],
          s: plat ? [0.76, 1, 1] : 1,
          c: PNEU
        });
        b.add(K.cyl(0.26, 0.26, 0.4, 8), { p: [x * 1.01, ry, z], r: [0, 0, PI / 2], c: plat ? 0x4a4644 : ACIER, ch: 's' });
        b.add(K.cyl(0.08, 0.08, 0.44, 6), { p: [x * 1.02, ry, z], r: [0, 0, PI / 2], c: NOIR });
      }
      b.sym(s => b.add(K.box(0.42, 0.1, 2.3), { p: [s * 1.05, 1.08, -2.3], c: SUIE }));

      b.add(K.box(2.3, 1.95, 1.85, 0.97, 0.94), { p: [0, 1.98, 2.78], c: ROUGE, c2: ROUGE_BRULE, ao: 0.15 });
      b.add(K.box(2.36, 0.3, 1.9), { p: [0, 0.98, 2.78], c: 0x3a3a3c });
      b.sym(s => b.add(K.box(0.18, 0.08, 0.5), { p: [s * 1.2, 0.78, 3.2], c: ACIER, ch: 's' }));
      b.add(K.box(1.95, 0.8, 0.06), { p: [0, 2.42, 3.71], r: [-0.08, 0, 0], c: VERRE, ch: 's' });
      b.add(K.box(0.07, 0.85, 0.08), { p: [0, 2.42, 3.72], r: [-0.08, 0, 0], c: NOIR });
      for (let i = 0; i < 5; i++) {
        const R = b.rnd() - 0.5;
        b.add(K.tet(0.12 + b.rnd() * 0.08), {
          p: [R * 1.6, 2.1 + b.rnd() * 0.6, 3.74],
          r: [b.rnd() * 3, b.rnd() * 3, 0],
          s: [1, 1, 0.2],
          c: 0x8fb4c4,
          ch: 's',
          jit: 0
        });
      }
      b.sym(s => {
        b.add(K.box(0.05, 0.65, 1.05), { p: [s * 1.16, 2.45, 2.95], c: 0x1e2226, ch: 's' });
        b.add(K.box(0.04, 0.9, 0.04), { p: [s * 1.16, 1.75, 2.35], c: NOIR });
        b.add(K.box(0.04, 0.05, 0.2), { p: [s * 1.17, 1.9, 3.0], c: ACIER, ch: 's' });
        b.group({ p: [s * 1.3, 2.4, 3.45], r: s > 0 ? [0, 0, 0] : [0.6, 0, -0.5] }, b => {
          b.add(K.box(0.24, 0.05, 0.05), { p: [-s * 0.1, 0, 0], c: NOIR });
          b.add(K.box(0.08, 0.42, 0.24), { p: [s * 0.04, -0.05, 0], c: 0x2a2a2c });
        });
      });
      b.add(K.box(1.5, 0.55, 0.08), { p: [0, 1.45, 3.72], c: 0x26282b });
      for (let i = 0; i < 4; i++) b.add(K.box(1.45, 0.05, 0.06), { p: [0, 1.25 + i * 0.13, 3.76], c: ACIER, ch: 's', jit: 0 });
      b.add(K.box(2.45, 0.26, 0.24), { p: [0.05, 1.0, 3.82], r: [0, 0.07, -0.06], c: ACIER, ch: 's' });
      b.add(K.box(0.36, 0.2, 0.06), { p: [-0.8, 1.48, 3.74], c: 0xfff3c4, ch: 'g', jit: 0 });
      b.add(K.box(0.36, 0.2, 0.06), { p: [0.8, 1.48, 3.74], c: 0x2a2826 });
      b.add(K.box(1.1, 0.16, 0.04), { p: [0, 2.94, 3.66], c: 0xe8c54a, jit: 0 });
      b.add(K.box(2.1, 0.08, 0.35), { p: [0, 2.98, 3.62], r: [0.25, 0, 0], c: SUIE });
      b.add(K.cyl(0.11, 0.13, 0.16, 8), { p: [0.6, 3.02, 2.4], c: 0xe8862a, ch: 's' });
      b.add(K.cyl(0.08, 0.08, 1.9, 8), { p: [-1.05, 2.1, 1.75], c: SUIE, ch: 's' });

      const ZC = -1.02,
        LC = 5.3,
        Y0 = 1.02,
        HC = 2.55;
      b.add(K.box(2.4, 0.12, LC), { p: [0, Y0, ZC], c: 0x3c3632 });
      b.add(K.box(2.2, 0.5, 2.0), { p: [0, Y0 + 0.3, ZC + 0.4], c: 0x241c18, c2: 0x7a2a14, jit: 0.1 });
      b.sym(s =>
        b.add(K.box(0.07, HC, LC), {
          p: [s * 1.2, Y0 + HC / 2, ZC],
          c: CAISSE,
          c2: K.shade(SUIE, 1.3),
          ao: 0.1,
          jit: 0.05
        })
      );
      b.add(K.box(2.4, HC, 0.07), { p: [0, Y0 + HC / 2, ZC + LC / 2], c: CAISSE, c2: SUIE });
      b.sym(s => {
        for (let i = 0; i <= 6; i++)
          b.add(K.box(0.05, HC, 0.07), { p: [s * 1.24, Y0 + HC / 2, ZC - LC / 2 + 0.1 + i * ((LC - 0.2) / 6)], c: 0x8a8d92, c2: SUIE, ch: 's' });
        b.add(K.box(0.08, 0.1, LC), { p: [s * 1.24, Y0 + HC, ZC], c: 0x5d6066, ch: 's' });
        b.add(K.box(0.08, 0.12, LC), { p: [s * 1.24, Y0 + 0.06, ZC], c: 0x5d6066, ch: 's' });
      });
      b.sym(s => b.add(K.box(0.02, 1.3, 2.2), { p: [s * 1.245, Y0 + HC - 0.6, ZC + 0.4], c: SUIE, jit: 0.1 }));
      b.add(K.box(0.02, 0.35, 1.8), { p: [1.25, Y0 + 1.0, ZC - 1.5], c: 0xe8c54a, jit: 0 });
      b.add(K.box(0.02, 0.35, 0.5), { p: [1.25, Y0 + 1.0, ZC - 0.35], c: 0x6a5a2a, jit: 0 });
      const ZT = Y0 + HC;
      b.add(K.box(2.4, 0.07, 2.1), { p: [0, ZT, ZC - LC / 2 + 1.05], c: CAISSE, c2: SUIE });
      b.add(K.box(2.4, 0.07, 1.1), { p: [0, ZT, ZC + LC / 2 - 0.55], c: SUIE });
      b.add(K.box(1.0, 0.06, 0.9), { p: [0.75, ZT + 0.25, ZC - 0.3], r: [0.5, 0.2, -0.5], c: NOIR });
      b.add(K.box(1.2, 0.06, 0.7), { p: [-0.6, ZT + 0.2, ZC + 1.35], r: [-0.6, -0.1, 0.3], c: NOIR });
      const ZA = ZC - LC / 2;
      b.add(K.box(1.18, HC - 0.1, 0.06), { p: [0.6, Y0 + HC / 2, ZA], c: CAISSE, c2: K.shade(SUIE, 1.4) });
      b.add(K.box(0.06, HC - 0.2, 0.08), { p: [0.6, Y0 + HC / 2, ZA - 0.05], c: ACIER, ch: 's' });
      b.group({ p: [-1.2, Y0 + HC / 2 - 0.1, ZA], r: [0, 1.9, 0.08] }, b => {
        b.add(K.box(1.18, HC - 0.2, 0.06), { p: [0.6, 0, 0], c: CAISSE, c2: K.shade(SUIE, 1.4) });
        b.add(K.box(0.06, HC - 0.3, 0.08), { p: [0.6, 0, -0.05], c: ACIER, ch: 's' });
      });
      b.sym(s => b.add(K.box(0.25, 0.14, 0.06), { p: [s * 0.95, 0.85, ZA - 0.03], c: 0x8a1a14, jit: 0 }));
      b.add(K.box(2.2, 0.16, 0.16), { p: [0, 0.62, ZA - 0.05], c: SUIE });
    });

    b.add(K.box(0.6, 0.45, 0.5), { p: [-2.0, 0.22, -3.6], r: [0, 0.5, 0], c: 0x8a6a44, c2: SUIE });
    b.add(K.box(0.5, 0.35, 0.45), { p: [-1.7, 0.18, -4.3], r: [0.1, -0.3, 0.2], c: 0x9a7a52 });
    b.add(K.torus(0.4, 0.15, 6, 12), { p: [2.2, 0.15, -3.2], r: [PI / 2, 0, 0.3], c: PNEU });
    b.add(K.box(0.8, 0.04, 0.5), { p: [1.9, 0.03, 4.3], r: [0, 0.8, 0.05], c: ROUGE_BRULE });
    b.add(K.box(0.5, 0.04, 0.3), { p: [-1.8, 0.03, 3.9], r: [0, -0.4, 0.1], c: ACIER, ch: 's' });
    for (let i = 0; i < 9; i++) {
      const a = b.rnd() * 2 * PI,
        d = 1.9 + b.rnd() * 1.2;
      b.add(K.ico(0.06 + b.rnd() * 0.05, 0), {
        p: [Math.cos(a) * d, 0.04, Math.sin(a) * d * 1.4],
        c: i % 2 ? F.main : F.dark,
        ch: 'g',
        jit: 0
      });
    }

    const feuCaisse = K.make(4210);
    foyer(feuCaisse, [0, 3.0, -0.6], 3.2, 11, 1.0);
    foyer(feuCaisse, [0.5, 3.0, 0.4], 2.3, 12);
    foyer(feuCaisse, [-0.5, 3.0, -1.4], 2.1, 13);
    const feuCabine = K.make(4211);
    foyer(feuCabine, [0, 2.1, 2.9], 1.9, 21, 1.1);
    foyer(feuCabine, [1.05, 2.2, 2.95], 0.9, 22);
    foyer(feuCabine, [-1.05, 2.2, 2.95], 1.0, 23);
    foyer(feuCabine, [0, 3.0, 2.7], 1.6, 24);
    const feuMoteur = K.make(4212);
    foyer(feuMoteur, [0.2, 0.9, 3.95], 1.2, 31, 1.1);
    foyer(feuMoteur, [1.25, 0.15, 2.55], 0.8, 32);

    const fumee = K.make(4213);
    for (let i = 0; i < 11; i++) {
      const t = i / 10,
        r = 0.7 + t * 1.1;
      fumee.add(K.ico(r, 1), {
        p: [Math.sin(i * 1.7) * 0.4 * (1 + t), 6.6 + t * 5.5, -0.9 - t * 3.4 + Math.cos(i * 2.3) * 0.3],
        r: [i, i * 2, 0],
        c: K.mix(0x4a4644, 0x9c9894, t),
        jit: 0.06
      });
    }

    return {
      parts: [
        { name: 'body', b },
        {
          name: 'feuCaisse',
          b: feuCaisse,
          parent: 'body',
          pivot: [0, 3.0, -0.6],
          anim: [
            { k: 'scl', axis: 'y', amp: 0.16, sp: 7.5 },
            { k: 'rot', axis: 'y', amp: 0.08, sp: 3.1 }
          ]
        },
        {
          name: 'feuCabine',
          b: feuCabine,
          parent: 'body',
          pivot: [0, 2.1, 2.9],
          anim: [
            { k: 'scl', axis: 'y', amp: 0.18, sp: 8.7, ph: 1.3 },
            { k: 'rot', axis: 'z', amp: 0.04, sp: 4.1 }
          ]
        },
        {
          name: 'feuMoteur',
          b: feuMoteur,
          parent: 'body',
          pivot: [0.6, 0.5, 3.4],
          anim: [{ k: 'scl', axis: 'y', amp: 0.22, sp: 10, ph: 2.4 }]
        },
        {
          name: 'fumee',
          b: fumee,
          parent: 'body',
          pivot: [0, 6.6, -0.9],
          anim: [
            { k: 'pos', axis: 'y', amp: 0.35, sp: 0.9 },
            { k: 'scl', axis: 'x', amp: 0.06, sp: 0.7 }
          ]
        }
      ],
      bake: { ground: 0.2, groundH: 0.6 }
    };
  };
  MODELS['camion.feu'].nom = 'Camion en feu';
  MODELS['camion.feu'].az = 40;
  MODELS['camion.feu'].el = 14;
  MODELS['camion.feu'].origine = { de: 'claude' };
  MODELS['camion.feu'].categorie = 'Véhicules';
  MODELS['camion.feu'].categorieIcone = 'boite';
}
})();}catch(e){PROPOS_ERR.push("modeles/toit/camion-feu.js"+' : '+e.message);}
const PROPOS=Object.keys(MODELS).filter(k=>MODELS[k]!==MODELS_JEU[k]);
(window.LOTS=window.LOTS||{})["toit.html"]={MODELS,MODELS_JEU,PROPOS,PROPOS_ERR,CAT:{"jeu":"toit","titre":"Dernier Toit","groupes":[{"nom":"Immeuble et ville","items":[{"k":"imm","id":"imm","n":"Immeuble","t":"std","az":28,"info":"26 × 26 m · 5 niveaux + toit","ref":1},{"k":"volets","id":"volets","n":"Volets des fenêtres","t":"std","sel":[{"id":"open","nom":"Volets","vals":[["0","Fermés"],["1","Ouverts"]]}],"info":"Façades de l’immeuble"},{"k":"ville","id":"ville","n":"Ville (place et avenues)","t":"std","sel":[{"id":"geante","nom":"Avenue","vals":[["0","Normale"],["1","Géante (mode fuite)"]]}],"ref":0,"info":"280 m de côté"},{"k":"tyro","id":"tyro","n":"Tyroliennes et passerelles","t":"std","ref":0}]},{"nom":"Tourelles et barricades","items":[{"k":"tour.mg","id":"tour.mg","n":"Tourelle mitrailleuse","t":"std"},{"k":"tour.la","id":"tour.la","n":"Tourelle laser","t":"std"},{"k":"tour.mo","id":"tour.mo","n":"Tourelle mortier","t":"std"},{"k":"tour.fl","id":"tour.fl","n":"Tourelle lance-flammes","t":"std"},{"k":"barricade","id":"barricade","n":"Barricade de route","t":"std","sel":[{"id":"n","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}]},{"k":"mur","id":"mur","n":"Mur d’avenue","t":"std","sel":[{"id":"long","nom":"Longueur","vals":[["0","15 m"],["1","32 m (mode fuite)"]]}],"ref":0},{"k":"nid","id":"nid","n":"Nid de sacs de sable","t":"std"}]},{"nom":"Zombies","items":[{"id":"zombie","n":"Zombie","t":"std","tpl":"z.{tenue}.{pose}","az":25,"sel":[{"id":"tenue","nom":"Tenue","vals":[["a","Rôdeur (chemise bleu canard)"],["b","Rôdeur (chemise claire tachée)"],["c","Coureur (sweat rouge)"],["d","Colosse (bleu de travail)"],["e","Sprinteur (veste jaune)"],["f","Casseur (casque et gilet orange)"],["g","Porteur (sac d’argent)"],["h","Hurleur (blouse d’hôpital)"]]},{"id":"pose","nom":"Pose","vals":[["w1","Debout, bras tendus"],["w0","Marche, pas 1"],["w2","Marche, pas 2"],["c0","Escalade 1"],["c1","Escalade 2"],["lie","À terre"]]}]}]},{"nom":"Objets","items":[{"k":"heli","id":"heli","n":"Hélicoptère des secours","t":"std","ref":0},{"k":"boutique","id":"boutique","n":"Boutique (station d’achat)","t":"std"},{"k":"leurre","id":"leurre","n":"Leurre","t":"std"},{"k":"missile","id":"missile","n":"Missile","t":"std"},{"k":"cloison","id":"cloison","n":"Cloison cassable","t":"std","sel":[{"id":"lv","nom":"Teinte","vals":[["0","Étage 0"],["1","Étage 1"],["2","Étage 2"],["3","Étage 3"],["4","Étage 4"]]},{"id":"bad","nom":"État","vals":[["0","Intacte"],["1","Abîmée"]]}]},{"k":"trou","id":"trou","n":"Trou dans une cloison","t":"std"},{"k":"gravats","id":"gravats","n":"Gravats","t":"std"},{"k":"planche","id":"planche","n":"Planche de barricade","t":"std","sel":[{"id":"v","nom":"Bois","vals":[["0","Clair"],["1","Grisé"]]}]}]},{"nom":"Héros","items":[{"k":"hero.braise","id":"hero.braise","n":"Braise (mage de feu)","t":"hero","el0":"feu","az":205,"info":"Regarde vers −Z · feu d’origine"},{"k":"hero.roc","id":"hero.roc","n":"Roc (tank)","t":"hero","el0":"terre","az":205,"info":"Regarde vers −Z · terre d’origine"},{"k":"hero.sylve","id":"hero.sylve","n":"Sylve","t":"hero","el0":"bois","az":205,"info":"Regarde vers −Z · bois d’origine"},{"k":"hero.volt","id":"hero.volt","n":"Volt","t":"hero","el0":"elec","az":205,"info":"Regarde vers −Z · élec d’origine"},{"k":"hero.ondine","id":"hero.ondine","n":"Ondine","t":"hero","el0":"eau","az":205,"info":"Regarde vers −Z · eau d’origine"},{"k":"hero.zephyr","id":"hero.zephyr","n":"Zéphyr","t":"hero","el0":"vent","az":205,"info":"Regarde vers −Z · vent d’origine"}]},{"nom":"Armes","items":[{"k":"vm.pistolet","id":"vm.pistolet","n":"Pistolet","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.assaut","id":"vm.assaut","n":"Fusil d’assaut","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.sniper","id":"vm.sniper","n":"Fusil de précision","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.fusil","id":"vm.fusil","n":"Fusil","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pompe","id":"vm.pompe","n":"Fusil à pompe","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.lance","id":"vm.lance","n":"Lance-flammes","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pelle","id":"vm.pelle","n":"Pelle","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.marteau","id":"vm.marteau","n":"Marteau","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.masse","id":"vm.masse","n":"Masse","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.leurre","id":"vm.leurre","n":"Leurre","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.radio","id":"vm.radio","n":"Radio (frappe aérienne)","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.grappin","id":"vm.grappin","n":"Grappin","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0}]},{"nom":"Habitants","items":[{"k":"pnj.villageois","id":"pnj.villageois","n":"Villageois","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}],"az":205},{"k":"pnj.animal","id":"pnj.animal","n":"Animal","t":"std","az":205},{"k":"pnj.guide","id":"pnj.guide","n":"Guide","t":"std","az":205}]}]}};
})();
