// [lobby/perso.js] (le livre, lot 4) L'état et les règles : le bouton du lot, la sauvegarde (une seule clé nouvelle : save.l4), mon perso (son allure, son niveau, ses tenues, ses
// éléments), son arbre aux 12 spécialités (points, cases, duos cachés, titres de maître, trois préréglages), les compagnons (qui a rejoint, qui part avec moi, la boutique dans son
// bâtiment, le bonus de son travail, l'amitié), ce qu'une partie rapporte, les outils DEV. Les chiffres : L4_T (lobby/perso-table.js). Rien ne part dans les mini-jeux ni sur le serveur.
const L4 = { sale: 1, monte: 0 };
// ---- où et quand : l'île d'essai à soi, chez soi (comme les lots 1 à 3), avec son propre bouton DEV
const l4On = () => vieIci() && vieOpts().l4 !== 0;
// ---- la sauvegarde : save.l4 (nouvelle clé ; les versions d'avant l'ignorent)
function l4S() {
  let s = save.l4;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(s)) s = save.l4 = {};
  if (!obj(s.p)) s.p = {}; // mon perso : { cree, nom, vis, coif, peau, chev, c1, c2, tenue, titre }
  if (!Number.isFinite(s.xp) || s.xp < 0) s.xp = 0; // son XP, depuis le début
  if (!Array.isArray(s.arbre)) s.arbre = []; // les préréglages : [{ spécialité: nombre de cases prises }]
  for (let i = 0; i < L4_T.arbre.presets; i++) if (!obj(s.arbre[i])) s.arbre[i] = {};
  if (!Number.isInteger(s.pre) || s.pre < 0 || s.pre >= L4_T.arbre.presets) s.pre = 0;
  if (!Array.isArray(s.els)) s.els = []; // les éléments achetés pour lui
  if (s.el !== 'neutre' && !s.els.includes(s.el)) s.el = 'neutre'; // celui qu'il prend à la prochaine partie
  if (!obj(s.comp)) s.comp = {}; // les compagnons : { c: niveau de la compétence, a: niveau de l'arme, am: amitié, bj: le jour du dernier bonjour, lu: confidences lues }
  if (!Array.isArray(s.eq)) s.eq = []; // ceux qui partent avec moi
  if (!Array.isArray(s.recu)) s.recu = []; // les tenues offertes par les compagnons
  return s;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// MON PERSO : son allure
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l4Cree = () => l4S().p.cree === 1;
// l'allure, toujours complète et dans les bornes (ce que lit le modèle)
function l4Look(p) {
  p = p || l4S().p;
  const D = L4_LOOK.depart,
    K = L4_LOOK,
    // (lot B) une teinture rare pas achetée (lobby/batis.js : l6Teinte) : la couleur du départ
    n = (v, max, d) =>
      Number.isInteger(v) &&
      v >= 0 &&
      v < max &&
      (max !== K.couleurs.length || typeof l6Teinte !== 'function' || l6Teinte(v))
        ? v
        : d,
    T = l4Tenues();
  return {
    vis: n(p.vis, K.visages.length, D.vis),
    coif: n(p.coif, K.coiffures.length, D.coif),
    peau: n(p.peau, K.peaux.length, D.peau),
    chev: n(p.chev, K.cheveux.length, D.chev),
    c1: n(p.c1, K.couleurs.length, D.c1),
    c2: n(p.c2, K.couleurs.length, D.c2),
    tenue: T.some(t => t.id === p.tenue) ? p.tenue : D.tenue
  };
}
// (V22.20, les potes en visite) l'allure reçue d'un autre téléphone : jamais de confiance. null si un seul champ ne va pas (on garde alors son héros)
function l4LookNet(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const K = L4_LOOK,
    n = (v, max) => Number.isInteger(v) && v >= 0 && v < max;
  if (
    !n(p.vis, K.visages.length) ||
    !n(p.coif, K.coiffures.length) ||
    !n(p.peau, K.peaux.length) ||
    !n(p.chev, K.cheveux.length) ||
    !n(p.c1, K.couleurs.length) ||
    !n(p.c2, K.couleurs.length) ||
    typeof p.tenue !== 'string' ||
    !K.tenues.some(t => t.id === p.tenue)
  )
    return null;
  const r = { vis: p.vis, coif: p.coif, peau: p.peau, chev: p.chev, c1: p.c1, c2: p.c2, tenue: p.tenue };
  return typeof l6LookNet === 'function' ? l6LookNet(p, r) : r;
}
// (V22.20) ce que les potes en visite voient du Livre, publié dans la présence (champ nouveau et facultatif `lv`, lobby/multi.js) : seulement sur mon île d'essai.
// p : mon allure ; eq : les compagnons qui me suivent ; rq : 1 si le requin du Conjurateur nage autour de moi ; fe : la fin de la fête du village (ms, stable) ou 0
function l4LvPub() {
  if (!l4On()) return null;
  try {
    const f = save.vie && save.vie.f,
      fe =
        typeof vieFeteOn === 'function' && vieFeteOn() && f && Number.isFinite(f.t)
          ? Math.round(f.t + VIE_T.fete.duree * 1000)
          : 0;
    return {
      p: typeof l6LookPub === 'function' ? l6LookPub(l4Look()) : l4Look(), // (lot B) une teinture rare : la couleur de base la plus proche, et r1/r2 en plus
      eq: l4Equipe().slice(0, 2),
      rq: typeof l4Cases === 'function' && l4Cases('conjurateur') > 0 && !!MODELS['requin.eau.lisse'] ? 1 : 0,
      fe
    };
  } catch (_) {
    return null;
  }
}
// le `lv` reçu, vérifié champ par champ : { p (ou null), eq, rq, fe } ; null s'il ne vaut rien
function l4LvNet(lv) {
  try {
    if (!lv || typeof lv !== 'object' || Array.isArray(lv)) return null;
    const eq = Array.isArray(lv.eq)
        ? lv.eq.filter((e, i, L) => typeof e === 'string' && L4_COMP[e] && L.indexOf(e) === i).slice(0, 2)
        : [],
      maxi = Date.now() + VIE_T.fete.duree * 1000 + 120000,
      fe = Number.isFinite(lv.fe) && lv.fe > 0 && lv.fe <= maxi ? lv.fe : 0;
    return { p: l4LookNet(lv.p), eq, rq: lv.rq === 1 ? 1 : 0, fe };
  } catch (_) {
    return null;
  }
}
const l4Nom = () => {
  const n = l4S().p.nom;
  return typeof n === 'string' && n.trim() ? n.trim().slice(0, L4_T.perso.nom) : viePseudo();
};
// les tenues que j'ai : celles du début, celles achetées au marchand ambulant (lot 3 : save.l3.tenues), celles offertes par un grand ami
function l4Tenues() {
  const m = save.l3 && Array.isArray(save.l3.tenues) ? save.l3.tenues : [],
    r = l4S().recu;
  return L4_LOOK.tenues.filter(
    t => t.de === 'base' || (t.de === 'marchand' && m.includes(t.n)) || (t.de === 'ami' && r.includes(t.id))
  );
}
const l4TenueD = id => L4_LOOK.tenues.find(t => t.id === id) || L4_LOOK.tenues[0];
// change un trait (vis, coif, peau, chev, c1, c2, tenue, nom) ; rend vrai si l'allure a changé
function l4Pose(k, v) {
  if (!l4On()) return false;
  const p = l4S().p;
  if (k === 'nom')
    p.nom = String(v || '')
      .replace(/[<>&"]/g, '')
      .trim()
      .slice(0, L4_T.perso.nom);
  else if (k === 'tenue') {
    if (!l4Tenues().some(t => t.id === v)) return false;
    p.tenue = v;
  } else if (['vis', 'coif', 'peau', 'chev', 'c1', 'c2'].includes(k)) p[k] = v | 0;
  else return false;
  Object.assign(p, l4Look(p), { nom: p.nom, cree: p.cree, titre: p.titre });
  L4.sale = 1;
  persist();
  return true;
}
function l4Creer() {
  if (!l4On()) return;
  const p = l4S().p;
  Object.assign(p, l4Look(p));
  p.cree = 1;
  L4.sale = 1;
  toast('Bienvenue, ' + l4Nom() + ' ! Le Hall des héros est maintenant chez toi.', { marque: 'rec' });
  toastT = 3.4;
  SND.play('pure');
  persist();
}
// un perso au hasard (le dé de la création)
function l4Hasard() {
  const K = L4_LOOK,
    r = n => Math.floor(Math.random() * n),
    T = l4Tenues();
  Object.assign(l4S().p, {
    vis: r(K.visages.length),
    coif: r(K.coiffures.length),
    peau: r(K.peaux.length),
    chev: r(K.cheveux.length),
    c1: r(K.couleurs.length),
    c2: r(K.couleurs.length),
    tenue: T[r(T.length)].id
  });
  L4.sale = 1;
  persist();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// SON NIVEAU : l'XP d'une partie va à mon perso
// ---------------------------------------------------------------------------------------------------------------------------------------------
// l'XP qu'il faut pour passer du niveau n au niveau n + 1
const l4XpPour = n => Math.round((L4_T.perso.xp0 * Math.pow(L4_T.perso.xpK, n - 1)) / 5) * 5;
// { niv, dans : l'XP dans ce niveau, pour : l'XP du niveau (0 au maximum) }
function l4Niveau(xp) {
  let x = xp === undefined ? l4S().xp : xp,
    n = 1;
  while (n < L4_T.perso.nivMax && x >= l4XpPour(n)) {
    x -= l4XpPour(n);
    n++;
  }
  return { niv: n, dans: n >= L4_T.perso.nivMax ? 0 : Math.floor(x), pour: n >= L4_T.perso.nivMax ? 0 : l4XpPour(n) };
}
const l4Niv = () => l4Niveau().niv;
function l4XpPlus(n) {
  if (!l4On() || !(n > 0)) return 0;
  const s = l4S(),
    avant = l4Niv();
  s.xp += n;
  const apres = l4Niv();
  if (apres > avant) {
    const pts = apres - avant;
    toast(l4Nom() + ' passe au niveau ' + apres + ' ! +' + pts + (pts > 1 ? ' points' : ' point') + ' pour ton arbre', {
      marque: 'rec'
    });
    toastT = 3.6;
    SND.play('pure');
    L4.monte = performance.now(); // les compagnons félicitent (lobby/perso-monde.js)
  }
  L4.sale = 1;
  return apres - avant;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ARBRE AUX 12 SPÉCIALITÉS
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L4_SPES = Object.keys(L4_SPE),
  l4Branche = k => L4_BRANCHES.find(B => B.spe.includes(k)),
  l4Pre = i => l4S().arbre[i === undefined ? l4S().pre : i],
  // le nombre de cases prises dans une spécialité (0 à 6), les points que ça a coûté
  l4Cases = (k, i) => {
    const v = l4Pre(i)[k];
    return Number.isInteger(v) && v > 0 ? Math.min(L4_T.arbre.couts.length, v) : 0;
  },
  l4PtsDans = (k, i) => L4_T.arbre.couts.slice(0, l4Cases(k, i)).reduce((a, b) => a + b, 0),
  l4Points = () => l4Niv() - 1,
  l4Depense = i => L4_SPES.reduce((a, k) => a + l4PtsDans(k, i), 0),
  l4Libres = i => l4Points() - l4Depense(i),
  l4CaseTexte = (k, j) => L4_SPE[k].cases[j][1].replace('{v}', String(L4_SPE[k].cases[j][2]).replace('.', ','));
// pourquoi on ne peut pas prendre la case suivante de k ('' : on peut)
function l4CasePourquoi(k) {
  const n = l4Cases(k),
    C = L4_T.arbre.couts;
  if (!L4_SPE[k]) return 'Spécialité inconnue';
  if (n >= C.length) return 'Spécialité maîtrisée';
  if (l4Libres() < C[n])
    return l4Points() - l4Depense() <= 0 && l4Niv() >= L4_T.perso.nivMax
      ? 'Plus de points : reprends des cases ailleurs'
      : 'Il faut ' + C[n] + (C[n] > 1 ? ' points' : ' point') + ' (tu en as ' + l4Libres() + ')';
  return '';
}
function l4CasePrendre(k) {
  if (!l4On() || l4CasePourquoi(k)) return false;
  const P = l4Pre(),
    avantDuos = l4Duos()
      .filter(d => d.ouvert)
      .map(d => d.n);
  P[k] = l4Cases(k) + 1;
  const S = L4_SPE[k];
  SND.play('coin');
  if (P[k] >= L4_T.arbre.couts.length) {
    toast('Spécialité maîtrisée : tu es « ' + S.titre + ' »', { marque: 'rec' });
    toastT = 3.6;
    SND.play('pure');
    if (!l4S().p.titre) l4S().p.titre = k;
  }
  for (const d of l4Duos())
    if (d.ouvert && !avantDuos.includes(d.n)) {
      toast('Duo caché découvert : ' + d.n + ' ! ' + d.t, { marque: 'rec' });
      toastT = 4;
      SND.play('pure');
    }
  L4.sale = 1;
  persist();
  return true;
}
// tout reprendre dans le préréglage en cours (gratuit : L4_T.arbre.reprendre)
function l4Reprendre() {
  if (!l4On() || !l4Depense()) return false;
  const prix = L4_T.arbre.reprendre;
  if (prix > 0 && !matPayer({ or: prix }, 'Arbre')) return false;
  const s = l4S();
  s.arbre[s.pre] = {};
  toast('Préréglage ' + (s.pre + 1) + ' : tous tes points sont revenus');
  L4.sale = 1;
  persist();
  return true;
}
function l4PreChoisir(i) {
  if (!l4On() || !Number.isInteger(i) || i < 0 || i >= L4_T.arbre.presets) return false;
  const s = l4S();
  if (s.pre === i) return false;
  s.pre = i;
  L4.sale = 1;
  SND.play('tick');
  persist();
  return true;
}
// les duos cachés, avec leur état dans le préréglage i
function l4Duos(i) {
  const m = L4_T.arbre.duo;
  return L4_DUOS.map(d => Object.assign({ ouvert: l4PtsDans(d.a, i) >= m && l4PtsDans(d.b, i) >= m }, d));
}
// les spécialités maîtrisées (dans le préréglage en cours), et le titre porté
const l4Maitres = i => L4_SPES.filter(k => l4Cases(k, i) >= L4_T.arbre.couts.length);
function l4Titre() {
  const M = l4Maitres(),
    t = l4S().p.titre;
  const k = M.includes(t) ? t : M[0];
  return k ? { k, n: L4_SPE[k].titre, c: l4Branche(k).c } : null;
}
function l4TitrePorter(k) {
  if (!l4On() || !l4Maitres().includes(k)) return false;
  l4S().p.titre = k;
  L4.sale = 1;
  persist();
  return true;
}
// le résumé d'un préréglage : « Gardien 6 · Guérisseur 4 » (vide : « rien encore »)
const l4PreResume = i =>
  L4_SPES.filter(k => l4Cases(k, i))
    .sort((a, b) => l4Cases(b, i) - l4Cases(a, i))
    .map(k => L4_SPE[k].n + ' ' + l4Cases(k, i))
    .join(' · ') || 'rien encore';
// ---------------------------------------------------------------------------------------------------------------------------------------------
// SES ÉLÉMENTS : il part Neutre ; les éléments s'achètent au Hall des éléments et se choisissent avant chaque partie
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l4El = () => l4S().el,
  l4ElA = e => l4S().els.includes(e),
  l4ElPrix = () => matPrix({ or: L4_T.elem.prix[Math.min(L4_T.elem.prix.length - 1, l4S().els.length)] });
function l4ElAcheter(e) {
  if (!l4On() || !HEROS.includes(e) || l4ElA(e)) return false;
  if (!matPayer(l4ElPrix(), 'Élément ' + EL[e].n)) return false;
  l4S().els.push(e);
  toast('Ton perso maîtrise l’élément ' + EL[e].n + ' : choisis-le avant une partie', { marque: 'rec' });
  SND.play('pure');
  L4.sale = 1;
  persist();
  if (typeof lobSync === 'function') lobSync();
  return true;
}
function l4ElChoisir(e) {
  if (!l4On() || (e !== 'neutre' && !l4ElA(e))) return false;
  l4S().el = e;
  L4.sale = 1;
  SND.play('tick');
  persist();
  return true;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES COMPAGNONS
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L4_COMPS = Object.keys(L4_COMP),
  l4Tous = () => vieOpts().l4tous === 1 || !L4_T.comp.attendBat, // (DEV, ou le réglage de la table) ils arrivent sans attendre leur bâtiment
  l4Ile = () => (typeof palN === 'function' ? palN() : save.evo || 1);
function l4C(e) {
  const s = l4S();
  let c = s.comp[e];
  if (!c || typeof c !== 'object') c = s.comp[e] = {};
  if (!Number.isInteger(c.c) || c.c < 1) c.c = 1;
  if (!Number.isInteger(c.a) || c.a < 1) c.a = 1;
  if (!Number.isFinite(c.am) || c.am < 0) c.am = 0;
  if (!Number.isInteger(c.lu) || c.lu < 0) c.lu = 0;
  return c;
}
// le niveau de son bâtiment (0 : pas encore ouvert) : la Mine du jeu, le Moulin ou la Serre du lot 3 ; les autres sont des chantiers « Bientôt »
function l4BatNiv(e) {
  const k = L4_COMP[e].bat;
  if (k === 'mine') return myVil().some(B => B.t === 'mine') ? Math.max(1, bLv('mine') || 1) : 0;
  if (typeof l3On === 'function' && l3On() && l3Ouv(k)) return l3B(k).l; // (le livre, lot 5) le Port des nuages aussi : Zéphyr arrive quand il ouvre
  return 0;
}
// où est son bâtiment sur l'île : { x, z, r } ou null
function l4BatLieu(e) {
  const k = L4_COMP[e].bat;
  if (k === 'mine') {
    const B = myVil().find(b => b.t === 'mine');
    return B ? { x: B.x, z: B.z, r: rOf(B), B } : null;
  }
  const S = typeof l3Site === 'function' ? l3Site(k) : null;
  return S ? { x: S.x, z: S.z, r: S.rc + 1.5, ry: S.ry } : null;
}
// a-t-il rejoint le crew ? pourquoi pas ('' : il est là)
function l4CompPourquoi(e) {
  const D = L4_COMP[e],
    niv = L4_T.comp.niv[e];
  // (le livre, lot 5) parti en expédition (ou encore sur le pont du bateau, le butin pas déchargé)
  if (typeof l5Absent === 'function' && l5Absent(e))
    return (e === 'bois' || e === 'eau' ? 'Elle' : 'Il') + ' est en expédition : ' + l5Ilot(l5DeQui(e).i).n;
  if (!save.dev && l4Ile() < niv) return 'Il arrive au niveau ' + niv + ' de l’île';
  if (!l4Tous() && l4BatNiv(e) < 1)
    return (
      (e === 'bois' || e === 'eau' ? 'Elle' : 'Il') +
      ' arrive quand ' +
      D.batN +
      (D.bat === 'bains' ? ' ouvriront' : ' ouvrira')
    );
  return '';
}
const l4CompLa = e => !!L4_COMP[e] && !l4CompPourquoi(e),
  l4CompNom = e => EL[e].hero,
  l4Elle = e => e === 'bois' || e === 'eau',
  // le nombre de places (1 au début, 2 au niveau 4 de l'île), ceux qui partent avec moi
  l4Places = () => L4_T.comp.places.filter(n => save.dev || l4Ile() >= n).length,
  l4Equipe = () =>
    l4S()
      .eq.filter(e => l4CompLa(e))
      .slice(0, l4Places());
// il part avec moi / il reste travailler
function l4Emmener(e) {
  if (!l4On() || !l4CompLa(e)) return false;
  const s = l4S(),
    i = s.eq.indexOf(e);
  s.eq = l4Equipe();
  if (i >= 0) {
    s.eq = s.eq.filter(x => x !== e);
    toast(l4CompNom(e) + ' retourne travailler : ' + L4_COMP[e].batN);
  } else {
    if (s.eq.length >= l4Places()) {
      const n = L4_T.comp.places[1];
      toast(
        l4Places() < L4_T.comp.places.length
          ? 'Un seul compagnon pour l’instant : le deuxième au niveau ' + n + ' de l’île'
          : 'Deux compagnons au plus : laisses-en un d’abord'
      );
      return false;
    }
    s.eq.push(e);
    toast(l4CompNom(e) + ' part avec toi');
    SND.play('pure');
  }
  L4.sale = 1;
  persist();
  return true;
}
// ---- sa boutique : sa compétence ('c') et son arme ('a'), jamais plus haut que le niveau de son bâtiment
const l4CompMax = e => Math.min(L4_T.comp.nivMax, Math.max(1, l4BatNiv(e)));
function l4CompPrix(e, q) {
  const l = l4C(e)[q],
    T = q === 'c' ? L4_T.comp.prixComp : L4_T.comp.prixArme;
  return matPrix({ or: T.or[l], az: T.az ? T.az[l] : 0, mb: T.mb ? T.mb[l] : 0 });
}
function l4CompUpPourquoi(e, q) {
  const l = l4C(e)[q];
  if (!l4CompLa(e)) return l4CompPourquoi(e);
  if (l >= L4_T.comp.nivMax) return 'Niveau maximum';
  if (l4BatNiv(e) < 1) return 'Sa boutique ouvrira avec ' + L4_COMP[e].batN;
  if (l >= l4CompMax(e)) return 'Améliore d’abord ' + L4_COMP[e].batN + ' (niveau ' + (l + 1) + ')';
  return matPourquoi(l4CompPrix(e, q));
}
function l4CompUp(e, q) {
  if (!l4On() || (q !== 'c' && q !== 'a') || l4CompUpPourquoi(e, q)) return false;
  if (!matPayer(l4CompPrix(e, q), l4CompNom(e))) return false;
  const c = l4C(e);
  c[q]++;
  toast(
    l4CompNom(e) +
      ' · ' +
      (q === 'c' ? KIT[e].skill : 'son arme') +
      ' : niveau ' +
      c[q] +
      (q === 'c' && l4BonusBranche(e) ? ' · son travail rapporte +' + L4_T.comp.bonus[c.c] + ' %' : ''),
    { marque: 'rec' }
  );
  SND.play('coin');
  L4.sale = 1;
  persist();
  if (typeof lobSync === 'function') lobSync();
  return true;
}
// ---- le bonus de son travail : il travaille à son bâtiment quand il ne part pas avec moi. k : 'mine' | 'serre' (les autres bâtiments ne sont pas ouverts)
const l4BonusBranche = e => ['mine', 'serre', 'port'].includes(L4_COMP[e].bonus),
  // (le livre, lot 5) parti en expédition, il ne travaille pas
  l4Travaille = e =>
    l4CompLa(e) && l4BatNiv(e) >= 1 && !l4Equipe().includes(e) && !(typeof l5Absent === 'function' && l5Absent(e));
function l4Bonus(k) {
  if (!l4On()) return 1;
  const e = L4_COMPS.find(x => L4_COMP[x].bonus === k);
  return e && l4Travaille(e) ? 1 + L4_T.comp.bonus[Math.min(L4_T.comp.nivMax, l4C(e).c)] / 100 : 1;
}
// ---- l'amitié : plus je joue avec lui, plus il se confie. Le palier : 0 (une connaissance) à 4 (un frère d'armes)
function l4Palier(e) {
  const P = L4_T.comp.amitie.paliers,
    am = l4C(e).am;
  let p = 0;
  for (let i = 0; i < P.length; i++) if (am >= P[i]) p = i;
  return { p, am, nom: L4_AMITIE[p], suivant: p + 1 < P.length ? P[p + 1] : 0, de: P[p] };
}
// ce que chaque palier ouvre : 1 → sa première confidence, 2 → la deuxième, 3 → sa tenue, 4 → la dernière confidence
const l4Confidences = e => [1, 2, 4].filter(p => l4Palier(e).p >= p).length,
  l4TenueAmi = e => L4_LOOK.tenues.find(t => t.ami === e);
function l4AmitiePlus(e, n) {
  if (!l4On() || !L4_COMP[e] || !(n > 0)) return;
  const avant = l4Palier(e).p,
    c = l4C(e);
  c.am += n;
  const apres = l4Palier(e).p;
  for (let p = avant + 1; p <= apres; p++) {
    const T = l4TenueAmi(e);
    // (lot A) quand ses quêtes sont là, sa tenue vient de sa 3e quête (qsFinir), pas du palier
    if (p === 3 && T && !l4S().recu.includes(T.id) && !(typeof qsOn === 'function' && qsOn())) {
      l4S().recu.push(T.id);
      toast(l4CompNom(e) + ' t’offre une tenue : ' + T.n + ' (au Hall des héros)', { marque: 'rec' });
    } else
      toast(
        l4CompNom(e) +
          ' et toi : ' +
          L4_AMITIE[p].toLowerCase() +
          (p === 1 || p === 2 || p === 4 ? ' · ' + (l4Elle(e) ? 'elle' : 'il') + ' a quelque chose à te confier' : ''),
        { marque: 'rec' }
      );
    toastT = 3.6;
    SND.play('pure');
  }
  L4.sale = 1;
}
// lui parler : un bonjour par jour compte pour l'amitié
function l4Bonjour(e) {
  if (!l4On() || !l4CompLa(e)) return false;
  const c = l4C(e),
    j = vieJour();
  if (c.bj === j) return false;
  c.bj = j;
  l4AmitiePlus(e, L4_T.comp.amitie.bonjour);
  persist();
  return true;
}
// les confidences pas encore lues (une pastille sur sa fiche)
const l4ConfNeuves = e => Math.max(0, l4Confidences(e) - l4C(e).lu);
function l4ConfLues(e) {
  const c = l4C(e),
    n = l4Confidences(e);
  if (c.lu === n) return;
  c.lu = n;
  persist();
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// UNE PARTIE FINIE (lobby/gains.js : payOut) : l'XP va à mon perso, l'amitié à ceux qui étaient partis avec moi. ecl : les éclats gagnés par la partie
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4Partie(ecl, win) {
  if (!l4On() || !l4Cree()) return null;
  const xp = Math.round(Math.max(0, +ecl || 0) * L4_T.perso.xpParEclat),
    A = L4_T.comp.amitie,
    eq = l4Equipe(),
    niv = l4XpPlus(xp);
  for (const e of eq) l4AmitiePlus(e, A.partie + (win ? A.victoire : 0));
  L4.partie = { xp, niv, eq };
  if (typeof qsPartie === 'function') qsPartie(win, eq); // (lot A) « une partie avec lui »
  persist();
  return L4.partie;
}
// (le plan pour les parties) la part de ma puissance que vaut un compagnon, selon le nombre de joueurs
const l4Force = n => L4_T.force[Math.max(1, Math.min(4, n | 0))];
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES OUTILS DEV (lobby/dev.js)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l4DevHtml(B) {
  if (!vieIci()) return '';
  const on = vieOpts().l4 !== 0;
  let h = B('l4:l4', 'Le livre · lot 4 : mon perso et ses compagnons : ' + (on ? 'oui' : 'non'), on);
  if (on)
    h +=
      B('l4:creer', '· ' + (l4Cree() ? 'Refaire mon perso (l’écran de création)' : 'Créer mon perso')) +
      B('l4:niv', '· Mon perso : +1 niveau (niveau ' + l4Niv() + ')') +
      B('l4:max', '· Mon perso : niveau maximum') +
      B('l4:partie', '· Finir une partie gagnée (XP et amitié)') +
      B('l4:ami', '· Amitié : un palier de plus pour chacun') +
      B(
        'l4:tous',
        '· Les six compagnons sans attendre leur bâtiment : ' + (vieOpts().l4tous === 1 ? 'oui' : 'non'),
        vieOpts().l4tous === 1
      ) +
      B('l4:raz', '· Remettre le lot 4 à zéro');
  return h;
}
function l4Dev(a) {
  if (typeof a !== 'string' || !a.startsWith('l4:')) return false;
  if (a === 'l4:l4') {
    vieOptPose('l4', vieOpts().l4 !== 0 ? 0 : 1);
    L4.sale = 1;
    return true;
  }
  if (!l4On()) return true;
  const s = l4S();
  if (a === 'l4:creer') {
    if (typeof l4CreationOuvrir === 'function') l4CreationOuvrir();
  } else if (a === 'l4:niv') l4XpPlus(Math.max(1, l4Niveau().pour - l4Niveau().dans));
  else if (a === 'l4:max') {
    while (l4Niv() < L4_T.perso.nivMax) s.xp += l4XpPour(l4Niv());
    toast(l4Nom() + ' : niveau ' + l4Niv() + ', ' + l4Points() + ' points d’arbre');
  } else if (a === 'l4:partie') {
    if (!l4Cree()) l4Creer();
    const r = l4Partie(60, true);
    toast('Partie gagnée : +' + r.xp + ' XP' + (r.eq.length ? ' · amitié : ' + r.eq.map(l4CompNom).join(', ') : ''));
  } else if (a === 'l4:ami') {
    for (const e of L4_COMPS)
      if (l4CompLa(e)) {
        const P = l4Palier(e);
        if (P.suivant) l4AmitiePlus(e, P.suivant - P.am);
      }
  } else if (a === 'l4:tous') {
    vieOptPose('l4tous', vieOpts().l4tous === 1 ? 0 : 1);
    toast(vieOpts().l4tous === 1 ? 'Les six compagnons sont là' : 'Chaque compagnon attend son bâtiment');
  } else if (a === 'l4:raz') {
    delete save.l4;
    vieOptPose('l4tous', 0);
    toast('Lot 4 remis à zéro');
  }
  L4.sale = 1;
  persist();
  return true;
}
