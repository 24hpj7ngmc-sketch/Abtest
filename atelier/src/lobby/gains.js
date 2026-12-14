// [lobby/gains.js] Le barème commun aux deux portails (GAINS, payOut), les noms du butin.

const LOOTN = {};
for (const L of LOOT) LOOTN[L[0]] = L[1];
for (const e of HEROS) LOOTN['etoile_' + e] = 'Étoile ' + ptDe(EL[e].hero);
// ---- LE BARÈME COMMUN : les deux portails paient avec la même règle, en « unités de jeu ». Une unité = 45 s de jeu environ (sur l'île : un niveau de vague, 35 à la vague 20) : 10 or et 20 éclats.
// Une journée de Dernier Toit vaut sa durée (dayU : 1,6 unité au jour 1, 3,3 au jour 10 ; 24 pour les dix jours). Un boss : +40 or, +50 éclats (sur le toit, par choix : un seul aux jours 5, 8 et 10, là où Dernier Toit ajoute un mastodonte ; il en sort dix en dix jours). Une victoire : +200 or, +150 éclats.
// Le tout × le rang (PAYK : niveau de campagne sur l'île, rang sur le toit ; Difficile = ×1,5), puis × la maison (or) et × le hall (éclats). Pour un nouveau mini-jeu : compter ses unités et appeler payOut.
const GAINS = { or: 10, ecl: 20, orBoss: 40, eclBoss: 50, orWin: 200, eclWin: 150 },
  r5 = v => Math.round(v / 5) * 5,
  dayU = d => (63 + 9 * Math.min(d, 12)) / 46,
  dayBoss = d => (d === 5 || d === 8 || d >= 10 ? 1 : 0);
// Squelette (contrat §3) : `part` (0 à 1, 1 par défaut) = la part du bonus de victoire pour un joueur arrivé en cours de partie (n / total) ; il ne touche que orWin et eclWin
function payOut(el, u, boss, win, k, part) {
  k = k || 1;
  qtFait('partie'); // (le livre, lot 2) « finis une partie »
  part = part == null || !Number.isFinite(+part) ? 1 : Math.max(0, Math.min(1, +part));
  // (le livre, lot 1) pendant la fête du village de l'île d'essai : une heure de bonus d'or et d'éclats (vieFeteK : 1 partout ailleurs ; lobby/vie-fete.js)
  // (lot B) les Bains thermaux (or, XP) et l'offrande d'un temple (éclats du héros de son élément) : 1 partout ailleurs (lobby/batis.js)
  const fk = vieFeteK(),
    bk = typeof l6Partie === 'function' ? l6Partie(el, win) : { or: 1, ecl: 1, xp: 1 },
    gold = r5((u * GAINS.or + boss * GAINS.orBoss + (win ? GAINS.orWin * part : 0)) * k * kHome() * fk * bk.or),
    sh = r5((u * GAINS.ecl + boss * GAINS.eclBoss + (win ? GAINS.eclWin * part : 0)) * k * kHall() * fk * bk.ecl);
  // V16.0 : sur une île de crew, 20 % de l'or vont à la caisse (aux dons du joueur) et pas dans sa bourse ; `gold` reste le total gagné, `caisse` la part donnée
  // V16.1 : seulement si l'île d'où part la partie a au moins 2 membres (seul sur son île, tout va dans la bourse)
  const caisse = crewIci() && crewN() >= 2 ? crewDonAuto(gold) : 0;
  save.gold += gold - caisse;
  save.sh[el] += sh;
  if (typeof l4Partie === 'function') l4Partie(sh * bk.xp, win); // (le livre, lot 4) l'XP de la partie va à mon perso, l'amitié à ses compagnons (île d'essai ; lobby/perso.js)
  if (typeof l3Butin === 'function') l3Butin(win); // (le livre, lot 3) « Marbrufle : parfois le butin d'une partie » (île d'essai ; lobby/bientot.js)
  return { gold, sh, caisse };
}

// les étiquettes sont redessinées quand la police du jeu est arrivée
if (document.fonts && document.fonts.ready)
  document.fonts.ready
    .then(() => {
      for (const sp of LLABS) {
        sp.userData.sig = '';
        lobText(sp, ...sp.userData.args);
      }
    })
    .catch(() => {});
// les étiquettes sont redessinées quand la police du jeu est arrivée
if (document.fonts && document.fonts.ready)
  document.fonts.ready
    .then(() => {
      for (const sp of LLABS) {
        sp.userData.sig = '';
        lobText(sp, ...sp.userData.args);
      }
    })
    .catch(() => {});
