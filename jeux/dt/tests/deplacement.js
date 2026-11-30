// V6.4 : le déplacement commun (MARCHE) avec les chiffres du toit : vitesses, pas d'élan, saut (même courbe que le lobby, ≈ 1 m), saut auto.
//   node tests/deplacement.js   (après python3 build.py)
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'regles.js'), 'utf8');
const c = { Math, console, Float32Array, Uint8Array, Int32Array, Int16Array, Uint16Array, Object, JSON, Array, Set };
vm.createContext(c);
vm.runInContext(src + ';this.A={newRun,step,startDay,H,BX,BZ,MARCHE,BOX};', c);
const A = c.A;
let ok = 0,
  ko = 0;
const T = (n, cond, x) => {
  cond ? ok++ : ko++;
  console.log((cond ? 'OK  ' : 'RATÉ') + ' ' + n + (x !== undefined ? ' — ' + x : ''));
};
const neuf = (hero, x, z, yaw) => {
  const S = A.newRun({ cash: 0, lv: { root: 1 }, layout: {}, mode: 'out', hero: hero || 'feu' }, 1, 1234);
  S.god = true;
  Object.assign(S.p, { x, z, y: A.H, yaw: yaw || 0, pitch: 0 });
  A.step(S, 1 / 60, { f: 0, r: 0, yaw: S.p.yaw, pitch: 0 }); // un pas à vide : tout se pose
  return S;
};
const pas = (S, n, inp) => {
  const o = [];
  for (let i = 0; i < n; i++) {
    A.step(S, 1 / 60, Object.assign({ f: 0, r: 0, yaw: S.p.yaw, pitch: 0 }, inp));
    o.push({ x: S.p.x, y: S.p.y, z: S.p.z, vx: S.p.vx, vz: S.p.vz, vy: S.p.vy });
  }
  return o;
};
// la vitesse mesurée après 1 s (la vitesse suit le joystick d'un coup : pas d'élan)
const vit = (inp, hero) => {
  const S = neuf(hero, -20, -2, (Math.PI / 2) * -1); // regard vers +x (yaw −π/2) : le long du toit, loin des boîtes
  const o = pas(S, 60, inp),
    d = o[59].x - o[29].x;
  return { v: d / 0.5, premier: Math.hypot(o[0].vx, o[0].vz) };
};
let r = vit({ f: 1 });
T('marche : 4,3 m/s', Math.abs(r.v - 4.3) < 0.05, r.v.toFixed(3));
T("pas d'élan : la vitesse pleine dès le premier pas", Math.abs(r.premier - 4.3) < 0.01, r.premier.toFixed(3));
r = vit({ f: 1, sprint: true });
T('sprint : 7,2 m/s', Math.abs(r.v - 7.2) < 0.08, r.v.toFixed(3));
T('sprint : pas de coup d’accélération (7,2 dès le premier pas)', Math.abs(r.premier - 7.2) < 0.01, r.premier.toFixed(3));
r = vit({ f: 1, crouch: true });
T('accroupi : 2,1 m/s', Math.abs(r.v - 2.1) < 0.05, r.v.toFixed(3));
r = vit({ f: 1, sprint: true }, 'elec');
T('Volt en sprint : 8,6 m/s', Math.abs(r.v - 8.6) < 0.1, r.v.toFixed(3));
r = vit({ f: 0.5 });
T('joystick à moitié : moitié de la vitesse (2,15 m/s)', Math.abs(r.v - 2.15) < 0.05, r.v.toFixed(3));
{
  const S = neuf('feu', -20, -2, -Math.PI / 2);
  pas(S, 30, { f: 1 });
  const o = pas(S, 2, { f: 0 });
  T('on lâche le joystick : arrêt net', Math.hypot(o[0].vx, o[0].vz) < 1e-6, Math.hypot(o[0].vx, o[0].vz).toExponential(1));
}
// le saut : même courbe que le lobby (temps de montée, forme), ≈ 1 m de haut
{
  const S = neuf('feu', -20, -2, -Math.PI / 2),
    y0 = S.p.y;
  const o = pas(S, 80, { f: 0, jump: false });
  const saut = [];
  let S2 = neuf('feu', -20, -2, -Math.PI / 2);
  const t = [];
  t.push(...pas(S2, 1, { jump: true }));
  t.push(...pas(S2, 80, {}));
  let haut = 0,
    iTop = 0,
    iFin = -1;
  t.forEach((q, i) => {
    if (q.y - y0 > haut) {
      haut = q.y - y0;
      iTop = i;
    }
    if (i > iTop && iFin < 0 && q.y - y0 < 1e-6) iFin = i;
  });
  const montee = (iTop + 1) / 60,
    chute = (iFin - iTop) / 60,
    L = A.MARCHE.C,
    montLobby = L.saut / L.gravite;
  T('saut : environ 1 m de haut', haut > 0.95 && haut < 1.05, haut.toFixed(3) + ' m');
  T(
    'saut : même temps de montée que le lobby (' + montLobby.toFixed(3) + ' s)',
    Math.abs(montee - montLobby) < 0.03,
    montee.toFixed(3) + ' s'
  );
  T('saut : même temps de chute que de montée (courbe symétrique du lobby)', Math.abs(chute - montee) < 0.04, chute.toFixed(3) + ' s');
  void o;
  void saut;
}
{
  // le bonus de saut de l'arbre du héros : (1 + hJump) en hauteur, comme avant
  const S = neuf('feu', -20, -2, -Math.PI / 2);
  S.hm.hJump = 0.44;
  const y0 = S.p.y;
  let haut = 0;
  for (const q of [...pas(S, 1, { jump: true }), ...pas(S, 80, {})]) haut = Math.max(haut, q.y - y0);
  T('saut avec bonus hJump 0,44 : 1,44 m', Math.abs(haut - 1.44) < 0.05, haut.toFixed(3));
}
// le saut auto : un climatiseur de 1 m (x −8 à −6,6 ; z 9,4 à 10,4) en marchant dessus, yaw π = vers +z
{
  const mesure = (inp, n) => {
    const S = neuf('feu', -7.3, 6.2, Math.PI);
    let hmax = 0;
    for (const q of pas(S, n, inp)) hmax = Math.max(hmax, q.y - A.H);
    return { z: S.p.z, hmax };
  };
  let m = mesure({ f: 1, sautAuto: false }, 150);
  T(
    'sans saut auto : le climatiseur arrête (z < 9,2), pas de saut',
    m.z < 9.2 && m.hmax < 0.01,
    'z ' + m.z.toFixed(2) + ' haut ' + m.hmax.toFixed(2)
  );
  m = mesure({ f: 1, sautAuto: true }, 150);
  T('avec saut auto : on saute et on passe (z > 10,5)', m.z > 10.5 && m.hmax > 0.8, 'z ' + m.z.toFixed(2) + ' haut ' + m.hmax.toFixed(2));
  m = mesure({ f: 1, sautAuto: true, crouch: true }, 150);
  T('accroupi : pas de saut auto', m.hmax < 0.01 && m.z < 9.2, 'z ' + m.z.toFixed(2));
  m = mesure({ f: 0, sautAuto: true }, 60);
  T('joystick au repos : pas de saut auto', m.hmax < 0.01);
  // le cabanon (2,7 m) : trop haut, pas de saut auto
  const S = neuf('feu', 0, -9, 0);
  let h = 0;
  for (const q of pas(S, 120, { f: 1, sautAuto: true })) h = Math.max(h, q.y - A.H);
  T('le cabanon est trop haut : pas de saut auto', h < 0.01, h.toFixed(2));
}
console.log(ok + ' OK, ' + ko + ' ratés');
process.exit(ko ? 1 : 0);
