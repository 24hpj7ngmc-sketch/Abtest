// [interface/commandes.js] Les commandes du coin de droite vues par le jeu : ce que font Viser (ex-Tir), Sneak, Compétence, Ultime, Renfort et le bouton libre (les gestes eux-mêmes sont dans le modèle commun ATH).
// ---------- commandes universelles : le module ATH (interface/ath.js) tient le coin et les gestes ; ici, ce que le jeu en fait ----------
let freeK = '';
// LA VISÉE (V3.8) : le gros bouton de l'arme s'appelle « Viser ». L'appui vise tout de suite (zoom, caméra plus fine, pas de sprint, arme ramenée au centre) ; le doigt gardé et glissé fait tourner la caméra ; lâcher enlève la visée.
// Tir auto : en visant, l'arme tire seule à sa cadence tant que le viseur est sur un ennemi (boucle.js, hasTarget) ; hors visée, une arme ne tire pas. Une arme à lunette (scope, le sniper) affiche la lunette plein écran ; son coup part au relâcher (fireQ), puis la lunette se referme.
let fireQ = false,
  fireQT = 0;
const aimOn = () => ath.visee && running && tool === 'pistolet' && !ov() && !(sim.hero.down > 0),
  aimZoom = () => (aimOn() ? WT[tWeap].zoom || 1.35 : 1);
// Appui : à l'arme, rien (la visée est ath.visee) ; à la pelle ou au marteau, l'appui est l'action (voir padAct)
function athTir(bas, info) {
  if (bas) {
    if (tool !== 'pistolet') padAct();
    return;
  }
  if (info && info.relache) {
    fireQ = true;
    fireQT = performance.now();
  }
}
// mode dev : deux appuis rapides sur Saut = vol libre oui / non (comme dans Dernier Toit et Minecraft)
let jumpTapT = 0;
function athSaut(v) {
  jumpHeld = v;
  if (!v) return;
  jumpQ = true;
  if (!save.dev) return;
  const t = performance.now();
  if (t - jumpTapT < 350) {
    jumpTapT = 0;
    jumpQ = false;
    dev.fly = !dev.fly;
    if (dev.fly) {
      inp.sneak = false;
      ath.accroupiOn(false);
    }
    devKeep();
    toast(dev.fly ? 'Vol libre : Saut monte, Sneak descend' : 'Vol coupé');
  } else jumpTapT = t;
}
function athAccroupi(v) {
  sneakHeld = v;
  if (!v || flying()) return;
  inp.sneak = !inp.sneak;
  ath.accroupiOn(inp.sneak);
}
function athComp() {
  if (!running) return;
  const hh = sim.hero,
    sy = Math.sin(hh.pitch),
    far = hh.el === 'feu' && hh.m.voA ? BAL.artiFb + hh.m.spA1 : 0, // V2.2, Artilleur : l'Orbe part plus loin
    dd = Math.max(4, Math.min(22 + far, sy < -0.05 ? ((hh.y + hh.eye) / -sy) * Math.cos(hh.pitch) : 22 + far)); // point visé au sol, pour les compétences qui se lancent à distance
  send([
    'ab',
    r1(hh.x),
    r1(hh.z),
    Math.round(hh.yaw * 100) / 100,
    r1(hh.x - Math.sin(hh.yaw) * dd),
    r1(hh.z - Math.cos(hh.yaw) * dd)
  ]);
}
function athUlt() {
  const hh = sim && sim.hero;
  if (!running || !hh || !KIT[hh.el] || hh.ult < 100 || hh.down > 0) return;
  hh.ult = 0;
  send(['ul']);
  if (!net.host) ULT[hh.el](sim, hh);
}
function autoAct() {
  if (!nearA || !running) return;
  toast(nearA.auto ? 'Mode auto coupé sur cette défense' : 'Défense passée en automatique');
  send(['au', nearA.id]);
}
function lineAct() {
  if (!running || !placing || !isLine(placeType)) return;
  if (gWhy) {
    toast(gWhy);
    return;
  }
  if (wallA < 0) {
    wallA = cellOf(gx, gz);
    gKey = '';
    return;
  }
  if (sim.gold < gChk.cost) {
    toast('Pas assez de pièces');
    return;
  }
  send([placeType === 'mur' ? 'wl' : 'dg', cellX(wallA), cellZ(wallA), gx, gz]);
  wallA = -1;
  gKey = '';
}
// Action : au pistolet le tir est tenu (voir fireTouch) ; à la pelle, point A puis point B ; au marteau, pose (ou amélioration, accroupi près d'une défense) avec l'élément conseillé
function padAct(e) {
  if (!running || ov() || tool === 'pistolet') return;
  if (placing && isLine(placeType)) {
    lineAct();
    return;
  }
  const w = wheelCtx;
  if (!w) return;
  if (w.why) {
    toast(w.why);
    return;
  }
  if (wheelAdv < 0) {
    toast('Niveau maximum');
    return;
  }
  wheelGo(wheelAdv);
}
function padFree() {
  if (!running || ov()) return;
  if (freeK === 'auto') autoAct();
  else if (freeK === 'shop' && shopNear) openTree();
}
// RENFORT (V1.2, demande de Frédéric du 24/11 : « comme compétence normale, pas dans le marteau ») : son propre bouton sur l'arc, au-dessus de l'Ultime,
// toujours là quel que soit l'outil en main ; deux appuis rapprochés (le module ATH les compte), comme Compétence et Ultime.
function padRenf() {
  if (!running || ov()) return;
  const h = sim.hero;
  if (h.down > 0) return;
  if (h.sm > 0) toast('Renfort : encore ' + Math.ceil(h.sm) + ' s');
  else send(['sm']);
}
