// [regles/bourses.js] Chacun sa bourse (V3.2) : en multi, chaque joueur humain a son or. L'hôte tient toutes les bourses et les envoie ; chacun paie avec la sienne.
// Demande de Frédéric (30/11) : « tout le monde peut placer en fin de manche, tout le monde a un peu d'argent » → chacun sa bourse.
// s.gold = la bourse de celui qui joue ce téléphone (chez l'hôte : la sienne ; chez un invité : la sienne, reçue de l'hôte). s.purses = les bourses des autres joueurs
// (chez l'hôte : { identifiant d'invité : or } ; chez un invité : celles qu'il voit, l'hôte sous la clé « h », pour la ligne d'or des coéquipiers).
// Seul, il n'y a qu'une bourse (s.gold) : rien ne change.
// WHO = qui agit en ce moment (« h » pour l'hôte, l'identifiant d'un invité) : hurtE y colle le dernier qui a frappé (e.lw), la pose y colle le propriétaire d'une défense (t.w).
let WHO;
// l'identifiant d'un joueur dans les bourses : « h » pour l'hôte, h.id pour un invité ; rien pour un bot, un esclave ou un renfort
const ownerOf = (s, h) => (!h ? undefined : h === s.hero ? 'h' : h.bot ? undefined : h.id);
// les joueurs humains qui ont une bourse
const purseIds = s => cielIds(s);
function purseOf(s, id) {
  return id === 'h' ? s.gold : (s.purses && s.purses[id]) || 0;
}
function purseAdd(s, id, n) {
  if (id === 'h') s.gold += n;
  else {
    s.purses = s.purses || {};
    s.purses[id] = (s.purses[id] || 0) + n;
  }
}
// l'hôte tient les bourses à jour : un invité qui arrive reçoit une part égale prise sur chaque bourse (le total de l'équipe ne change pas),
// un invité qui part rend la sienne, partagée à parts égales entre ceux qui restent
function purseSync(s) {
  if (s.client) return;
  s.purses = s.purses || {};
  const ids = purseIds(s),
    guests = ids.filter(i => i !== 'h');
  for (const id of guests) {
    if (s.purses[id] !== undefined) continue;
    let take = 0;
    for (const j of ids) {
      if (j === id || (j !== 'h' && s.purses[j] === undefined)) continue;
      const t = Math.max(0, Math.floor(purseOf(s, j) / ids.length));
      purseAdd(s, j, -t);
      take += t;
    }
    s.purses[id] = take;
  }
  for (const id of Object.keys(s.purses))
    if (!guests.includes(id)) {
      const g = s.purses[id];
      delete s.purses[id];
      earn(s, g, undefined);
    }
}
// de l'or gagné : à un joueur précis s'il est présent, sinon partagé à parts égales (le reste de la division va tour à tour à l'un puis à l'autre)
function earn(s, n, id) {
  if (s.client || !(n > 0)) return;
  const ids = purseIds(s);
  if (id !== undefined && ids.includes(id)) return purseAdd(s, id, n);
  const k = ids.length;
  if (k === 1) return purseAdd(s, ids[0], n);
  if (!Number.isInteger(n)) {
    for (const j of ids) purseAdd(s, j, n / k);
    return;
  }
  const base = Math.floor(n / k);
  let rem = n - base * k;
  for (const j of ids) purseAdd(s, j, base);
  while (rem-- > 0) purseAdd(s, ids[(s.pRot = ((s.pRot || 0) + 1) % k)], 1);
}
// l'hôte exécute l'action d'un invité : le temps de l'action, s.gold est la bourse de cet invité (les règles de pose, d'amélioration, de mur… n'ont pas à le savoir)
function withPurse(s, h, f) {
  const id = ownerOf(s, h);
  WHO = id;
  if (s.client || id === undefined || id === 'h') {
    try {
      return f();
    } finally {
      WHO = undefined;
    }
  }
  if (s.purses === undefined || s.purses[id] === undefined) purseSync(s);
  const mine = s.gold;
  s.gold = purseOf(s, id);
  try {
    return f();
  } finally {
    s.purses[id] = s.gold;
    s.gold = mine;
    WHO = undefined;
  }
}
// ce que l'hôte envoie dans le snap : les bourses de tous (l'hôte sous « h »)
function pursesOut(s) {
  const o = [['h', Math.round(s.gold)]];
  for (const id in s.purses || {}) if (o.length < 6) o.push([id.slice(0, 80), Math.round(s.purses[id])]);
  return o;
}
// chez l'invité : sa bourse (clé myId) devient s.gold, les autres vont dans s.purses
function pursesIn(s, rows, myId) {
  if (!Array.isArray(rows)) return;
  const P = {};
  let mine;
  for (const r of rows.slice(0, 6)) {
    if (!Array.isArray(r) || typeof r[0] !== 'string' || !Number.isFinite(+r[1])) continue;
    if (r[0] === myId) mine = +r[1];
    else P[r[0]] = +r[1];
  }
  s.purses = P;
  if (mine !== undefined) s.gold = mine;
}
// un invité devient hôte : sa bourse reste s.gold, l'ancien hôte (clé « h » pour tous) reçoit son identifiant d'invité
function purseRehost(s, oldHostId) {
  const P = s.purses || {};
  if (P.h !== undefined && oldHostId) P[oldHostId] = P.h;
  delete P.h;
  s.purses = P;
}
