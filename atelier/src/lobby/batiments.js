// [lobby/batiments.js] Les anciens noms d'ouverture des panneaux des bâtiments : ils appellent batOuvrir (lobby/batpanneau.js, le panneau commun). hallOpen(e) (un héros exposé), homeOpen(k) (un objet de la Maison),
// shopOpen(k) (une marchandise exposée), lootOpen(k) (une pièce du Musée), armesVoir(w) (une arme exposée à l'Arsenal). Le Hall des éléments (elemOpen) est dans lobby/elements.js, la Taverne (tavOpen) dans lobby/taverne.js.
function hallOpen(e) {
  if (HEROS.includes(e)) batOuvrir('hall', 'heros', { sel: e });
  else batOuvrir('hall', '', { sel: tHero });
}
// la carte d'un héros, la même au hall et aux deux portails (V11.4 ; rôles en V12.1) : portrait, nom, rôle et niveau, compétence et ultime, son élément choisi et éclats ; la toucher, c'est l'incarner
// le portrait suit le héros et son élément choisi : HPHOTO['<modèle>_<élément>'] (braise_feu, roc_eau, sylve_bois, volt_elec, ondine_vent, zephyr_terre…)
const hPicK = e =>
    ({ feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' })[e] + '_' + elH(e),
  hPic = e => {
    const p = typeof HPHOTO === 'object' ? HPHOTO[hPicK(e)] : '';
    return p ? `<img class="hpic" src="${p}" alt="">` : '';
  };
// la maison : l'objet devant lequel on l'ouvre (k : lit, or, snd, dev, flat) est mis en valeur
function homeOpen(k) {
  batOuvrir('maison', k ? 'chez' : '', { hl: k || '' });
}
// marchand céleste : l'or rapporté des parties s'y dépense. Devant une marchandise exposée (k : 'boost', ou 'sh_' + le héros) sa ligne brille ; devant les éclats d'un héros, ce sont SES éclats qu'on achète
const SHARD_C = 120,
  BOOST_C = 100,
  BOOST_G = 150,
  shopP = c => Math.round((c * shopK()) / 5) * 5;
const shopH = () => (HEROS.includes(BATO.sel) ? BATO.sel : tHero);
function shopBuy(a) {
  const pay = c => {
    if (save.gold < c) return false;
    save.gold -= c;
    return true;
  };
  if (a === 'boost') {
    if (save.boost || !pay(shopP(BOOST_C))) return;
    save.boost = 1;
    toast('Bourse de départ prête');
  } else if (a === 'shard') {
    const h = shopH();
    if (!pay(shopP(SHARD_C))) return;
    save.sh[h] += 100;
    toast('+100 éclats pour ' + EL[h].hero);
  } else return;
  SND.play('coin');
  persist();
  lobSync();
}
function shopOpen(k) {
  const h = k && k.startsWith('sh_') && EL[k.slice(3)] ? k.slice(3) : '';
  batOuvrir('marchand', '', { sel: h, hl: k === 'boost' ? 'boost' : h ? 'eclats' : '' });
}
// musée : une pièce exposée (k : sa clé) ouvre sa page, la case brille ; par la porte, l'accueil
function lootOpen(k) {
  batOuvrir('musee', k ? (k.startsWith('etoile_') ? 'etoiles' : 'artefacts') : '', { hl: k || '' });
}
// l'Arsenal (la salle d'armes) : devant une arme exposée, Action ouvre la page Armes sur CETTE arme ; une arme à toi devient l'arme en main (prochaine partie)
function armesVoir(w) {
  if (!WT[w]) return;
  if (wOk(w)) setWeap(w);
  batOuvrir('armes', 'armes', { sel: w });
}
