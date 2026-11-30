// V5.8 : « Ils s'échappent » : l'avenue géante, les attaquants, les fuyards qui chargent. Les règles seules (sous Node, ≈ 10 s).
//   node tests/fuitetest.js
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'regles.js'), 'utf8'),
  NOMS = 'newRun,step,startDay,spawnOne,roadOpen,ROADS,SLOTS,NLV,LVY,BX,BZ,H,ZT,gridBuild,atkShare,PASSWN,ZIPS,hurtZ,levelOf';
function charge() {
  const c = { console };
  vm.createContext(c);
  // escapeZ est surveillé : un attaquant ne doit jamais s'échapper
  vm.runInContext(
    SRC +
      ';this.esc=[];{const e=escapeZ;escapeZ=function(S,i){this.esc.push(S.z.atk[i]);return e(S,i);}.bind(this);}' +
      ';this.A={' +
      NOMS +
      '};',
    c
  );
  c.A.esc = c.esc;
  return c.A;
}
let ok = 0,
  ko = 0;
const T = (n, b, x) => {
  b ? ok++ : ko++;
  console.log((b ? 'OK   ' : 'RATÉ ') + n + (x !== undefined ? ' — ' + x : ''));
};
const A = charge();
const partie = (mode, jour, graine) =>
  A.newRun({ cash: 0, lv: { root: 1 }, layout: {}, mode, hero: 'feu', weap: 'fusil' }, jour, graine || 5);
const dt = 1 / 30;
// n pas de jeu, sans rien faire de plus (le joueur reste où il est)
const pas = (S, n, cb) => {
  for (let k = 0; k < n; k++) {
    A.step(S, dt, { f: 0, r: 0, yaw: S.p.yaw, pitch: S.p.pitch });
    S.ev.length = 0;
    if (cb && cb(k)) return k;
  }
  return -1;
};
// fait naître n zombies (jour d) et dit combien sont des attaquants
const naissances = (mode, d, n) => {
  const S = partie(mode, d, 11);
  S.cap = 5000;
  S.phase = 'day';
  S.toSpawn = n;
  S.dayTotal = n;
  let atk = 0,
    boss = 0;
  for (let k = 0; k < n; k++) {
    S.bossAt = [];
    if (!A.spawnOne(S)) break;
    const i = S.act[S.nAct - 1];
    if (S.z.atk[i]) atk++;
    if (S.z.ty[i] === 3) boss++;
  }
  return { S, atk, n: S.nAct, boss };
};

