// [regles/effets.js] Les EFFETS de la partie vus des règles (chantier « effets », contrat atelier/docs/EFFETS-CONTRAT.md) : ce que chaque héros a pris (h.fx = { clé: nombre }),
// les valeurs qu'on en tire (h.fv, calculée UNE fois à chaque prise par fxVals, avec EFFETS.totalDe) et les petits morceaux de règles qui ne tiennent pas dans un autre fichier
// (Charpentier, onde de choc, seconde chance, les bots qui prennent un effet au hasard). Le choix (les cartes, le chrono) est dans interface/effets.js ; le reste est lu là où il sert :
// dégâts, coup de grâce et vampire dans hurtE (ennemis.js) ; cadence, critique, balles en éventail, perforant, ricochet, explosif, vitesse, compétence, ultime, régénération dans joueur.js ;
// pièces et onde de choc dans la boucle des morts (boucle.js) ; furie dans la boucle des défenses ; chanceux dans pupDrop. En multi, l'hôte met le fx d'un invité dans son héros (champ « fx » de sa présence).
const FX_PROPRES = [
    {
      k: 'furie',
      ic: '⌖',
      nom: 'Défenses en furie',
      d: 'tes défenses tirent 15 % plus vite',
      r: 'r',
      v: 0.15,
      aff: t => '+' + Math.round(t * 100) + ' %'
    },
    {
      k: 'charp',
      ic: '⚒',
      nom: 'Charpentier',
      d: 'le cœur +20 % de vie max, réparé tout de suite',
      r: 'r',
      v: 0.2,
      lim: 2,
      aff: t => '+' + Math.round(t * 100) + ' % de vie du cœur'
    }
  ],
  FX_EXCLUS = [], // aucun effet commun n'est exclu : tous ont un sens dans L'Île
  FX_LISTE = EFFETS.COMMUNS.concat(FX_PROPRES),
  FXD = {};
for (const e of FX_LISTE) FXD[e.k] = e;
let FXS = null; // la partie en cours (posée par step) : hurtE n'a pas la partie en argument
const fxT = (fx, k) => (fx && fx[k] ? EFFETS.totalDe(FXD[k], fx[k]) : 0);
// les valeurs prêtes à l'emploi d'un héros qui a pris fx (pur : les mêmes prises, les mêmes valeurs)
function fxVals(fx) {
  const t = k => fxT(fx, k),
    comp = t('comp'),
    onde = t('onde');
  return {
    degats: t('degats'), // fraction de dégâts en plus (tous les coups du héros : balles, compétences, ultimes)
    cadence: t('cadence'),
    oeil: t('oeil'), // chance de critique en plus
    multi: Math.round(t('multi')), // balles en éventail en plus (fusil à pompe : 3 plombs par balle)
    perfo: Math.round(t('perfo')),
    rico: Math.round(t('ricochet')), // rebonds sur l'ennemi le plus proche (la mécanique du marchand d'armes)
    explo: Math.round(t('explosif')), // niveau d'explosion à l'impact (la mécanique du marchand d'armes)
    grace: t('grace'),
    sante: t('sante'),
    peau: t('peau'),
    regen: t('regen'),
    vamp: t('vampire'),
    chance: t('chance') > 0 ? 1 : 0,
    vit: t('vitesse'),
    compV: comp > 0 ? 1 / (1 - comp) - 1 : 0, // la compétence se recharge (1 + compV) fois plus vite
    ult: t('ultime'),
    ondeN: onde > 0 ? Math.max(1, Math.round(40 / onde)) : 0, // une onde tous les ondeN ennemis tués par ce joueur
    pieces: t('pieces'),
    chanceux: t('chanceux'),
    furie: t('furie'),
    charp: t('charp')
  };
}
const FV0 = fxVals(null),
  fvOf = h => (h && h.fv) || FV0;
