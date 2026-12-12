// [lobby/habitants.js] Les habitants du village : ils vont d'un bâtiment à l'autre par les chemins.
// (île vivante, déc. 2026) Ils ont un métier (lobby/metiers.js : la Mairie les répartit) : chacun travaille devant SON bâtiment avec son outil et son geste (pioche à la Mine,
// marteau à l'Arsenal, balance au Marchand), puis repart un moment par les chemins ; le porteur fait la navette de la Mine au Marchand, sac au dos ; les gardes font la ronde autour du village ;
// les troupes s'entraînent devant les mannequins du Camp (elles ne bougent pas). Les libres se promènent comme avant. Ils parlent quand on passe près d'eux (lobby/paroles.js).
// ---- les habitants
const pnjDoor = B => {
  const R = rOf(B) + 1.5,
    a = B.r + (Math.random() - 0.5) * 0.7;
  return [B.x + Math.sin(a) * R, B.z + Math.cos(a) * R];
};
const pnjFree = (x, z) => {
  if (Math.hypot(x, z) > RI - 4.5 || hAt(x, z) < -0.5) return false;
  for (const B of save.vil) {
    if (CAT[B.t].pass) continue;
    if (Math.hypot(x - B.x, z - B.z) < Math.max(0.5, rOf(B) * (B.t === 'hall' ? 1 : 0.8)) + 1) return false;
  }
  for (const o of LOBS) if (Math.hypot(x - o[0], z - o[1]) < o[2] + 1) return false;
  if (citProche(x, z, -4)) return false; // la Citadelle des portails : ni dans les remparts ni dans la cour
  for (const o of PAY.obs) if (Math.hypot(x - o[0], z - o[1]) < o[2] + 1) return false;
  return true;
};
// trajet d'un habitant : il rejoint le parvis le plus proche puis suit les chemins de parvis en parvis jusqu'à la porte visée
function pnjRoute(N, B) {
  const R = ROADS,
    nj = R.nodes.findIndex(q => q.b === B);
  let ni = -1,
    bd = 1e9;
  R.nodes.forEach((q, i) => {
    const d = Math.hypot(q.x - N.x, q.z - N.z);
    if (d < bd && !q.gate) {
      bd = d;
      ni = i;
    }
  });
  if (nj < 0 || ni < 0 || ni === nj) return [pnjDoor(B)];
  const prev = new Int16Array(R.nodes.length).fill(-1),
    Q = [ni];
  prev[ni] = ni;
  while (Q.length) {
    const i = Q.shift();
    if (i === nj) break;
    for (const j of R.adj[i])
      if (prev[j] < 0) {
        prev[j] = i;
        Q.push(j);
      }
  }
  if (prev[nj] < 0) return [pnjDoor(B)];
  const seq = [];
  for (let i = nj; i !== ni; i = prev[i]) seq.unshift([prev[i], i]);
  const pts = [];
  for (const [a, b] of seq) {
    // (V21.7) un chemin dessiné du plan G : on suit tous ses points (lobby/planG-chemins.js)
    const P = R.paths && R.paths.find(P => (P.i === a && P.j === b) || (P.i === b && P.j === a));
    if (P) {
      for (const q of P.i === a ? P.pts : P.pts.slice().reverse()) pts.push([q[0], q[1]]);
      continue;
    }
    const e = R.edges.find(e => (e.i === a && e.j === b) || (e.i === b && e.j === a));
    if (!e) continue;
    const j = (Math.random() - 0.5) * 2.4,
      vx = e.bx - e.ax,
      vz = e.bz - e.az,
      L = Math.hypot(vx, vz) || 1,
      ox = (-vz / L) * j,
      oz = (vx / L) * j;
    if (e.i === a) pts.push([e.ax + ox, e.az + oz], [e.bx + ox, e.bz + oz]);
    else pts.push([e.bx + ox, e.bz + oz], [e.ax + ox, e.az + oz]);
  }
  pts.push(pnjDoor(B));
  return pts;
}