// 1. les routes : seules Nord et Sud, dès le jour 1 et pour toute la partie
{
  const S = partie('out', 1);
  const ouvertes = d => A.ROADS.map((R, r) => (A.roadOpen(r, d) ? r : -1)).filter(r => r >= 0);
  T('mode fuite : seules Nord (0) et Sud (2) sont ouvertes dès le jour 1', ouvertes(1).join() === '0,2', ouvertes(1).join());
  T(
    '… et au jour 5, 10 et 30 : les mêmes',
    [5, 10, 30].every(d => ouvertes(d).join() === '0,2')
  );
  T(
    'V6.0 : l’avenue fait 52 m (comme l’immeuble), les autres routes gardent leur largeur (jamais ouvertes)',
    A.ROADS[0].w === 52 && A.ROADS[2].w === 52 && A.ROADS[0].w === 2 * A.BX && A.ROADS[1].w === 12 && A.ROADS[4].w === 5
  );
  const mur = A.SLOTS.filter(s => s.k === 'mur');
  T(
    'huit nids de mur, quatre à chaque bout de l’avenue',
    mur.length === 8 && mur.filter(s => s.r === 0).length === 4 && mur.filter(s => s.r === 2).length === 4
  );
  T(
    'les nids sont sur le mur de l’avenue (|x| ≤ 23 m, z = ±30)',
    mur.every(s => Math.abs(s.x) <= 23 && Math.abs(Math.abs(s.z) - 30) < 0.5),
    mur.map(s => s.x.toFixed(1) + ',' + s.z.toFixed(1)).join(' ')
  );
  S.phase = 'day';
  // les zombies nés n’empruntent que Nord et Sud
  const Z = S.z;
  S.cap = 5000;
  S.toSpawn = 300;
  S.dayTotal = 300;
  const par = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let k = 0; k < 300; k++) {
    if (!A.spawnOne(S)) break;
    par[Z.road[S.act[S.nAct - 1]]]++;
  }
  T(
    '300 naissances : toutes sur les routes Nord et Sud',
    par.reduce((a, b) => a + b, 0) === par[0] + par[2] && par[0] > 50 && par[2] > 50,
    par.join()
  );
  // la passerelle de l’avenue enjambe chaussée et trottoirs (V6.0 : 52 m + trottoirs) ; V6.0 : plus de passerelle vers l’Est ni l’Ouest
  const pn = A.ZIPS.filter(z => z.f % 2 === 0),
    pe = A.ZIPS.filter(z => z.f % 2);
  T(
    'passerelles Nord et Sud : tablier de 54 m, ≥ chaussée + trottoirs',
    pn.length === 2 && pn.every(z => z.hw === A.PASSWN && z.hw >= 26.5)
  );
  T('passerelles Est et Ouest : supprimées', pe.length === 0 && A.ZIPS.length === 2);
}
// « Ils arrivent » : les routes d’avant
{
  const S = partie('in', 1);
  const ouvertes = d => A.ROADS.map((R, r) => (A.roadOpen(r, d) ? r : -1)).filter(r => r >= 0);
  T(
    'mode arrivent : les routes s’ouvrent comme avant (jour 1 : Nord ; jour 4 : les 4 avenues ; jour 9 : toutes)',
    ouvertes(1).join() === '0' && ouvertes(4).join() === '0,1,2,3' && ouvertes(9).length === 8
  );
  T('mode arrivent : avenues de 12 m, nids à ± 4,6 m', A.ROADS[0].w === 12 && A.SLOTS.filter(s => s.k === 'mur').length === 8);
  const r = naissances('in', 8, 200);
  T('mode arrivent : aucun attaquant', r.atk === 0, r.atk + ' sur ' + r.n);
  T('retour au mode fuite : l’avenue géante revient', (partie('out', 1), A.ROADS[0].w === 52));
}

// 2. la part d’attaquants : 25 % au jour 1, 50 % au jour 10
{
  const p = d => A.atkShare(d);
  T(
    'atkShare : 25 % au jour 1, 50 % au jour 10 et après, croissante entre les deux',
    p(1) === 0.25 && p(10) === 0.5 && p(30) === 0.5 && p(5) > 0.25 && p(5) < p(6)
  );
  for (const [d, cible] of [
    [1, 0.25],
    [5, 0.25 + (0.25 * 4) / 9],
    [10, 0.5]
  ]) {
    const r = naissances('out', d, 700),
      part = r.atk / (r.n - r.boss);
    T(
      'jour ' + d + ' : ' + Math.round(cible * 1000) / 10 + ' % d’attaquants (± 5 points)',
      Math.abs(part - cible) < 0.05,
      Math.round(part * 1000) / 10 + ' % (' + r.atk + ' sur ' + r.n + ')'
    );
  }
  // jamais de mastodonte attaquant, jamais un attaquant par une fenêtre ; un attaquant naît dans le hall au niveau 0
  const S = partie('out', 10, 3);
  S.cap = 100;
  S.phase = 'day';
  S.toSpawn = 100;
  S.dayTotal = 100;
  let mal = 0,
    nb = 0;
  for (let k = 0; k < 60; k++) {
    S.devTy = k % 5 === 0 ? 3 : undefined;
    A.spawnOne(S);
    const i = S.act[S.nAct - 1],
      Z = S.z;
    if (Z.ty[i] === 3 && Z.atk[i]) mal++;
    if (Z.atk[i]) {
      nb++;
      if (!(Z.st[i] === 3 && Z.lv[i] === 0 && Z.y[i] === 0 && Math.abs(Z.x[i]) < A.BX && Math.abs(Z.z[i]) < A.BZ)) mal++;
    }
  }
  T(
    'un attaquant naît dans le hall (st 3, niveau 0) ; jamais un mastodonte',
    mal === 0 && nb > 5,
    nb + ' attaquants, ' + mal + ' anomalie(s)'
  );
}

