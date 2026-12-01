// [lobby/combat-comp.js] Les compétences et les ultimes des six héros au lobby (V15.4), sur le modèle de L'Île des Cinq (regles/heros.js : mêmes chiffres BAL, mêmes bonus des arbres abDmg, abRad, uDmg, uRad, uDur, uExtra, kLen, kDur, la maîtrise de l'élément en plus).
// Roc : Rempart · Onde de choc ; Sylve : Entraves · Gardiens ; Volt : Fulgurance · Déchaînement ; Braise : Orbe · Météores ; Ondine : Répulsion · Sanctuaire ; Zéphyr : Bond · Tir perçant.
// Au lobby, la compétence se recharge en 3 s et l'ultime en 10 s. Les effets touchent les mannequins et les autres joueurs (dégâts, recul, ralentissement : jamais personne ne meurt), jamais le village.
// Un lancer a un « contexte » c : mine (c'est moi : je calcule les dégâts et je me déplace ; sinon je ne fais que montrer l'effet d'un autre joueur), E (l'élément du héros : sa couleur et son effet), m (ses bonus),
// la place (x, y, z, yaw) et p (ce qui part dans le message : tx, tz le point visé, ex, ez la fin d'un bond, pts des points). Chaque sort rend p (ou false s'il ne peut pas partir).
// le point que je vise (le sol ou un obstacle à moins de maxD m), sinon un point devant moi
function cbAimPt(maxD) {
  const o = cbEye(),
    c = Math.cos(LB.pitch),
    d = [-Math.sin(LB.yaw) * c, Math.sin(LB.pitch), -Math.cos(LB.yaw) * c],
    ray = cbRay(o, d, maxD, []);
  if (ray.kind !== 'vide') return [o[0] + d[0] * ray.t, o[2] + d[2] * ray.t];
  const f = Math.min(maxD, 10);
  return [LB.x - Math.sin(LB.yaw) * f, LB.z - Math.cos(LB.yaw) * f];
}
// jusqu'où un bond va depuis (x, z) dans le sens (dx, dz) : il s'arrête contre un obstacle ou au bord de l'île
function cbDashEnd(x, z, dx, dz, len) {
  const cer = lobCercles(true);
  let d = 0;
  for (; d < len; d += 0.5) {
    const nx = x + dx * (d + 0.5),
      nz = z + dz * (d + 0.5);
    if (Math.hypot(nx, nz) > RI - 1.6) break;
    if (cer.some(o => Math.hypot(nx - o[0], nz - o[1]) < o[2] && Math.hypot(x - o[0], z - o[1]) >= o[2])) break;
  }
  return [x + dx * d, z + dz * d];
}
// une zone qui dure : upd(zn, dt) à chaque image (rend vrai pour s'arrêter), fin(zn) à la fin
function cbZone(zn) {
  zn.t = 0;
  CB.zones.push(zn);
  return zn;
}
function cbZonesTick(dt, now) {
  for (let i = CB.zones.length - 1; i >= 0; i--) {
    const z = CB.zones[i];
    z.t += dt;
    let end = z.t >= z.T;
    if (!end && z.upd && z.upd(z, dt)) end = true;
    if (end) {
      if (z.fin) z.fin(z);
      CB.zones.splice(i, 1);
    }
  }
  // un ralentissement ou un étourdissement se voit : un anneau sous les pieds du mannequin
  for (const M of CB.mans) cbStatut(M.g, M.stun > 0 ? 0xffd93b : 0x3fa9ff, M.stun > 0 || M.slow > 0, now);
  if (typeof LN === 'object' && LN.av)
    for (const id in LN.av) {
      const o = LN.av[id];
      cbStatut(o.g, 0x3fa9ff, (o.slowT || 0) > now, now);
    }
}
function cbStatut(g, col, on, now) {
  let r = g.userData.stat;
  if (!on) {
    if (r) r.visible = false;
    return;
  }
  if (!r) {
    r = g.userData.stat = new THREE.Mesh(
      cbRingG,
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        opacity: 0.85
      })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.12;
    g.add(r);
  }
  r.material.color.setHex(col);
  r.visible = true;
  r.scale.setScalar(0.9 + 0.12 * Math.sin(now / 120));
}
// un disque au sol (flaque, braises, ronces, sanctuaire) : zn.d est son mesh
function cbDisc(x, z, r, col, op) {
  const m = new THREE.Mesh(
    cbDiscG,
    new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: op,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, hAt(x, z) + 0.12, z);
  m.scale.setScalar(r);
  lob.add(m);
  return m;
}
const cbOff = m => {
  lob.remove(m);
  m.material.dispose();
};
// un éclair en zigzag entre deux points
function cbZig(x1, y1, z1, x2, y2, z2, el, w, dur, n) {
  let px = x1,
    py = y1,
    pz = z1;
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      j = i === n ? 0 : 0.7;
    const x = x1 + (x2 - x1) * u + (cbR() - 0.5) * j,
      y = y1 + (y2 - y1) * u,
      z = z1 + (z2 - z1) * u + (cbR() - 0.5) * j;
    cbBeam(px, py, pz, x, y, z, el, w, dur, i % 2 ? 0xffffff : undefined);
    px = x;
    py = y;
    pz = z;
  }
}
const cbSh = (x, z) => (Math.hypot(x, z) < RI ? hAt(x, z) : 0);
// ---------- Roc : Rempart · Onde de choc ----------
function cbRempart(c) {
  const fx = -Math.sin(c.yaw),
    fz = -Math.cos(c.yaw),
    cx = c.x + fx * 5,
    cz = c.z + fz * 5,
    W = 1.9;
  let bl = [];
  for (let k = -2; k <= 2; k++) bl.push([cx - fz * k * W, cz + fx * k * W]);
  if (c.mine) {
    // il ne ferme pas un passage : seuls les blocs qui tiennent (ni dans un obstacle, ni sur moi) se dressent
    const cer = lobCercles(true);
    bl = bl.filter(
      b =>
        Math.hypot(b[0], b[1]) < RI - 3 &&
        Math.hypot(b[0] - c.x, b[1] - c.z) > 1.5 &&
        !cer.some(o => Math.hypot(b[0] - o[0], b[1] - o[1]) < o[2] + 0.9)
    );
    if (bl.length < 3) {
      toast('Pas la place pour le Rempart ici');
      return false;
    }
  }
  const T = 8 + (c.m.kDur || 0),
    ms = [],
    cols = [];
  for (const b of bl) {
    const y = cbSh(b[0], b[1]),
      m = new THREE.Mesh(cbBoxG, new THREE.MeshBasicMaterial({ color: 0x9a8668 }));
    m.scale.set(W * 0.96, 2.4, 1.3);
    m.rotation.y = c.yaw;
    m.position.set(b[0], y - 1.2, b[1]);
    lob.add(m);
    const top = new THREE.Mesh(
      cbBoxG,
      new THREE.MeshBasicMaterial({ color: cbCol(c.E), transparent: true, opacity: 0.8 })
    );
    top.scale.set(1, 0.08, 1);
    top.position.set(0, 0.54, 0);
    m.add(top);
    ms.push({ m, y });
    cbSmoke(b[0], y + 0.3, b[1], 3);
    cbBurst(b[0], y + 0.2, b[1], c.E, 4, 0.5);
    if (c.mine) {
      const col = [b[0], b[1], 1.0];
      CB.tmp.push(col);
      cols.push(col);
    }
  }
  SND.play('wood');
  SND.play('stone');
  cbZone({
    T,
    upd(z) {
      const up = Math.min(1, z.t / 0.25),
        dn = Math.min(1, (z.T - z.t) / 0.4);
      for (const q of ms) q.m.position.y = q.y - 1.2 + 1.2 * Math.min(up, dn) * 1;
    },
    fin() {
      for (const q of ms) {
        lob.remove(q.m);
        q.m.children.forEach(ch => ch.material.dispose());
        q.m.material.dispose();
      }
      for (const o of cols) {
        const i = CB.tmp.indexOf(o);
        if (i >= 0) CB.tmp.splice(i, 1);
      }
    }
  });
  return {};
}
function cbQuake(c) {
  const R = BAL.quakeR + (c.m.uRad || 0),
    dmg = BAL.quakeDmg * (1 + (c.m.uDmg || 0)),
    y = cbSh(c.x, c.z);
  cbRing(c.x, y, c.z, R, c.E, 0.7);
  cbRing(c.x, y, c.z, R * 0.6, c.E, 0.5, 1);
  cbRing(c.x, y, c.z, R * 0.3, 'terre', 0.35);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.283,
      sp = R * 1.3;
    cbPart(
      c.x,
      y + 0.3,
      c.z,
      Math.cos(a) * sp,
      2 + cbR() * 2,
      Math.sin(a) * sp,
      cbR() < 0.5 ? cbSmokeM : cbGM('terre'),
      0.6,
      1.8,
      6
    );
  }
  cbFlash(c.x, y + 0.8, c.z, 6, c.E);
  SND.play('quake');
  if (Math.hypot(LB.x - c.x, LB.z - c.z) < R * 2.5) CB.shake = 1;
  if (c.mine) cbAoe(c.x, c.z, R, dmg, c.E, { kn: 3, stun: BAL.quakeT + (c.m.uDur || 0) });
  return {};
}
// ---------- Volt : Fulgurance · Déchaînement ----------
function cbFulg(c) {
  const fx = -Math.sin(c.yaw),
    fz = -Math.cos(c.yaw),
    p = c.p || {};
  let ex = p.ex,
    ez = p.ez;
  if (c.mine) {
    const e = cbDashEnd(c.x, c.z, fx, fz, BAL.dashLen + (c.m.kLen || 0));
    ex = e[0];
    ez = e[1];
    cbSeg(c.x, c.z, ex, ez, 2.6, BAL.dashDmg * (1 + (c.m.abDmg || 0)), c.E, { slow: 1 });
    LB.x = ex;
    LB.z = ez;
  }
  const y = c.y + 1.2;
  cbZig(c.x, y, c.z, ex, y, ez, 'elec', 0.12, 0.4, 9);
  cbZig(c.x, y - 0.5, c.z, ex, y - 0.5, ez, c.E, 0.07, 0.3, 7);
  for (let i = 0; i <= 8; i++) cbBurst(c.x + ((ex - c.x) * i) / 8, y - 0.4, c.z + ((ez - c.z) * i) / 8, c.E, 2, 0.4);
  cbFlash(c.x, y, c.z, 3, 'elec');
  cbFlash(ex, y, ez, 3, 'elec');
  SND.play('zap');
  SND.play('thunder');
  return { ex: r1(ex), ez: r1(ez) };
}
function cbCloud(x, z, r, y) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(1, 14, 8),
    new THREE.MeshBasicMaterial({ color: 0x4d5282, transparent: true, opacity: 0.8, depthWrite: false })
  );
  m.scale.set(r * 0.9, 1.8, r * 0.9);
  m.position.set(x, y, z);
  lob.add(m);
  return m;
}
function cbStorm(c) {
  const R = BAL.stormR + (c.m.uRad || 0),
    T = BAL.stormT + (c.m.uDur || 0),
    dmg = BAL.stormDmg * (1 + (c.m.uDmg || 0)),
    y0 = cbSh(c.x, c.z),
    cl = cbCloud(c.x, c.z, R, y0 + 13);
  let zap = 0;
  SND.play('thunder');
  cbRing(c.x, y0, c.z, R, 'elec', 0.8);
  cbZone({
    T,
    upd(z, dt) {
      cl.position.x = c.x + Math.sin(z.t * 0.7) * 0.6;
      cl.material.opacity = 0.8 * Math.min(1, z.t / 0.5, (z.T - z.t) / 0.5);
      zap -= dt;
      if (zap > 0) return;
      zap = BAL.ultTick || 0.4;
      // trois éclairs à la fois : sur ce qui est dans le nuage ; sinon, au hasard sous lui (pour le spectacle)
      const cib = cbTargets()
        .filter(g => Math.hypot(g.x - c.x, g.z - c.z) < R)
        .sort(() => cbR() - 0.5)
        .slice(0, 3);
      if (!cib.length || !c.mine || cib.length < 1) {
        const a = cbR() * 6.283,
          rr = Math.sqrt(cbR()) * R,
          x = c.x + Math.cos(a) * rr,
          zz = c.z + Math.sin(a) * rr;
        cbZig(x, y0 + 13, zz, x, cbSh(x, zz), zz, 'elec', 0.14, 0.25, 6);
        cbBurst(x, cbSh(x, zz) + 0.2, zz, 'elec', 3, 0.5);
      }
      if (c.mine)
        for (const g of cib) {
          cbZig(g.x, y0 + 13, g.z, g.x, g.y + 1.2, g.z, 'elec', 0.16, 0.25, 6);
          cbHurt(g, dmg, c.E, { slow: 0.6 });
        }
      SND.play('thunder');
    },
    fin() {
      cbOff(cl);
    }
  });
  return {};
}
// ---------- Sylve : Entraves · Gardiens ----------
function cbEntraves(c) {
  const p = c.p || {},
    t = c.mine ? cbAimPt(26) : [p.tx, p.tz],
    R = BAL.ronceR + (c.m.abRad || 0),
    T = BAL.ronceT + (c.m.kDur || 0),
    dps = BAL.ronceDmg * (1 + (c.m.abDmg || 0)),
    y = cbSh(t[0], t[1]),
    d = cbDisc(t[0], t[1], R, 0x2f7d3a, 0.4),
    th = [];
  for (let i = 0; i < 16; i++) {
    const a = cbR() * 6.283,
      rr = Math.sqrt(cbR()) * R * 0.95,
      m = new THREE.Mesh(cbConeG, new THREE.MeshBasicMaterial({ color: i % 3 ? 0x3d7a34 : 0x6e4f33 }));
    m.position.set(
      t[0] + Math.cos(a) * rr,
      cbSh(t[0] + Math.cos(a) * rr, t[1] + Math.sin(a) * rr),
      t[1] + Math.sin(a) * rr
    );
    m.scale.set(0.35, 0.01, 0.35);
    lob.add(m);
    th.push({ m, h: 1 + cbR() * 1.5, ph: cbR() * 6 });
  }
  cbRing(t[0], y, t[1], R, c.E, 0.6);
  SND.play('wood');
  let tk = 0;
  cbZone({
    T,
    upd(z, dt) {
      const k = Math.min(1, z.t / 0.4, (z.T - z.t) / 0.4);
      d.material.opacity = 0.4 * k;
      for (const q of th) {
        const h = q.h * k * (1 + 0.1 * Math.sin(z.t * 4 + q.ph));
        q.m.scale.y = Math.max(0.01, h);
        q.m.position.y = cbSh(q.m.position.x, q.m.position.z) + h / 2;
      }
      tk -= dt;
      if (tk <= 0) {
        tk = 0.5;
        if (c.mine) cbAoe(t[0], t[1], R, dps * 0.5, c.E, { slow: 1.2 });
      }
    },
    fin() {
      cbOff(d);
      for (const q of th) cbOff(q.m);
    }
  });
  return { tx: r1(t[0]), tz: r1(t[1]) };
}
function cbGardiens(c) {
  const p = c.p || {},
    n = 3 + (c.m.uExtra || 0),
    T = 10 + (c.m.uDur || 0),
    dmg = BAL.gun * 3 * (1 + (c.m.uDmg || 0));
  let pts = p.pts;
  if (c.mine) {
    pts = [];
    const cer = lobCercles(true);
    for (const R of [5, 8, 11])
      for (let k = 0; k < 8 && pts.length < n; k++) {
        const a = k * 0.785 + R,
          x = c.x + Math.cos(a) * R,
          z = c.z + Math.sin(a) * R;
        if (Math.hypot(x, z) > RI - 2.5 || cer.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + 0.8)) continue;
        pts.push([r1(x), r1(z)]);
      }
  }
  const tw = (pts || []).slice(0, 6).map(q => {
    const g = new THREE.Group(),
      y = cbSh(q[0], q[1]),
      post = new THREE.Mesh(cbCylG, new THREE.MeshBasicMaterial({ color: 0x6e4f33 })),
      roof = new THREE.Mesh(cbConeG, new THREE.MeshBasicMaterial({ color: 0x3d7a34 })),
      orb = new THREE.Sprite(cbGM(c.E));
    post.scale.set(0.7, 2.4, 0.7);
    post.position.y = 1.2;
    roof.scale.set(1.6, 1, 1.6);
    roof.position.y = 2.9;
    orb.scale.setScalar(1.1);
    orb.position.y = 3.6;
    g.add(post, roof, orb);
    g.position.set(q[0], y, q[1]);
    g.scale.setScalar(0.01);
    lob.add(g);
    cbSmoke(q[0], y + 0.3, q[1], 2);
    return { g, x: q[0], z: q[1], y, cd: 0.3 + cbR() * 0.4 };
  });
  SND.play('wood');
  cbZone({
    T,
    upd(z, dt) {
      const k = Math.min(1, z.t / 0.35, (z.T - z.t) / 0.35);
      for (const q of tw) {
        q.g.scale.setScalar(Math.max(0.01, k));
        if (!c.mine) continue;
        q.cd -= dt;
        if (q.cd > 0) continue;
        let b = null,
          bd = 24;
        for (const g of cbTargets()) {
          const l = Math.hypot(g.x - q.x, g.z - q.z);
          if (l < bd) {
            bd = l;
            b = g;
          }
        }
        if (!b) continue;
        q.cd = 0.8;
        cbBeam(q.x, q.y + 3.6, q.z, b.x, b.y + 1.2, b.z, c.E, 0.07, 0.16);
        cbHurt(b, dmg, c.E, { kx: 0, kz: 0 });
      }
    },
    fin() {
      for (const q of tw) {
        lob.remove(q.g);
        q.g.children.forEach(ch => ch.material && ch.material.dispose());
      }
    }
  });
  return { pts };
}
// ---------- Braise : Orbe · Météores ----------
function cbBoom(x, z, R, el, dmg, mine, kn) {
  const y = cbSh(x, z);
  cbRing(x, y, z, R, el, 0.5);
  cbRing(x, y, z, R * 0.55, 'feu', 0.35);
  cbBurst(x, y + 0.5, z, el, 22, 1.4);
  cbSmoke(x, y + 0.6, z, 6);
  cbFlash(x, y + 0.8, z, R * 1.6, el);
  SND.play('boom', R);
  if (Math.hypot(LB.x - x, LB.z - z) < 25) CB.shake = Math.max(CB.shake, 0.4);
  if (mine) cbAoe(x, z, R, dmg, el, { kn: kn || 1.5 });
}
function cbOrbe(c) {
  const p = c.p || {},
    t = c.mine ? cbAimPt(26) : [p.tx, p.tz],
    R = BAL.fbR + (c.m.abRad || 0),
    dmg = BAL.fbDmg * (1 + (c.m.abDmg || 0)),
    o = cbEye(),
    mz = c.mine ? cbMuzzle(o, [-Math.sin(c.yaw), 0, -Math.cos(c.yaw)]) : [c.x, c.y + 1.4, c.z],
    ty = cbSh(t[0], t[1]),
    s = new THREE.Sprite(cbGM(c.E)),
    FL = 0.45;
  s.scale.setScalar(1.5);
  s.position.set(mz[0], mz[1], mz[2]);
  lob.add(s);
  SND.play('fire');
  cbZone({
    T: FL,
    upd(z) {
      const u = z.t / FL;
      s.position.set(
        mz[0] + (t[0] - mz[0]) * u,
        mz[1] + (ty - mz[1]) * u + Math.sin(u * 3.1416) * 2.5,
        mz[2] + (t[1] - mz[2]) * u
      );
      cbPart(s.position.x, s.position.y, s.position.z, 0, 0.5, 0, cbGM(cbR() < 0.5 ? 'feu' : c.E), 0.3, 0.9, 0);
    },
    fin() {
      lob.remove(s);
      s.material.dispose();
      cbBoom(t[0], t[1], R, c.E, dmg, c.mine);
      // les flammes restent au sol un moment
      const d = cbDisc(t[0], t[1], R * 0.7, 0xff7a2e, 0.45);
      let tk = 0;
      cbZone({
        T: BAL.fbZoneT,
        upd(z, dt) {
          d.material.opacity = 0.45 * Math.min(1, (z.T - z.t) / 0.5) * (0.85 + 0.15 * Math.sin(z.t * 14));
          if (cbR() < dt * 14) {
            const a = cbR() * 6.283,
              rr = cbR() * R * 0.7;
            cbBurst(t[0] + Math.cos(a) * rr, ty + 0.2, t[1] + Math.sin(a) * rr, 'feu', 1, 0.45);
          }
          tk -= dt;
          if (tk <= 0) {
            tk = 0.5;
            if (c.mine) cbAoe(t[0], t[1], R * 0.7, 4 * (1 + (c.m.abDmg || 0)), c.E, {});
          }
        },
        fin() {
          cbOff(d);
        }
      });
    }
  });
  return { tx: r1(t[0]), tz: r1(t[1]) };
}
function cbMeteores(c) {
  const p = c.p || {},
    n = BAL.metN + (c.m.uExtra || 0),
    R = BAL.metR + (c.m.uRad || 0),
    dmg = BAL.metDmg * (1 + (c.m.uDmg || 0));
  let pts = p.pts;
  if (c.mine) {
    // sur les cibles à portée (mannequins, joueurs), sinon autour de ce que je vise
    const cib = cbTargets().filter(g => Math.hypot(g.x - c.x, g.z - c.z) < 45),
      a = cbAimPt(40);
    pts = [];
    for (let i = 0; i < n; i++) {
      const g = cib.length ? cib[Math.floor(cbR() * cib.length)] : null,
        x = (g ? g.x : a[0]) + (cbR() - 0.5) * (g ? 3 : 14),
        z = (g ? g.z : a[1]) + (cbR() - 0.5) * (g ? 3 : 14),
        rr = Math.hypot(x, z),
        k = rr > RI - 2 ? (RI - 2) / rr : 1;
      pts.push([r1(x * k), r1(z * k)]);
    }
  }
  pts = (pts || []).slice(0, 12);
  SND.play('fire');
  let i = 0,
    nx = 0.3;
  cbZone({
    T: 0.3 * pts.length + 0.8,
    upd(z) {
      if (i < pts.length && z.t >= nx) {
        const q = pts[i++];
        nx += 0.3;
        const FALL = 0.55,
          y = cbSh(q[0], q[1]),
          s = new THREE.Sprite(cbGM(c.E));
        s.scale.setScalar(2.4);
        lob.add(s);
        cbZone({
          T: FALL,
          upd(w) {
            const u = w.t / FALL;
            s.position.set(q[0] + 9 * (1 - u), y + 32 * (1 - u), q[1] - 9 * (1 - u));
            cbPart(s.position.x, s.position.y, s.position.z, 0, 0, 0, cbGM(cbR() < 0.5 ? 'feu' : c.E), 0.35, 1.4, 0);
          },
          fin() {
            lob.remove(s);
            s.material.dispose();
            cbBoom(q[0], q[1], R, c.E, dmg, c.mine, 2.5);
          }
        });
      }
    }
  });
  return { pts };
}
// ---------- Ondine : Répulsion · Sanctuaire ----------
function cbRepuls(c) {
  const R = BAL.tideR + (c.m.abRad || 0),
    dmg = BAL.tideDmg * (1 + (c.m.abDmg || 0)),
    y = cbSh(c.x, c.z);
  cbRing(c.x, y, c.z, R, c.E, 0.55);
  cbRing(c.x, y, c.z, R * 0.7, 'eau', 0.4);
  cbRing(c.x, y, c.z, R * 0.4, 'eau', 0.3);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 6.283;
    cbPart(
      c.x,
      y + 0.4,
      c.z,
      Math.cos(a) * R * 1.4,
      3 + cbR() * 3,
      Math.sin(a) * R * 1.4,
      cbGM(i % 2 ? 'eau' : c.E),
      0.5,
      0.8,
      14
    );
  }
  SND.play('water');
  if (c.mine) cbAoe(c.x, c.z, R, dmg, c.E, { kn: BAL.tideKnock + (c.m.kLen || 0), slow: 3 });
  return {};
}
function cbSanct(c) {
  const R = 20,
    T = BAL.floodT + (c.m.uDur || 0),
    dps = BAL.floodDps * (1 + (c.m.uDmg || 0)),
    y = cbSh(c.x, c.z),
    d = cbDisc(c.x, c.z, R, cbCol('eau'), 0.3);
  cbRing(c.x, y, c.z, R * 1.6, c.E, 1.2);
  cbRing(c.x, y, c.z, R, 'eau', 0.9);
  SND.play('water');
  let tk = 0;
  cbZone({
    T,
    upd(z, dt) {
      d.material.opacity = 0.3 * Math.min(1, z.t / 0.6, (z.T - z.t) / 0.6) * (0.85 + 0.15 * Math.sin(z.t * 3));
      if (cbR() < dt * 22) {
        const a = cbR() * 6.283,
          rr = Math.sqrt(cbR()) * R;
        cbPart(
          c.x + Math.cos(a) * rr,
          y + 0.2,
          c.z + Math.sin(a) * rr,
          0,
          2.5 + cbR() * 2,
          0,
          cbGM(cbR() < 0.5 ? 'eau' : c.E),
          0.9,
          0.7,
          2
        );
      }
      tk -= dt;
      if (tk <= 0) {
        tk = 1;
        if (c.mine) cbAoe(c.x, c.z, R, dps, c.E, { slow: 1.6 });
      }
    },
    fin() {
      cbOff(d);
    }
  });
  return {};
}
// ---------- Zéphyr : Bond · Tir perçant ----------
function cbBond(c) {
  const bx = Math.sin(c.yaw),
    bz = Math.cos(c.yaw),
    p = c.p || {};
  let ex = p.ex,
    ez = p.ez;
  if (c.mine) {
    const e = cbDashEnd(c.x, c.z, bx, bz, BAL.zephLen + (c.m.kLen || 0));
    ex = e[0];
    ez = e[1];
    if (c.m.kPush > 0) cbAoe(c.x, c.z, BAL.zephPush, 6, c.E, { kn: 5 });
    LB.x = ex;
    LB.z = ez;
  }
  const y = c.y + 0.6;
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    cbPart(
      c.x + (ex - c.x) * u,
      y + 0.5,
      c.z + (ez - c.z) * u,
      (cbR() - 0.5) * 2,
      1,
      (cbR() - 0.5) * 2,
      cbGM(c.E),
      0.5,
      1.1,
      0
    );
  }
  cbBeam(c.x, y + 0.8, c.z, ex, y + 0.8, ez, c.E, 0.18, 0.35, 0xffffff);
  cbRing(c.x, c.y, c.z, 4, c.E, 0.4);
  cbRing(ex, c.y, ez, 3, c.E, 0.3);
  SND.play('shift');
  return { ex: r1(ex), ez: r1(ez) };
}
function cbPerce(c) {
  const fx = -Math.sin(c.yaw),
    fz = -Math.cos(c.yaw),
    L = BAL.perceLen,
    W = BAL.perceR + (c.m.uRad || 0),
    ex = c.x + fx * L,
    ez = c.z + fz * L,
    y = c.y + 1.35;
  if (c.mine) cbSeg(c.x, c.z, ex, ez, W, BAL.perceDmg * (1 + (c.m.uDmg || 0)), c.E, { kn: 1.5 });
  cbBeam(c.x + fx * 0.8, y, c.z + fz * 0.8, ex, y, ez, c.E, W * 1.1, 0.55);
  cbBeam(c.x + fx * 0.8, y, c.z + fz * 0.8, ex, y, ez, c.E, W * 0.45, 0.4, 0xffffff);
  for (let i = 1; i <= 8; i++) cbBurst(c.x + fx * i * 4, y, c.z + fz * i * 4, c.E, 2, 0.5);
  cbFlash(c.x + fx * 1.2, y, c.z + fz * 1.2, 4, c.E);
  SND.play('pierce');
  return {};
}
const CBK = {
  terre: { c: cbRempart, u: cbQuake },
  elec: { c: cbFulg, u: cbStorm },
  bois: { c: cbEntraves, u: cbGardiens },
  feu: { c: cbOrbe, u: cbMeteores },
  eau: { c: cbRepuls, u: cbSanct },
  vent: { c: cbBond, u: cbPerce }
};
// lance la compétence ou l'ultime du héros joué : la recharge est courte au lobby (3 s, 10 s)
function cbCast(ult) {
  if (!LB.on || lobOv() || (ult ? CB.ult : CB.ab) > 0) return;
  const h = tHero,
    c = { mine: true, h, E: elH(h), m: cbMods(), x: LB.x, y: LB.y, z: LB.z, yaw: LB.yaw, p: null },
    p = CBK[h][ult ? 'u' : 'c'](c);
  if (p === false) return;
  if (ult) CB.ult = CB.ultMax;
  else CB.ab = CB.abMax;
  cbPubCast(ult ? 'u' : 'c', h, c, p);
}
// l'effet que lance un autre joueur (ce qu'il a publié, déjà vérifié) : de quoi le voir, rien de plus
function cbCastFx(k, h, E, x, y, z, yaw, p) {
  const c = { mine: false, h, E, m: {}, x, y, z, yaw, p };
  CBK[h][k](c);
}
