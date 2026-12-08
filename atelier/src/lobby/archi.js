// [lobby/archi.js] (V19.19, troisième étape de « construire en se promenant », demande de Grand Dieu tout-puissant : « go next ») Sur son île d'essai à soi (consOn) :
// la « Vue d'en haut » (vue d'architecte) : le Marteau ou la Pelle en main, un bouton en bas fait monter la caméra au-dessus de soi, penchée vers le sol ; on marche toujours
// avec le joystick, glisser à gauche ou à droite tourne la vue, glisser en haut ou en bas monte ou descend la caméra (18 à 80 m) ; le point visé est au milieu de l'écran,
// un repère bleu montre où l'on est. Elle se ferme d'elle-même en reprenant la Main (ou hors de son île d'essai).
// Les effets de construction : poser, déplacer ou reposer un bâtiment ou un décor soulève une onde au sol, de la poussière et des éclats dorés ;
// chaque coup de pelle soulève un peu de poussière de la couleur du sol.
const ARCH = { on: false, h: 34, k: 0 },
  archMark = new THREE.Group();
{
  const m = new THREE.MeshBasicMaterial({ color: 0x5fb8ff, fog: false, depthTest: false, transparent: true });
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3, 4), m);
  c.rotation.x = Math.PI; // la pointe vers le sol
  c.position.y = 4;
  const r = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.5, 32),
    new THREE.MeshBasicMaterial({
      color: 0x5fb8ff,
      fog: false,
      depthTest: false,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide
    })
  );
  r.rotation.x = -Math.PI / 2;
  r.position.y = 0.2;
  c.renderOrder = r.renderOrder = 6;
  archMark.add(c, r);
  archMark.visible = false;
  lob.add(archMark);
}
const archOn = () => ARCH.on && LB.tool !== 'main' && LB.tool !== 'arme' && consOn();
function archBouton() {
  return { id: 'v:archi', nom: ARCH.on ? 'Vue normale' : "Vue d'en haut", actif: ARCH.on };
}
function archChoix(k) {
  if (k !== 'v:archi') return false;
  ARCH.on = !ARCH.on;
  ARCH.k = 0;
  SND.play('tick');
  return true;
}
// glisser le doigt dans la vue d'en haut : tourner (gauche, droite), monter ou descendre (haut, bas)
function archTourner(dx, dy, k) {
  if (!archOn()) return false;
  LB.yaw -= dx * k;
  ARCH.h = Math.max(18, Math.min(80, ARCH.h + dy * k * 14));
  return true;
}
// la pente de la caméra : plus elle monte, plus elle regarde droit vers le sol (moins de toits devant)
const archAngle = () => ARCH.a || 0.85 + ((ARCH.h - 18) / 62) * 0.45; // ARCH.a : une pente imposée (les photos de toute l’île)
// la distance du point visé devant soi
const archVise = () => Math.max(9, ARCH.h * 0.36);
function archAim() {
  if (!archOn()) return false;
  const g = archVise();
  LB.tx = LB.x - Math.sin(LB.yaw) * g;
  LB.tz = LB.z - Math.cos(LB.yaw) * g;
  return true;
}
// la caméra (lobby/boucle.js, à chaque image) : rend vrai si elle est placée d'en haut ; le passage se fait en douceur (ARCH.k de 0 à 1)
function archCamera(dt) {
  const on = archOn();
  ARCH.k = Math.max(0, Math.min(1, ARCH.k + (on ? 1 : -1) * dt * 2.4));
  archMark.visible = on;
  if (on) {
    archMark.position.set(LB.x, LB.y, LB.z);
    archMark.children[0].position.y = 4 + Math.sin(performance.now() / 260) * 0.35;
    archMark.scale.setScalar(ARCH.h / 34);
  }
  if (ARCH.k <= 0) return false;
  const e = ARCH.k * ARCH.k * (3 - 2 * ARCH.k),
    g = archVise(),
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw),
    tx = LB.x + fx * g,
    tz = LB.z + fz * g,
    a = archAngle(),
    b = ARCH.h / Math.tan(a),
    ty = hAt(tx, tz),
    p0 = lcam.position;
  lcam.position.set(p0.x + (tx - fx * b - p0.x) * e, p0.y + (ty + ARCH.h - p0.y) * e, p0.z + (tz - fz * b - p0.z) * e);
  lcam.rotation.x = LB.pitch + (-a - LB.pitch) * e;
  lcam.rotation.z = 0;
  return true;
}
// ---- les effets de construction : un petit réservoir d'éclats (cubes) et d'ondes au sol, réutilisés
const FXC = {
  L: [],
  O: [],
  g: new THREE.IcosahedronGeometry(0.6, 0),
  go: new THREE.OctahedronGeometry(0.6, 0),
  og: new THREE.RingGeometry(0.8, 1, 48)
};
function fxEclat() {
  for (const o of FXC.L) if (!o.visible) return o;
  if (FXC.L.length >= 90) return null;
  const o = new THREE.Mesh(
    FXC.g,
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })
  );
  o.visible = false;
  o.userData.v = [0, 0, 0];
  FXC.L.push(o);
  lob.add(o);
  return o;
}
function fxOnde() {
  for (const o of FXC.O) if (!o.visible) return o;
  if (FXC.O.length >= 6) return null;
  const o = new THREE.Mesh(
    FXC.og,
    new THREE.MeshBasicMaterial({
      color: 0xffe6a0,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    })
  );
  o.rotation.x = -Math.PI / 2;
  o.visible = false;
  o.renderOrder = 4;
  FXC.O.push(o);
  lob.add(o);
  return o;
}
// une pose : l'onde au sol jusqu'au rayon r (+ 4 m), la poussière et (or) les éclats dorés
function consFx(x, z, r, or) {
  const y = hAt(x, z),
    O = fxOnde();
  if (O) {
    O.visible = true;
    O.position.set(x, y + 0.3, z);
    O.userData = { t: 0, d: 1.1, r0: Math.max(1, r * 0.6), r1: r + 4 };
    O.scale.setScalar(O.userData.r0);
    O.material.opacity = 1;
  }
  const n = Math.min(60, 24 + Math.round(r * 3));
  for (let i = 0; i < n; i++) {
    const o = fxEclat();
    if (!o) break;
    const a = Math.random() * 6.2832,
      q = r * (0.6 + Math.random() * 0.5),
      dore = or && i % 3 === 0,
      s = dore ? 0.4 + Math.random() * 0.3 : 0.8 + Math.random() * 0.9;
    o.visible = true;
    o.geometry = dore ? FXC.go : FXC.g;
    o.position.set(x + Math.cos(a) * q, y + 0.3 + Math.random() * 0.6, z + Math.sin(a) * q);
    o.scale.setScalar(s);
    o.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    o.material.color.setHex(dore ? 0xffd36a : [0xe8dcc4, 0xd8cdb6, 0xf2ead8][i % 3]);
    o.material.opacity = dore ? 1 : 0.75;
    const v = dore ? 3 + Math.random() * 3 : 1.5 + Math.random() * 2;
    o.userData = {
      t: 0,
      d: dore ? 1.1 + Math.random() * 0.5 : 0.9 + Math.random() * 0.5,
      v: [Math.cos(a) * v, dore ? 6 + Math.random() * 5 : 1.5 + Math.random() * 2, Math.sin(a) * v],
      s,
      dore
    };
  }
}
// un coup de pelle : un peu de poussière de la couleur du sol (col : 0xRRGGBB)
function pelleFx(x, z, r, col) {
  const y = hAt(x, z);
  for (let i = 0; i < 6; i++) {
    const o = fxEclat();
    if (!o) break;
    const a = Math.random() * 6.2832,
      q = r * Math.random() * 0.8,
      s = 0.45 + Math.random() * 0.5;
    o.visible = true;
    o.position.set(x + Math.cos(a) * q, y + 0.2, z + Math.sin(a) * q);
    o.scale.setScalar(s);
    o.material.color.setHex(col);
    o.geometry = FXC.g;
    o.material.opacity = 0.8;
    o.userData = {
      t: 0,
      d: 0.6 + Math.random() * 0.3,
      v: [Math.cos(a) * 0.8, 2 + Math.random() * 2, Math.sin(a) * 0.8],
      s,
      dore: false
    };
  }
}
// à chaque image : les éclats montent, retombent (les dorés) ou s'étalent (la poussière) et s'effacent ; les ondes s'élargissent
function archTick(dt) {
  for (const o of FXC.L) {
    if (!o.visible) continue;
    const u = o.userData;
    u.t += dt;
    if (u.t >= u.d) {
      o.visible = false;
      continue;
    }
    const f = u.t / u.d;
    o.position.x += u.v[0] * dt;
    o.position.y += u.v[1] * dt;
    o.position.z += u.v[2] * dt;
    u.v[1] -= (u.dore ? 9 : 1.5) * dt;
    o.rotation.x += dt * 4;
    o.rotation.y += dt * 3;
    o.scale.setScalar(u.s * (u.dore ? 1 - f * 0.5 : 1 + f * 1.8));
    o.material.opacity = u.dore ? 1 - f * f : 0.75 * (1 - f);
  }
  for (const o of FXC.O) {
    if (!o.visible) continue;
    const u = o.userData;
    u.t += dt;
    if (u.t >= u.d) {
      o.visible = false;
      continue;
    }
    const f = u.t / u.d,
      e = 1 - (1 - f) * (1 - f);
    o.scale.setScalar(u.r0 + (u.r1 - u.r0) * e);
    o.material.opacity = 1 - f;
  }
}