// 3. un attaquant monte par l’escalier jusqu’au toit et mord un joueur immobile
{
  const S = partie('out', 2, 7);
  S.phase = 'day';
  S.toSpawn = 1;
  S.dayTotal = 1;
  S.left = 1;
  // on force un attaquant : la graine est cherchée jusqu’à en avoir un
  let i = -1;
  for (let k = 0; k < 40 && i < 0; k++) {
    S.toSpawn = 1;
    A.spawnOne(S);
    const j = S.act[S.nAct - 1];
    if (S.z.atk[j]) i = j;
    else S.z.st[j] = 0;
  }
  const Z = S.z;
  let vu7 = false,
    toit = false,
    hp0 = S.p.hp;
  const n = pas(S, 30 * 90, () => {
    if (Z.st[i] === 7) vu7 = true;
    if (Z.st[i] === 3 && Z.lv[i] === A.NLV) toit = true;
    return S.p.hp < hp0 - 1;
  });
  T('un attaquant né dans le hall prend l’escalier (st 7)', i >= 0 && vu7);
  T('… atteint le toit', toit);
  T('… et mord le joueur immobile', n >= 0, n >= 0 ? 'après ' + (n / 30).toFixed(0) + ' s, vie ' + S.p.hp.toFixed(0) : 'jamais');
  T('un attaquant ne compte pas comme fuyard', S.escaped === 0 && A.esc.length === 0);
}
// 3 bis. le joueur est dehors, au sol : l’attaquant sort par un rideau et marche vers lui
{
  const S = partie('out', 2, 7);
  S.phase = 'day';
  Object.assign(S.p, { x: 4, y: 0, z: -45 });
  S.god = false;
  let i = -1;
  for (let k = 0; k < 40 && i < 0; k++) {
    S.toSpawn = 1;
    A.spawnOne(S);
    const j = S.act[S.nAct - 1];
    if (S.z.atk[j]) i = j;
    else S.z.st[j] = 0;
  }
  const Z = S.z;
  let dehors = false;
  const hp0 = S.p.hp;
  const n = pas(S, 30 * 60, () => {
    if (Z.st[i] === 1) dehors = true;
    return S.p.hp < hp0 - 1;
  });
  T(
    'joueur dans la rue : l’attaquant sort du hall, contourne l’immeuble et le mord',
    dehors && n >= 0,
    n >= 0 ? 'après ' + (n / 30).toFixed(0) + ' s' : 'jamais'
  );
}

