// [atelier/commun/marche.js] Le déplacement commun : marcher, sprinter, s’accroupir, sauter, tomber, sauter tout seul (saut auto). Original ; les jeux en ont une copie identique (atelier/outils/communs.sh).
// Le modèle est le lobby (V15.1) : la vitesse suit le joystick d’un coup (pas d’élan), le sprint vient d’un joystick tenu à fond vers l’avant, la gravité et le saut sont ceux de l’île.
// Ce module ne sait rien du monde : chaque jeu garde ses collisions et lui passe ce qu’il faut (la hauteur du sol, la hauteur du sol devant). Tout est pur : rien n’est gardé ici.
// Mode d’emploi : atelier/commun/LISEZMOI.md. Une seule variable globale : MARCHE.
const MARCHE = (() => {
  // les constantes, en mètres et en secondes
  const C = {
    marche: 9, // vitesse de marche
    sprint: 14.5, // vitesse de sprint
    accroupi: 4, // vitesse accroupi (Sneak)
    vol: 2.2, // multiplicateur en vol libre (mode dev)
    gravite: 22,
    saut: 9.2, // impulsion verticale du saut (× √(1 + hJump))
    posee: 0.05, // « au sol » : la hauteur au-dessus du sol en deçà de laquelle un saut part
    marcheH: 0.3, // hauteur d’une marche franchie en marchant, sans sauter
    sautAutoMax: 1.65, // au-delà de cette hauteur, un saut ne suffit plus : pas de saut auto
    sautAutoDist: [1, 1.9], // les deux points regardés devant soi pour le saut auto
    sautAutoPente: 0.6, // hauteur / distance : une pente douce ne fait pas sauter
    sautAutoJoy: 0.3, // joystick au moins à ce point poussé
    sprintJoy: 0.96, // joystick tenu au moins à ce point…
    sprintAvant: 0.5, // …et poussé vers l’avant au moins à ce point…
    sprintTemps: 0.3, // …pendant ce temps (s) : sprint
    oeil: 1.7, // hauteur des yeux debout
    oeilAccroupi: 1.1,
    oeilVit: 12 // vitesse à laquelle l’œil monte et descend (par seconde)
  };
  // Le sprint : à appeler à chaque image avec le joystick { f, r, full } ; tient `full` (le temps passé à fond vers l’avant) à jour et dit si l’on sprinte.
  function sprint(joy, dt, accroupi) {
    const mag = Math.hypot(joy.f, joy.r);
    if (mag > C.sprintJoy && joy.f > C.sprintAvant) joy.full = (joy.full || 0) + dt;
    else joy.full = 0;
    return joy.full > C.sprintTemps && !accroupi;
  }
  // La vitesse voulue (m/s). o : { sprint, accroupi, vol, bonus: { hSpd, hSprint }, multSprint (ex. Volt), mult (ex. mode dev) }
  function vitesse(o) {
    const b = o.bonus || {};
    return (
      (o.accroupi ? C.accroupi : o.sprint ? C.sprint * (1 + (b.hSprint || 0)) * (o.multSprint || 1) : C.marche) *
      (1 + (b.hSpd || 0)) *
      (o.mult || 1) *
      (o.vol ? C.vol : 1)
    );
  }
  // Le déplacement voulu dans le monde : { x, z } en mètres par seconde, pour un regard `yaw` (0 : vers −z) et un joystick f (avant), r (droite)
  function voulu(yaw, f, r, v) {
    return {
      x: (-Math.sin(yaw) * f + Math.cos(yaw) * r) * v,
      z: (-Math.cos(yaw) * f - Math.sin(yaw) * r) * v
    };
  }
  // L’impulsion du saut avec le bonus de l’arbre du héros (hJump)
  const impulsion = hJump => C.saut * Math.sqrt(1 + (hJump || 0));
  // Un pas vertical. e : { y, vy } ; sol : la hauteur du sol sous le joueur ; demande : un saut est demandé ; hJump : le bonus.
  // Rend { y, vy, saute (le saut part), auSol }. Le sol qui monte d’un coup est franchi : le jeu y met ses règles (collisions) avant d’appeler.
  function vertical(e, sol, dt, demande, hJump) {
    let vy = e.vy,
      y = e.y;
    const saute = !!demande && y <= sol + C.posee;
    if (saute) vy = impulsion(hJump);
    vy -= C.gravite * dt;
    y += vy * dt;
    let auSol = false;
    if (y <= sol) {
      y = sol;
      vy = Math.max(0, vy);
      auSol = true;
    }
    return { y, vy, saute, auSol };
  }
  // La hauteur de l’œil au-dessus des pieds, qui suit doucement debout / accroupi
  const oeil = (actuelle, accroupi, dt) =>
    actuelle + ((accroupi ? C.oeilAccroupi : C.oeil) - actuelle) * Math.min(1, dt * C.oeilVit);
  // Le saut auto : en avançant contre un obstacle qu’un saut franchit, on saute tout seul.
  // o : { actif (le réglage), accroupi, vol, auSol, mag (joystick poussé, 0 à 1), haut(d) : de combien le sol est plus haut que sous nos pieds, à d mètres devant, dans le sens de la marche }
  // Pas de saut auto accroupi, en vol libre, en l’air, ni joystick au repos ; pas pour une marche qu’on monte en marchant (≤ marcheH), ni trop haute (> sautAutoMax), ni pour une pente douce.
  function sautAuto(o) {
    if (!o.actif || o.accroupi || o.vol || !o.auSol || !(o.mag > C.sautAutoJoy)) return false;
    for (const d of C.sautAutoDist) {
      const r = o.haut(d);
      if (r > C.marcheH && r <= C.sautAutoMax && r / d >= C.sautAutoPente) return true;
    }
    return false;
  }
  return { C, sprint, vitesse, voulu, impulsion, vertical, oeil, sautAuto };
})();
if (typeof module !== 'undefined') module.exports = MARCHE;