// ---- les métiers : la place de travail (devant le bâtiment, côte à côte), la ronde des gardes
function pnjPoste(B, i, n) {
  const a = B.r + (i - (n - 1) / 2) * 0.3,
    R = rOf(B) + 1.4;
  return [B.x + Math.sin(a) * R, B.z + Math.cos(a) * R];
}
function pnjRonde(i) {
  const W = [],
    R = Math.min(RI - 12, 0.6 * vilR(save.evo) + (i % 2) * 7); // (géants) la ronde suit la taille du village
  for (let k = 0; k < 12; k++) {
    const a = ((k + i * 0.5) / 12) * 6.2832;
    let x = Math.sin(a) * R,
      z = Math.cos(a) * R;
    for (let e = 0; e < 6 && !pnjFree(x, z); e++) {
      x *= 1.06;
      z *= 1.06;
    }
    if (pnjFree(x, z)) W.push([x, z]);
  }
  return W.length ? W : [[0, -12]];
}
// un trajet par les chemins jusqu'au bâtiment B, qui finit à la place p (au lieu d'un point au hasard devant la porte)
function pnjVers(N, B, p) {
  const r = pnjRoute(N, B);
  if (p) r[r.length - 1] = p;
  return r;
}
function pnjGoal(N) {
  const role = save.vil.filter(B => CAT[B.t].up),
    home = role.find(B => B.id === N.home),
    J = N.job;
  N.geste = null;
  // (nouveau rendu, « mets donc les gardes », 12/12) la nuit, sur l'île d'essai : les habitants rentrent (chez eux, sinon à leur bâtiment) et y restent
  // jusqu'à l'aube ; seuls les gardes restent dehors, lanterne à la main (lobby/rendu-vie.js). Les troupes du Camp et les animaux ne bougent pas.
  if (rnVieNuit() && !N.an && !N.fixe && !(J && J.k === 'garde') && !vieDehors(N)) {
    const B = home || N.B || role[0];
    if (B) {
      if (N.rentre === B.id && Math.hypot(N.x - N.rx, N.z - N.rz) < 1.8) {
        N.dedans = true;
        return [N.x, N.z];
      }
      N.rentre = B.id;
      N.path = pnjRoute(N, B);
      const fin = N.path[N.path.length - 1];
      N.rx = fin[0];
      N.rz = fin[1];
      return N.path.shift();
    }
  }
  N.rentre = null;
  N.dedans = false;
  if (J && J.k === 'garde') {
    N.wp = (N.wp + 1) % N.ronde.length;
    return N.ronde[N.wp];
  }
  if (J && J.k === 'porteur') {
    N.cote = 1 - N.cote;
    const B = N.cote ? N.B2 : N.B;
    N.path = pnjVers(N, B, pnjPoste(B, 2 + N.i, 5));
    return N.path.shift();
  }
  if (J) {
    // au travail : de temps en temps on part se promener (un autre bâtiment), puis on revient à son poste
    if (N.etat === 'travail' && role.length > 1 && Math.random() < 0.35) {
      N.etat = 'balade';
      const autres = role.filter(B => B !== N.B);
      N.path = pnjRoute(N, autres[Math.floor(Math.random() * autres.length)]);
      return N.path.shift();
    }
    const near = Math.hypot(N.x - N.sx, N.z - N.sz) < 1.2;
    N.etat = near ? 'travail' : 'retour';
    if (near) return [N.sx, N.sz];
    N.path = pnjVers(N, N.B, [N.sx, N.sz]);
    return N.path.shift();
  }
  if (N.an) {
    for (let k = 0; k < 8; k++) {
      const a = Math.random() * 6.2832,
        r = 2 + Math.random() * 9,
        x = N.hx + Math.cos(a) * r,
        z = N.hz + Math.sin(a) * r;
      if (pnjFree(x, z)) return [x, z];
    }
    return [N.x, N.z];
  }
  if (!role.length) {
    const a = Math.random() * 6.2832,
      r = Math.random() * RI * 0.45;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }
  N.path = pnjRoute(N, home && Math.random() < 0.4 ? home : role[Math.floor(Math.random() * role.length)]);
  return N.path.shift();
}
// la signature de ce qui fait les villageois (répartition, habitants, Camp) : quand elle change, on les refait (lobby/metiers.js)
function pnjSigne() {
  const camp = save.vil.find(B => B.t === 'camp' && !B.o);
  return (
    JSON.stringify(metRep()) +
    '|' +
    metHab() +
    '|' +
    (camp ? camp.id + ':' + lvOf(camp) : '') +
    '|' +
    save.vil
      .filter(B => B.t === 'carriere' && !B.o)
      .map(B => B.id + ':' + lvOf(B))
      .join() // (ressources) les Carrières : les carriers sont sur leur plate-forme
  );
}
function pnjMake() {
  const P = PAY,
    th = P.th,
    role = save.vil.filter(B => CAT[B.t].up);
  for (const N of P.pnj) P.root.remove(N.g);
  P.pnj = [];
  const mv = 'pnj.villageois',
    ma = 'pnj.animal';
  if (!payHas(mv)) return;
  P.pnjSig = pnjSigne();
  let vvD = 0; // (le livre) la tenue du dernier modèle fabriqué : gardée sur le villageois (N.vv)
  const mk = (v, o) => ((vvD = v), mdlOf(mv, { th, v, o }, 't' + th + 'v' + v + (o ? 'o' + o : ''), { cast: false })),
    base = (i, g, x, z, o) =>
      Object.assign(
        {
          g,
          an: false,
          x,
          z,
          y: 0,
          tx: x,
          tz: z,
          wait: hsh(i, 7) * 3,
          w: 0,
          ry: hsh(i, 8) * 6.28,
          ph: i * 1.9,
          home: -1,
          hx: x,
          hz: z,
          sp: 1.25 + hsh(i, 9) * 0.5
        },
        o
      ),
    pose = N => {
      if (!N.an) N.vv = vvD;
      N.y = hAt(N.x, N.z);
      P.root.add(N.g);
      P.pnj.push(N);
    };
  // les habitants : d'abord ceux qui ont un métier (dans l'ordre de la Mairie), puis les libres
  const R = metRep(),
    H = metHab(),
    vilB = t => save.vil.find(B => B.t === t && !B.o);
  let i = 0;
  for (const M of METIERS) {
    // (ressources) les carriers montent sur l'échafaudage de leur Carrière (lobby/carrieres.js)
    if (M.k === 'carrier') {
      if (typeof carrHabitants === 'function') i = carrHabitants(R[M.k] || 0, i, base, mk, pose);
      continue;
    }
    const n = R[M.k] || 0,
      B = vilB(M.k === 'porteur' ? 'mine' : M.b),
      B2 = M.k === 'porteur' ? vilB('marchand') : null;
    if (!B || (M.k === 'porteur' && !B2)) continue;
    for (let j = 0; j < n; j++, i++) {
      const v = i % 3,
        sp = M.k === 'porteur' ? pnjPoste(B, 2 + j, 5) : pnjPoste(B, j, n),
        N = base(i, mk(v, M.o), sp[0], sp[1], {
          job: M,
          B,
          B2,
          i: j,
          sx: sp[0],
          sz: sp[1],
          home: B.id,
          etat: 'travail',
          cote: 0
        });
      if (M.k === 'garde') {
        N.ronde = pnjRonde(j);
        N.wp = Math.floor(hsh(i, 3) * N.ronde.length);
        N.x = N.tx = N.ronde[N.wp][0];
        N.z = N.tz = N.ronde[N.wp][1];
        N.sp = 1.05;
      } else if (M.k === 'porteur') N.sp = 1.15;
      else {
        N.wait = 3 + hsh(i, 7) * 8; // déjà au travail en arrivant sur l'île
        N.geste = M.o;
      }
      pose(N);
    }
  }
  for (; i < H; i++) {
    const v = i % 3,
      B = role.length ? role[i % role.length] : null,
      p = B ? pnjDoor(B) : [(hsh(i, 5) - 0.5) * 20, -10 + (hsh(i, 6) - 0.5) * 14];
    pose(base(i, mk(v), p[0], p[1], { home: B ? B.id : -1 }));
  }
  // les troupes du Camp : à leur place devant les mannequins, tournées vers eux ; elles s'entraînent sans bouger
  const camp = vilB('camp'),
    cg = camp && vilV.get(camp.id),
    pl = cg && cg.userData.m && cg.userData.m.userData.prep.troupes;
  if (camp && pl)
    for (let j = 0; j < Math.min(pl.length, campTroupes(lvOf(camp))); j++, i++) {
      const q = vilMonde(camp, pl[j][0], pl[j][1]),
        N = base(i, mk(j % 3, 'troupe'), q[0], q[1], {
          job: { k: 'troupe', o: 'epee' },
          B: camp,
          fixe: true,
          geste: 'epee',
          sp: 0
        });
      N.ry = camp.r;
      N.wait = 1e9;
      pose(N);
    }
  // (nouveau rendu) la garde de nuit de l'île d'essai : s'il y a moins de 4 gardes à la Mairie, des veilleurs complètent ; on ne les voit que la nuit
  if (rnIci() && role.length) {
    const hall = vilB('hall') || role[0],
      g0 = P.pnj.filter(N => N.job && N.job.k === 'garde').length;
    for (let j = g0; j < 4; j++, i++) {
      const sp = pnjPoste(hall, j, 4),
        N = base(i, mk(j % 3, 'garde'), sp[0], sp[1], {
          job: { k: 'garde', o: 'garde' },
          B: hall,
          i: j,
          sx: sp[0],
          sz: sp[1],
          home: hall.id,
          etat: 'travail',
          cote: 0,
          veille: true
        });
      N.ronde = pnjRonde(j);
      N.wp = Math.floor(hsh(i, 3) * N.ronde.length);
      N.x = N.tx = N.ronde[N.wp][0];
      N.z = N.tz = N.ronde[N.wp][1];
      N.sp = 1.05;
      pose(N);
    }
  }
  // les animaux
  if (payHas(ma))
    for (let k = 0; k < 3; k++, i++) {
      const B = role.length ? role[k % role.length] : null,
        p = B ? pnjDoor(B) : [(hsh(i, 5) - 0.5) * 20, -10 + (hsh(i, 6) - 0.5) * 14];
      pose(
        base(i, mdlOf(ma, { th }, 't' + th, { cast: false }), p[0], p[1], { an: true, sp: 2.1, home: B ? B.id : -1 })
      );
    }
  vieApresMake(); // (le livre, lot 1) chaque villageois reçoit sa personne : son nom, sa tenue, sa mémoire (lobby/vie-village.js)
}
// arrivé au bout du trajet : on attend, ou on travaille (au poste)
function pnjArrive(N) {
  N.path = null;
  N.stuck = 0;
  const J = N.job;
  if (N.an) N.wait = 1 + Math.random() * 3;
  else if (!J) N.wait = 2.5 + Math.random() * 7;
  else if (J.k === 'garde') N.wait = 0.8 + Math.random() * 1.6;
  else if (J.k === 'porteur') {
    N.wait = 2.6;
    N.geste = 'porte'; // il pose ou reprend son sac
  } else if (N.etat === 'balade') N.wait = 2 + Math.random() * 4;
  else {
    N.etat = 'travail';
    N.wait = 9 + Math.random() * 9;
    N.geste = J.o;
  }
}
// le geste de travail : les bras (et un peu le corps) ; posé après la marche (K.pose)
function pnjGeste(N, t) {
  const nd = N.g.userData.nodes,
    aR = nd.armR,
    aL = nd.armL,
    c = nd.corps,
    u = (f, d) => (((t * f + N.ph * d) % 1) + 1) % 1,
    frappe = (v, hautF) => (v < hautF ? 0.35 + 2.25 * (v / hautF) : 2.6 - 2.25 * ((v - hautF) / (1 - hautF)));
  N.lean = true;
  if (N.geste === 'pioche') {
    const v = u(0.85, 0.37),
      a = frappe(v, 0.68);
    aR.rotation.x = aL.rotation.x = a;
    c.rotation.x = v < 0.68 ? 0.05 : 0.05 + 0.22 * Math.sin(((v - 0.68) / 0.32) * Math.PI);
  } else if (N.geste === 'marteau') {
    const v = u(1.5, 0.29);
    aR.rotation.x = frappe(v, 0.6) * 0.85;
    aL.rotation.x = 0.55;
    c.rotation.x = 0.08;
  } else if (N.geste === 'balance') {
    aR.rotation.x = 0.45 + 0.14 * Math.sin(t * 2.1 + N.ph);
    aL.rotation.x = 0.7 + 0.55 * Math.max(0, Math.sin(t * 1.3 + N.ph));
    c.rotation.x = 0;
  } else if (N.geste === 'porte') {
    const k = Math.sin(Math.min(1, (2.6 - N.wait) / 2.6) * Math.PI);
    c.rotation.x = 0.45 * k;
    aR.rotation.x = aL.rotation.x = 0.9 * k;
  } else if (N.geste === 'epee') {
    const v = u(1.1, 0.41),
      a = frappe(v, 0.55);
    aR.rotation.x = a * 0.9;
    aR.rotation.z = -0.35 * Math.sin(v * Math.PI);
    aL.rotation.x = 0.8;
    c.rotation.y = 0.18 * Math.sin(v * 6.2832);
    c.rotation.x = 0.05;
  }
}
function pnjRepos(N) {
  if (!N.lean) return;
  N.lean = false;
  const nd = N.g.userData.nodes;
  nd.corps.rotation.x = nd.corps.rotation.y = 0;
  nd.armR.rotation.z = 0;
}
function pnjTick(dt, t) {
  const P = PAY,
    now = performance.now();
  // la Mairie a changé, une maison ou une évolution a amené du monde, le Camp a monté : on refait les villageois
  if (now - (P.pnjT || 0) > 500) {
    P.pnjT = now;
    if (P.pnjSig !== undefined && pnjSigne() !== P.pnjSig) pnjMake();
  }
  let parle = null,
    pd = 3.4;
  vieTick(dt, now); // (le livre, lot 1) les règles lentes de la vie du village (lobby/vie-pnj.js)
  const VO = vieOn();
  for (const N of P.pnj) {
    const dp = Math.hypot(LB.x - N.x, LB.z - N.z),
      V = VO && N.P ? viePnj(N, dt, t, dp, now) : null, // (le livre) il fuit, il suit, il danse, il boude ; sa vitesse selon l'humeur
      SP = N.sp * (V ? V.k : 1);
    let face = null;
    const nv = rnVieNuit(),
      cache = (N.dedans && nv) || (N.veille && !nv); // rentré pour la nuit, ou veilleur de jour
    if (!N.an && dp < 3.4 && LB.on && !cache && !(V && (V.fuit || V.danse))) {
      if (dp < pd) {
        pd = dp;
        parle = N;
      }
      if (!N.fixe || dp < 2.2) {
        N.wait = Math.max(N.wait, 0.6);
        face = [LB.x - N.x, LB.z - N.z];
        if (V && V.dos) face = [-face[0] * 0.5 - face[1] * 0.87, face[0] * 0.87 - face[1] * 0.5]; // (le livre) celui qui boude se détourne (de trois quarts dos : on voit ses bras croisés)
      }
    }
    if (N.fixe) {
      // une troupe : elle reste à sa place et s'entraîne (elle se tourne vers toi si tu es tout près)
    } else if (N.wait > 0) {
      N.wait -= dt;
      N.w += (0 - N.w) * Math.min(1, dt * 8);
      if (!face && N.geste && N.B && N.geste !== 'porte') face = [N.B.x - N.x, N.B.z - N.z];
      if (!face && V && N.vsal > now && N.vsalQ) face = [N.vsalQ.x - N.x, N.vsalQ.z - N.z]; // (le livre) il salue celui qu'il croise
      if (V && V.danse) face = N.fdF;
      if (N.wait <= 0) {
        const q = pnjGoal(N);
        N.tx = q[0];
        N.tz = q[1];
      }
    } else {
      let dx = N.tx - N.x,
        dz = N.tz - N.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.7 && N.path && N.path.length) {
        const q = N.path.shift();
        N.tx = q[0];
        N.tz = q[1];
        N.stuck = 0;
      } else if (d < 0.5 || (N.stuck || 0) > 3) pnjArrive(N);
      else {
        dx /= d;
        dz /= d;
        let nx = N.x + dx * SP * dt,
          nz = N.z + dz * SP * dt;
        for (const B of save.vil) {
          const C = CAT[B.t];
          if (C.pass) continue;
          // la cathédrale du Hall et l'Arsenal occupent tout leur cercle (tours, abside, appentis) : les habitants en font le tour
          const br = Math.max(0.5, rOf(B) * (CAT[B.t].fix ? 1 : 0.8)) + 0.45,
            ex = nx - B.x,
            ez = nz - B.z,
            e = Math.hypot(ex, ez);
          if (e < br && e > 1e-3) {
            nx = B.x + (ex / e) * br + (-ez / e) * SP * dt * 0.8;
            nz = B.z + (ez / e) * br + (ex / e) * SP * dt * 0.8;
          }
        }
        for (const O of [LOBS, P.obs])
          for (const o of O) {
            const ex = nx - o[0],
              ez = nz - o[1],
              e = Math.hypot(ex, ez),
              br = o[2] + 0.5;
            if (e < br && e > 1e-3) {
              nx = o[0] + (ex / e) * br;
              nz = o[1] + (ez / e) * br;
            }
          }
        // la Citadelle des portails : les habitants n'entrent pas dans les remparts, ils les contournent
        {
          const ex = nx - CIT.x,
            ez = nz - CIT.z,
            e = Math.hypot(ex, ez),
            br = CIT.P.Rout + 1.5;
          if (e < br && e > 1e-3) {
            nx = CIT.x + (ex / e) * br;
            nz = CIT.z + (ez / e) * br;
          }
        }
        const r = Math.hypot(nx, nz);
        if (r > RI - 3.5) {
          nx *= (RI - 3.5) / r;
          nz *= (RI - 3.5) / r;
          N.stuck = (N.stuck || 0) + dt * 2;
        }
        const mx = nx - N.x,
          mz = nz - N.z,
          mv = Math.hypot(mx, mz);
        N.stuck = Math.max(0, (N.stuck || 0) + (mv < SP * dt * 0.45 || mx * dx + mz * dz < mv * 0.2 ? dt : -dt * 0.5));
        N.x = nx;
        N.z = nz;
        face = mv > 1e-4 ? [mx, mz] : [dx, dz];
        N.w += (1 - N.w) * Math.min(1, dt * 6);
      }
    }
    N.y += ((N.hy !== undefined ? N.hy : walkAt(N.x, N.z, N.y)) - N.y) * Math.min(1, dt * 12); // hy : sur une plate-forme (les carriers)
    if (face) {
      let da = Math.atan2(-face[0], -face[1]) - N.ry;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      N.ry += da * Math.min(1, dt * 7);
    }
    N.g.position.set(N.x, N.y, N.z);
    N.g.rotation.y = N.ry;
    N.g.visible = dp < (nv && N.job && N.job.k === 'garde' ? 150 : 60) && !cache; // (la lanterne d'un garde se voit de loin)
    if (N.g.visible) {
      K.pose(N.g, t, N.ph, N.an ? 0.35 + 0.65 * N.w : N.w);
      if (V) N.lean = true; // (le livre) le corps repart droit à chaque image avant ce que viePose lui ajoute
      // le geste de travail : au poste (ou à l'entraînement), pas pendant qu'il te parle
      if (N.geste && (N.fixe || N.wait > 0) && !(face && dp < 3.4 && !N.fixe)) pnjGeste(N, t);
      else pnjRepos(N);
      if (V) viePose(N, t, V, now);
    }
  }
  parTick(parle, now); // (île vivante) la bulle du villageois le plus proche (lobby/paroles.js)
}
