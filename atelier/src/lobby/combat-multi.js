// [lobby/combat-multi.js] Le combat du lobby à plusieurs (V15.4) : chez les autres, on voit mes tirs (traçantes) et mes compétences ; un coup sur un joueur est décidé par celui qui tire, la cible le reçoit (chiffre, recul, flash rouge,
// jamais de vie perdue). Un seul champ, facultatif et court, dans la présence (comme `pg` pour les pings) : un téléphone plus ancien l'ignore sans erreur. Rien de ce qui arrive n'est de confiance.
//   cb: { s: session (entier au hasard, change si la page est rechargée),
//         w: l'arme en main, e: l'élément de ses balles,
//         t: les derniers tirs [[n, bx, by, bz, fx, fy, fz, h], …] (5 au plus, 1,2 s) : n le numéro (monte à chaque tir), (bx, by, bz) la bouche du canon, (fx, fy, fz) la fin de la trace, h : 0 dans le vide, 1 contre le sol ou le décor, 2 jet de lance-flammes,
//         h: les derniers coups sur d'autres joueurs [[n, cible, dégâts, élément, reculX, reculZ, critique, ralentissement s], …] (4 au plus, 1,5 s) : « cible » est l'identifiant (peer) du joueur touché ; seul lui le lit,
//         c: le dernier lancer { n, k: 'c' compétence | 'u' ultime, h: le héros, e: l'élément, x, y, z, yw: où et vers où, tx, tz: le point visé, ex, ez: la fin d'un bond, pts: [[x, z], …] } (2,5 s) }
// Anti-abus, chez celui qui reçoit : dégâts bornés (400 au plus), recul borné (6 m), au plus 12 coups par seconde et par joueur, un tireur à plus de 160 m ne compte pas, un lancer au plus toutes les 0,8 s.
// Chez celui qui tire : la cadence ne descend pas sous 0,05 s, la compétence et l'ultime ont leur recharge (3 s, 10 s).
CB.sess = Math.floor(cbR() * 1e9);
CB.seen = {};
CB.pubT = 0;
CB.pubS = '';
const cbOk = (v, m) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < (m || 2000);
// un tir qui part : la bouche du canon, la fin de la trace
function cbPubTir(mz, f, h) {
  CB.tr.push({ a: [++CB.trN, r1(mz[0]), r1(mz[1]), r1(mz[2]), r1(f[0]), r1(f[1]), r1(f[2]), h], t: CB.now });
  while (CB.tr.length > 5) CB.tr.shift();
}
// un lancer qui part : où, vers où, ce qui le décrit (p)
function cbPubCast(k, h, c, p) {
  CB.cast = {
    t: CB.now,
    o: Object.assign(
      { n: ++CB.castN, k, h, e: c.E, x: r1(c.x), y: r1(c.y), z: r1(c.z), yw: Math.round(c.yaw * 100) / 100 },
      p || {}
    )
  };
}
// à chaque image : ce que je publie (au plus dix fois par seconde, seulement ce qui change)
function cbMultiTick(dt, now) {
  CB.pubT += dt;
  if (!net.room || !LB.on || CB.pubT < 0.1) return;
  CB.pubT = 0;
  CB.tr = CB.tr.filter(q => now - q.t < 1200);
  CB.ht = CB.ht.filter(q => now - q.t < 1500);
  if (CB.cast && now - CB.cast.t > 2500) CB.cast = null;
  // au repos, seule la session part (de quoi se faire reconnaître avant le premier coup : ce qui est déjà dans une présence vue pour la première fois est du passé)
  const o =
      CB.tr.length || CB.ht.length || CB.cast
        ? {
            s: CB.sess,
            w: tWeap,
            e: wEl(tWeap),
            t: CB.tr.map(q => q.a),
            h: CB.ht.map(q => q.a),
            c: CB.cast ? CB.cast.o : null
          }
        : { s: CB.sess },
    s = JSON.stringify(o);
  if (s === CB.pubS) return;
  CB.pubS = s;
  npub({ cb: o });
}
// ce que je reçois d'un autre joueur de ma île (appelé par lobNet pour chaque pair présent) : ses traçantes, ses compétences, ses coups sur moi
function cbNetRecu(p, pr, now) {
  const g = pr.cb;
  if (!g || typeof g !== 'object' || !cbOk(g.s, 1e10)) return;
  let S = CB.seen[p.peer];
  // la première fois qu'on le voit, on ne rejoue rien (ce qui est déjà dans sa présence est du passé) ; une nouvelle session repart de zéro
  const nv = !S || S.s !== g.s;
  if (nv) S = CB.seen[p.peer] = { s: g.s, t: -1, h: -1, c: -1, tok: 12, tt: now, ct: 0, st: 0, fresh: true };
  S.tok = Math.min(12, S.tok + ((now - S.tt) / 1000) * 12);
  S.tt = now;
  const av = LN.av[p.peer],
    near = av ? Math.hypot(av.x - LB.x, av.z - LB.z) < 160 : false;
  // ses traçantes
  if (Array.isArray(g.t)) {
    let mx = S.t,
      n = 0;
    const w = ARMES.includes(g.w) ? g.w : 'pistolet',
      el = HEROS.includes(g.e) ? g.e : 'feu';
    for (const q of g.t.slice(0, 6)) {
      if (!Array.isArray(q) || q.length < 8 || !Number.isInteger(q[0]) || !q.slice(1, 7).every(v => cbOk(v))) continue;
      if (q[0] > S.t && !S.fresh && n < 8 && near) {
        n++;
        const h = q[7] === 1 || q[7] === 2 ? q[7] : 0;
        if (h === 2) {
          const dx = q[4] - q[1],
            dy = q[5] - q[2],
            dz = q[6] - q[3],
            l = Math.hypot(dx, dy, dz) || 1;
          for (let i = 0; i < 4; i++)
            cbPart(
              q[1],
              q[2],
              q[3],
              (dx / l + (cbR() - 0.5) * 0.24) * 22,
              (dy / l + (cbR() - 0.5) * 0.24) * 22 + 0.8,
              (dz / l + (cbR() - 0.5) * 0.24) * 22,
              cbGM(i % 2 ? 'feu' : el),
              (l / 22) * (0.75 + cbR() * 0.45),
              0.9 + cbR() * 1.3,
              0
            );
        } else {
          cbBeam(q[1], q[2], q[3], q[4], q[5], q[6], el, w === 'sniper' ? 0.09 : 0.045, w === 'sniper' ? 0.18 : 0.09);
          if (h === 1) {
            cbBurst(q[4], q[5], q[6], el, 3, 0.5);
            cbFlash(q[4], q[5], q[6], 0.9, el);
          }
        }
        cbFlash(q[1], q[2], q[3], 1, el);
        if (now - S.st > 90 && Math.hypot(q[1] - LB.x, q[3] - LB.z) < 45) {
          S.st = now;
          SND.play('shot', w);
        }
      }
      if (q[0] > mx) mx = q[0];
    }
    S.t = mx;
  }
  // les coups qu'il a portés : ceux qui me visent, bornés
  if (Array.isArray(g.h)) {
    let mx = S.h;
    for (const q of g.h.slice(0, 5)) {
      if (!Array.isArray(q) || q.length < 7 || !Number.isInteger(q[0]) || typeof q[1] !== 'string') continue;
      if (
        q[0] > S.h &&
        !S.fresh &&
        q[1] === LN.me &&
        near &&
        S.tok >= 1 &&
        cbOk(q[2], 1000) &&
        cbOk(q[4], 50) &&
        cbOk(q[5], 50)
      ) {
        S.tok -= 1;
        const el = HEROS.includes(q[3]) ? q[3] : 'feu',
          d = Math.max(0, Math.min(400, q[2])),
          kx = Math.max(-6, Math.min(6, q[4])),
          kz = Math.max(-6, Math.min(6, q[5]));
        cbRecu(d, el, kx, kz, q[6] === 1);
        if (cbOk(q[7], 10) && q[7] > 0) CB.slow = Math.max(CB.slow, Math.min(3, q[7]));
      }
      if (q[0] > mx) mx = q[0];
    }
    S.h = mx;
  }
  // son dernier lancer : de quoi le voir
  const c = g.c;
  if (
    c &&
    typeof c === 'object' &&
    Number.isInteger(c.n) &&
    (c.k === 'c' || c.k === 'u') &&
    HEROS.includes(c.h) &&
    HEROS.includes(c.e)
  ) {
    if (c.n > S.c && !S.fresh && near && now - S.ct > 800 && [c.x, c.y, c.z, c.yw].every(v => cbOk(v))) {
      S.ct = now;
      const q = {};
      for (const k of ['tx', 'tz', 'ex', 'ez']) if (cbOk(c[k])) q[k] = c[k];
      if (Array.isArray(c.pts))
        q.pts = c.pts
          .slice(0, 12)
          .filter(v => Array.isArray(v) && cbOk(v[0]) && cbOk(v[1]))
          .map(v => [v[0], v[1]]);
      // les sorts qui ont besoin d'un point visé sans l'avoir reçu ne se montrent pas
      if ((c.h === 'bois' && c.k === 'c') || (c.h === 'feu' && c.k === 'c')) {
        if (q.tx === undefined || q.tz === undefined) q.tx = q.tz = 0;
      }
      if (c.k === 'u' && (c.h === 'bois' || c.h === 'feu') && !q.pts) q.pts = [];
      if ((c.h === 'elec' || c.h === 'vent') && c.k === 'c' && (q.ex === undefined || q.ez === undefined)) {
        q.ex = c.x;
        q.ez = c.z;
      }
      try {
        cbCastFx(c.k, c.h, c.e, c.x, c.y, c.z, c.yw, q);
      } catch (e) {
        console.error(e);
      }
    }
    if (c.n > S.c) S.c = c.n;
  }
  S.fresh = false;
}
// le pair a quitté l'île : on l'oublie (sa prochaine arrivée repart de zéro)
function cbNetOubli(peer) {
  delete CB.seen[peer];
}
