// [interface/touche.js] (touche, V3.20) Le retour quand ON touche un ennemi : le X autour du viseur et le clic (ath.touche), le chiffre de dégâts au-dessus de l'ennemi (ath.degats).
// Les règles notent chaque coup du joueur de CE téléphone dans MYH (regles/ennemis.js, hurtE : WHO === 'h') : balles, éclats, chaîne, compétences et ultimes. Ni les défenses, ni les coéquipiers, ni les bots n'y entrent.
// Une image = au plus un X (la pompe : tous les plombs d'un tir touchent dans la même image ou presque) et un chiffre par ennemi (les plombs et la rafale s'additionnent, ath.degats cumule aussi d'une image à l'autre).
// En multi, un invité simule ses propres balles chez lui (comme avant) : il voit ses touches ; ses compétences et ultimes se jouent chez l'hôte, il n'en voit pas les chiffres (pas de nouveau format réseau).
const BARY = {
  b: 2.75,
  tank: 2.1,
  air: 1.4,
  dig: 2.1,
  ste: 2.85,
  rng: 2.7,
  inc: 3.1,
  soi: 3.3,
  bro: 3.8,
  gol: 5.7,
  ecl: 1.95,
  sem: 3.3,
  gra: 2.4,
  tou: 3.4
};
const TQ = new Map(); // un coup agrégé par ennemi dans l'image (réutilisé)
let touchePrep = -1,
  toucheT = 0;
// le point le plus haut de l'ennemi dans le monde : la barre de vie de son modèle s'il est à l'écran, sinon sa sorte
function hautDe(e) {
  const v = views.e.get(e.id);
  if (v && v.userData && v.userData.bg) return v.position.y + v.userData.bg.position.y;
  return (e.boss ? [0, 8.3, 11.2, 20][e.bt || 1] : e.k === 'air' ? cyOf(e) + 1 : BARY[e.k] || 3) + (e.gy || 0);
}
function toucheTick() {
  if (!MYH.length) return;
  const L = MYH.splice(0, MYH.length);
  if (!running || !sim || sim.over) return;
  TQ.clear();
  const st = BAL.strong + sim.m.strong,
    el0 = sim.hero.wEl || elOf(sim.hero);
  let tue = false,
    tete = false,
    crit = false,
    fort = false;
  for (const q of L) {
    const e = q.e,
      f = mult(q.el || el0, e.el, e.boss, st) > 1;
    if (q.mort) tue = true;
    if (q.tete) tete = true;
    if (q.crit) crit = true;
    if (f) fort = true;
    let a = TQ.get(e);
    if (!a) TQ.set(e, (a = { n: 0, tete: false, fort: false, crit: false }));
    a.n += q.d;
    a.tete = a.tete || q.tete;
    a.fort = a.fort || f;
    a.crit = a.crit || q.crit;
    const r = fxHp.get(e.id);
    if (r) r.hp -= q.d; // ce coup a son chiffre : l'ancien chiffre « diff de vie » (reperes.js) ne le recompte pas
  }
  if (touchePrep !== sim.t) {
    touchePrep = sim.t;
    camera.updateMatrixWorld();
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  }
  const T = ath.taille();
  for (const [e, a] of TQ) {
    const P = projMonde(e.x, hautDe(e), e.z, T.w, T.h);
    if (!P.derriere)
      ath.degats(P.sx, P.sy, a.n, { cle: e.id, sorte: a.tete ? 'tete' : a.fort ? 'fort' : 'normal', crit: a.crit });
  }
  // les plombs d'un même tir n'arrivent pas tous dans la même image : un seul X par tir (le coup qui tue passe toujours)
  const now = performance.now();
  if (tue || now - toucheT > 80) {
    toucheT = now;
    ath.touche({ tue, tete, crit, fort });
  }
}