// le héros d'un identifiant de bourse (« h » : celui de ce téléphone ; chez l'invité, ses propres coups sont aussi « h »)
function heroOfId(s, id) {
  if (!id) return null;
  if (id === 'h') return s.hero;
  for (const k in s.others) {
    const o = s.others[k];
    if (!o.bot && o.id === id) return o;
  }
  return null;
}
// la vie max d'un héros avec Santé : le gain se voit tout de suite (la vie monte de ce que la vie max a gagné)
function fxVie(h) {
  if (h.maxHp === undefined) return; // un coéquipier vu de l'hôte n'a pas de vie ici : elle est chez lui
  const nm = heroHpOf(h.el, h.m) * (1 + fvOf(h).sante);
  if (nm > h.maxHp && !(h.down > 0)) h.hp += nm - h.maxHp;
  h.maxHp = nm;
  if (h.hp > h.maxHp) h.hp = h.maxHp;
}
// donner à un héros ce qu'il a pris (l'interface l'appelle après chaque prise, l'hôte pour chaque invité à chaque présence : sans effet nouveau, rien ne bouge)
function fxSet(h, fx) {
  const n = k => (fx && fx[k]) | 0;
  let same = !!h.fx;
  if (same) for (const e of FX_LISTE) if (n(e.k) !== (h.fx[e.k] | 0)) same = false;
  if (same) return false;
  h.fx = {};
  for (const e of FX_LISTE) if (n(e.k) > 0) h.fx[e.k] = Math.min(e.lim || 99, n(e.k));
  h.fv = fxVals(h.fx);
  fxVie(h);
  return true;
}
// la somme d'un effet chez toute l'équipe (Chanceux, Charpentier : ils comptent pour tous)
function fxTeam(s, k) {
  let t = fvOf(s.hero)[k];
  for (const o in s.others) t += fvOf(s.others[o])[k];
  return t;
}
// un bot allié qui ramasse une orbe prend un effet au hasard (la rareté pèse comme pour un joueur)
function fxBot(s, h) {
  const pool = FX_LISTE.filter(e => !(e.lim && ((h.fx && h.fx[e.k]) | 0) >= e.lim));
  let tot = 0;
  for (const e of pool) tot += EFFETS.RARETES[e.r].poids;
  let v = s.rng() * tot,
    pick = pool[0];
  for (const e of pool) {
    v -= EFFETS.RARETES[e.r].poids;
    if (v <= 0) {
      pick = e;
      break;
    }
  }
  if (!pick) return;
  const fx = Object.assign({}, h.fx || {});
  fx[pick.k] = (fx[pick.k] || 0) + 1;
  fxSet(h, fx);
}
// Charpentier : le cœur gagne sa vie max (toute l'équipe compte) ; une prise de plus le répare tout de suite et remet les défenses en panne en route
function fxCoeur(s) {
  if (s.client) return;
  const k = fxTeam(s, 'charp'),
    k0 = s.coreFx || 0;
  if (k === k0) return;
  s.coreFx = k;
  s.coreMax = Math.round((s.coreMax / (1 + k0)) * (1 + k)); // la vie max d'avant (boutique de partie comprise) × la nouvelle part
  if (k > k0) {
    s.core = s.coreMax;
    for (const t of s.towers) t.off = 0;
  } else s.core = Math.min(s.core, s.coreMax);
}
// onde de choc : tous les ondeN ennemis tués par ce joueur, une onde autour de lui (dégâts d'un ennemi de base de la vague, perforants ; le boss les prend aussi)
const FX_ONDE_R = 9;
let FX_ONDE = false;
function fxOnde(s, id) {
  const H = heroOfId(s, id),
    V = fvOf(H);
  if (!H || !V.ondeN || FX_ONDE) return;
  H.fxK = (H.fxK || 0) + 1;
  if (H.fxK % V.ondeN) return;
  FX_ONDE = true;
  const B = bal(s),
    d = enemyHp(B, lvl(s, s.wave), 'b', false, s.players) * 0.6;
  WHO = id;
  for (const o of s.enemies)
    if (o.hp > 0 && !o.bur && o.k !== 'air' && Math.hypot(o.x - H.x, o.z - H.z) < FX_ONDE_R) {
      o.lastH = true;
      hurtE(o, d, true, true);
    }
  WHO = undefined;
  s.events.push({ k: 'boom', x: H.x, z: H.z, r: FX_ONDE_R, el: elOf(H), fx: 1 });
  FX_ONDE = false;
}
