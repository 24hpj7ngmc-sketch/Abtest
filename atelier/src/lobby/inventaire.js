// [lobby/inventaire.js] (géants, contrat docs/GEANTS-CONTRAT.md) L'inventaire des décors : ceux qui rentrent quand le village s'écarte, reposés gratuitement (agent « plan »).
// ---- save.inv = { type de décor: nombre } (chez soi). Sur une île de crew qu'on visite, c'est l'inventaire de l'île (INVV), qui voyage dans le paquet de l'île : une entrée ['inv', 0, 0, 0, 1, 'lanterne:3,fleurs:2']
// à côté de l'entrée ['place', …] (une version d'avant l'ignore : islParse ne garde que les types du catalogue). Chef et adjoints l'écrivent, comme le reste de l'île.
let INVV = {};
const invObj = () => {
    if (VISIT.on) return INVV;
    if (!save.inv || typeof save.inv !== 'object' || Array.isArray(save.inv)) save.inv = {};
    return save.inv;
  },
  // une table de décors lue prudemment : seulement des décors du catalogue, des entiers de 1 à 99
  invNet = o => {
    const r = {};
    if (o && typeof o === 'object' && !Array.isArray(o))
      for (const k in o) {
        const n = Math.min(99, Math.floor(+o[k]));
        if (Object.prototype.hasOwnProperty.call(CAT, k) && !CAT[k].up && !CAT[k].place && n > 0) r[k] = n;
      }
    return r;
  },
  invN = k => invObj()[k] || 0,
  invTotal = () => Object.values(invObj()).reduce((a, n) => a + n, 0),
  // la liste dans l'ordre du catalogue : [[clé, nombre], …]
  invListe = () => CATK.filter(k => invN(k) > 0).map(k => [k, invN(k)]);
function invAjoute(t, n) {
  const I = invObj();
  if (!CAT[t] || CAT[t].up || CAT[t].place) return false;
  I[t] = Math.min(99, (I[t] || 0) + (n || 1));
  return true;
}
// reprend un décor de l'inventaire ; faux s'il n'y en a plus
function invRetire(t) {
  const I = invObj();
  if (!(I[t] > 0)) return false;
  if (--I[t] <= 0) delete I[t];
  return true;
}
// le paquet de l'île (crew) : une entrée, ou rien
// (toujours une entrée dans un paquet de crew, même vide : l'absence veut dire « écrit par une version d'avant », l'inventaire de l'île reste alors comme il est)
const invPack = () => [
    [
      'inv',
      0,
      0,
      0,
      1,
      Object.entries(invObj())
        .map(q => q[0] + ':' + q[1])
        .join(',')
    ]
  ],
  invLire = s => {
    const o = {};
    for (const q of String(s || '').split(',')) {
      const m = /^(\w+):(\d+)$/.exec(q);
      if (m) o[m[1]] = +m[2];
    }
    return invNet(o);
  };
save.inv = invNet(save.inv);