// 4. un fuyard qui croise un joueur le charge, puis le lâche et s’échappe
{
  const S = partie('out', 3, 9);
  S.phase = 'day';
  S.toSpawn = 1;
  S.dayTotal = 1;
  S.left = 1;
  let i = -1;
  for (let k = 0; k < 60 && i < 0; k++) {
    S.toSpawn = 1;
    A.spawnOne(S);
    const j = S.act[S.nAct - 1];
    if (!S.z.atk[j] && S.z.ty[j] !== 3 && !S.z.inv[j]) i = j;
    else S.z.st[j] = 0;
  }
  const Z = S.z;
  // un rôdeur lent déjà dans l’avenue Nord, qui fuit vers son bout ; le joueur est dans la rue, à 4 m derrière lui
  Z.ty[i] = 0;
  Z.sp[i] = 2;
  Z.road[i] = 0;
  Z.off[i] = 2;
  Z.wp[i] = 0;
  Z.st[i] = 1;
  Z.y[i] = 0;
  Z.x[i] = -2;
  Z.z[i] = -50;
  Z.hp[i] = Z.hm[i] = 1e6;
  Z.dec[i] = 0;
  S.left = 1;
  S.toSpawn = 0;
  Object.assign(S.p, { x: 0, y: 0, z: -46.5 });
  S.god = false;
  const hp0 = S.p.hp;
  let charge = false,
    mord = false;
  pas(S, 30 * 3, () => {
    if (Z.chg[i]) charge = true;
    if (S.p.hp < hp0 - 0.5) mord = true;
    return mord;
  });
  T('un fuyard à moins de 5 m, à ma hauteur, sans mur : il charge', charge);
  T('… et me mord', mord, 'vie ' + S.p.hp.toFixed(1));
  // le joueur s’éloigne de plus de 12 m (téléporté) : il le lâche et reprend sa route
  S.god = true;
  const x0 = Z.x[i],
    z0 = Z.z[i];
  Object.assign(S.p, { x: 0, y: 0, z: z0 + 20 });
  pas(S, 10);
  T('le joueur à plus de 12 m : il le lâche', Z.chg[i] === 0 && Math.hypot(Z.x[i] - x0, Z.z[i] - z0) < 5, 'chg ' + Z.chg[i]);
  const fin = pas(S, 30 * 90, () => Z.st[i] === 0);
  T(
    '… et finit par s’échapper (un fuyard de plus, pas un attaquant)',
    fin >= 0 && S.escaped === 1 && A.esc.join() === '0',
    'échappés ' + S.escaped + ', attaquant ? ' + A.esc.join()
  );
}
// 4 bis. la charge ne vaut pas à travers un mur, ni d’un étage à l’autre
{
  const S = partie('out', 3, 9);
  S.phase = 'day';
  let i = -1;
  for (let k = 0; k < 60 && i < 0; k++) {
    S.toSpawn = 1;
    A.spawnOne(S);
    const j = S.act[S.nAct - 1];
    if (!S.z.atk[j] && S.z.ty[j] !== 3 && !S.z.inv[j]) i = j;
    else S.z.st[j] = 0;
  }
  const Z = S.z;
  const pose = (x, z, py, px, pz) => {
    Z.st[i] = 1;
    Z.wp[i] = 0;
    Z.road[i] = 0;
    Z.off[i] = 0;
    Z.y[i] = 0;
    Z.x[i] = x;
    Z.z[i] = z;
    Z.chg[i] = 0;
    Z.hp[i] = Z.hm[i] = 1e6;
    Object.assign(S.p, { x: px, y: py, z: pz });
  };
  S.god = true;
  // sur le balcon du 1er (y = 4,2) au-dessus du zombie : pas de charge
  pose(0, -16, 0, 0, -16.5);
  S.p.y = A.LVY(1);
  S.p.vy = 0;
  pas(S, 3);
  T('le joueur à l’étage (écart de plus de 2 m) : pas de charge', Z.chg[i] === 0);
  // dans l’immeuble, derrière un pilier de la façade, entre deux rideaux (mur entre eux) : pas de charge
  pose(4, -14, 0, 4, -11);
  pas(S, 3);
  T('un mur entre eux : pas de charge', Z.chg[i] === 0);
  // à 4 m, sans mur : charge ; au rez-de-chaussée, dans le hall, aussi
  pose(0, -9, 0, 0, -5.5);
  Z.wp[i] = 4;
  Z.cx[i] = 0;
  Z.cz[i] = -11.5;
  pas(S, 3);
  T('dans le hall du rez-de-chaussée : il charge aussi', Z.chg[i] !== 0);
  // le joueur à terre ou mort n’est pas une cible
  S.p.down = 5;
  pas(S, 3);
  T('le joueur à terre : il est lâché', Z.chg[i] === 0);
}
console.log(ok + ' OK, ' + ko + ' ratés');
process.exit(ko ? 1 : 0);
