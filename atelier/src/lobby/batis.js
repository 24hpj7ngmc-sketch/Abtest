// [lobby/batis.js] (lot B, V22.24) Tous les chantiers « Bientôt » de l'île d'essai s'ouvrent à leur niveau (L3_BAT.niv), à leur place : ils se bâtissent et s'améliorent
// comme le Moulin (lobby/bientot.js : l3B, l3Batir, l3Pousse ; leur niveau dans save.l3.b), et chacun a un rôle, une vraie action, un panneau (lobby/batis-panneaux.js),
// un modèle (lobby/batis-modeles.js) et sa vie sur l'île (lobby/batis-monde.js). Les 3 terrains de mini-jeux restent des chantiers. Les chiffres : L6_T (lobby/batis-table.js).
// L'état : save.l3.six (dans la clé du lot 3 : pas de clé nouvelle ; les versions d'avant l'ignorent).
const L6 = { sale: 0, duel: null, etoiles: [], t: 0, jourDev: 0 };
const L6_IDS = L3_BAT.map(D => D.id).filter(k => !/^terrain/.test(k) && !['moulin', 'serre', 'port'].includes(k));
// ---- où et quand : avec le lot 3 (île d'essai, plan du village) et son propre bouton DEV
const l6On = () => typeof l3On === 'function' && l3On() && vieOpts().lb !== 0;
const l6Fam = k => (L6_TEMPLE[k] ? 'temple' : /^garde/.test(k) ? 'garde' : k),
  l6Role = k => (L6_ROLE[l6Fam(k)] || ['', ''])[0],
  l6Verbe = k => (L6_ROLE[l6Fam(k)] || ['', 'Entrer'])[1];
// (des fonctions, pas des constantes : lobby/bientot.js les appelle par leur nom)
function l6Ids() {
  return l6On() ? L6_IDS : [];
}
// ouvert : à son niveau de l'île (ou déjà bâti ; en DEV, tout de suite)
function l6Ouv(k) {
  if (!l6On() || !L6_IDS.includes(k)) return false;
  const b = save.l3 && save.l3.b && save.l3.b[k];
  return !!save.dev || l3Def(k).niv <= l3Ile() || !!(b && (b.l > 0 || b.fin > 0));
}
function l6PrixK(k) {
  return L6_IDS.includes(k) ? L6_T.prixK[l6Fam(k)] || 1 : 1;
}
const l6Niv = k => (l6Ouv(k) ? l3B(k).l : 0),
  l6Bati = k => l6Niv(k) >= 1,
  l6Jour = () => l3Jour() + L6.jourDev,
  l6Sem = () => (typeof qsSemId === 'function' ? qsSemId() : Math.floor((Date.now() / 864e5 + 3) / 7)),
  l6Nuit = () =>
    typeof qsNuit === 'function' ? qsNuit() : !!(typeof RN === 'object' && RN && RN.A && RN.A.nuit > 0.5),
  l6ChapFini = n => !!(typeof qtS === 'function' && qtS().ch && qtS().ch.fini && qtS().ch.fini[n]);
// ---- la sauvegarde : save.l3.six
function l6S() {
  const l3 = l3S();
  let s = l3.six;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = l3.six = {};
  const o = k => {
    if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
    return s[k];
  };
  o('j'); // les gestes d'une fois par jour : { clé: le jour }
  o('bains'); // { fin: la fin du repos (ms) ou 0, reste: les parties avec bonus }
  o('temple'); // { élément: la fin du bonus (ms) }
  o('coffre'); // { or, az, mb }
  o('tour'); // { w: la semaine, n: étages finis, ok: 1 le défi de l'étage est fait }
  o('marche'); // { j: le jour, pris: [offres] }
  o('aub'); // { w: la semaine du dernier voyageur }
  o('duels'); // { j, n } : les duels du jour
  if (!Array.isArray(s.bebes)) s.bebes = []; // [{ c: couleur (élément), r: repas, j: jour du dernier repas }]
  if (!Array.isArray(s.teintes)) s.teintes = []; // les teintures rares achetées (indices dans L6_TEINTES)
  if (!Array.isArray(s.marche.pris)) s.marche.pris = [];
  if (s.couv && (typeof s.couv !== 'object' || !Number.isFinite(s.couv.fin))) s.couv = null; // l'œuf qui couve : { c, fin }
  if (s.ecole && (typeof s.ecole !== 'object' || !L4_COMP[s.ecole.e])) s.ecole = null; // { e: le compagnon, t: le début }
  if (!Number.isFinite(s.duelsG)) s.duelsG = 0;
  return s;
}
const l6Fait = k => l6S().j[k] === l6Jour(),
  l6Marque = k => (l6S().j[k] = l6Jour());
const l6Toast = (t, m) => {
  toast(t, { marque: m || 'rec' });
  toastT = 3.4;
};
function l6Payer(p, quoi) {
  return matPayer(matPrix(p), quoi);
}
function l6Fin(snd) {
  if (snd !== 0) SND.play(snd || 'coin');
  L6.sale = 1;
  L3.sale = 1;
  persist();
  if (typeof l3PageSync === 'function') l3PageSync(true);
  if (typeof lobSync === 'function') lobSync();
  return true;
}
const l6Dur = ms => (save.dev && L6.vite ? 5000 : ms);
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA FORGE : Braise améliore l'arme d'un compagnon (pièces de la Forge, rapportées des expéditions, et or)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6Pieces = () => (typeof l5S === 'function' ? l5S().pieces || 0 : 0);
function l6ForgePrix(e) {
  const a = l4C(e).a;
  return { pieces: L6_T.forge.pieces[Math.min(5, a)], or: L6_T.forge.or[Math.min(5, a)] };
}
function l6ForgePourquoi(e) {
  if (!l6Bati('forge')) return 'La Forge n’est pas bâtie';
  if (typeof l4CompLa !== 'function' || !l4CompLa(e)) return 'Pas encore dans le crew';
  const a = l4C(e).a,
    P = l6ForgePrix(e);
  if (a >= L4_T.comp.nivMax) return 'Arme au niveau maximum';
  if (a >= l6Niv('forge')) return 'Améliore d’abord la Forge (niveau ' + (a + 1) + ')';
  if (l6Pieces() < P.pieces) return 'Il faut ' + P.pieces + ' pièce' + (P.pieces > 1 ? 's' : '') + ' de la Forge';
  return matPourquoi(matPrix({ or: P.or }));
}
function l6Forger(e) {
  if (!l6On() || l6ForgePourquoi(e)) return false;
  const P = l6ForgePrix(e);
  if (!l6Payer({ or: P.or }, 'la Forge')) return false;
  l5S().pieces -= P.pieces;
  const c = l4C(e);
  c.a++;
  if (typeof L4 === 'object') L4.sale = 1;
  L6.fx = { k: 'forge', t: performance.now() };
  l6Toast('Braise forge l’arme de ' + l4CompNom(e) + ' : niveau ' + c.a + ' !');
  return l6Fin('coin');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES BAINS THERMAUX : 10 minutes de repos une fois par jour, puis un bonus pour 3 parties
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6BainsPourquoi() {
  const b = l6S().bains;
  if (!l6Bati('bains')) return 'Les Bains ne sont pas bâtis';
  if (b.fin > 0) return 'Tu te reposes déjà';
  if (l6Fait('bains')) return 'Une fois par jour : reviens demain';
  return '';
}
function l6Baigner() {
  if (!l6On() || l6BainsPourquoi()) return false;
  const b = l6S().bains;
  b.fin = Date.now() + l6Dur(L6_T.bains.minutes * 60000);
  l6Marque('bains');
  l6Toast('Ondine : « Installe-toi, l’eau est parfaite. Dix minutes, pas une de moins. »');
  return l6Fin('pop');
}
const l6BainsK = () => {
  const l = Math.max(1, l6Niv('bains'));
  return { xp: 1 + L6_T.bains.xp[l] / 100, or: 1 + L6_T.bains.or[l] / 100 };
};
// ---- (lobby/gains.js : payOut) le bonus d'une partie : Bains (or, XP), temple (éclats du héros de l'élément). Une partie consomme une charge des Bains.
function l6Partie(el, win) {
  const k = { or: 1, ecl: 1, xp: 1 };
  if (!l6On()) return k;
  const s = l6S(),
    b = s.bains;
  if (b.reste > 0) {
    const B = l6BainsK();
    k.or *= B.or;
    k.xp *= B.xp;
    b.reste--;
  }
  const t = s.temple[el];
  if (t > Date.now()) {
    const T = l3Def(Object.keys(L6_TEMPLE).find(i => L6_TEMPLE[i] === el));
    k.ecl *= 1 + L6_T.temple.ecl[Math.max(1, l6Niv(T.id))] / 100;
  }
  if (win) l6Evt('victoire');
  L6.sale = 1;
  return k;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'OBSERVATOIRE : l'îlot le plus riche du jour ; la nuit, la lunette et ses étoiles filantes
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6Ilot() {
  if (!l6Bati('biblio') || typeof L5_ILOTS === 'undefined') return -1;
  const j = l6Jour();
  return (((j * 2654435761) >>> 0) % 997) % L5_ILOTS.length;
}
// (lobby/expe.js : l5Mult) l'îlot du jour, une expédition qui part de nuit quand le Phare est allumé
function l6ExpeK(i) {
  if (!l6On()) return 1;
  let k = 1;
  if (i === l6Ilot()) k *= 1 + L6_T.biblio.riche[l6Niv('biblio')] / 100;
  if (l6Bati('phare') && l6Nuit()) k *= 1 + L6_T.phare.nuit[l6Niv('phare')] / 100;
  return k;
}
function l6LunettePourquoi() {
  if (!l6Bati('biblio')) return 'L’Observatoire n’est pas bâti';
  if (!l6Nuit()) return 'Il faut attendre la nuit';
  if (l6Fait('lunette')) return 'Une fois par nuit : reviens demain soir';
  return '';
}
function l6Lunette() {
  if (!l6On() || l6LunettePourquoi()) return false;
  l6Marque('lunette');
  const n = L6_T.biblio.etoiles,
    e = L6_T.biblio.ecl[l6Niv('biblio')];
  L6.etoiles = [];
  for (let i = 0; i < n; i++) L6.etoiles.push({ t0: performance.now() + i * 700, e });
  save.sh[tHero] += n * e;
  l6Toast('Volt : « Regarde ! ' + n + ' étoiles filantes. » · +' + n * e + ' éclats pour ' + EL[tHero].hero);
  if (typeof l3PageFermer === 'function') l3PageFermer();
  return l6Fin('pop');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE NID DE DRAGONS : couver un œuf, nourrir les bébés, choisir celui qui te suit ; un bébé par couleur
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6CouleurLibre = () => {
  const s = l6S(),
    pris = s.bebes.map(d => d.c).concat(s.couv ? [s.couv.c] : []);
  return L6_T.nid.couleurs.find(c => !pris.includes(c)) || '';
};
function l6CouverPourquoi() {
  const s = l6S();
  if (!l6Bati('nid')) return 'Le Nid n’est pas bâti';
  if (s.couv) return 'Un œuf couve déjà';
  if (!(l3S().oeufs > 0)) return 'Pas d’œuf : le marchand ambulant et les expéditions en trouvent';
  if (!l6CouleurLibre()) return 'Un bébé de chaque couleur : le Nid est complet';
  return '';
}
function l6Couver() {
  if (!l6On() || l6CouverPourquoi()) return false;
  const s = l6S(),
    c = l6CouleurLibre();
  l3S().oeufs--;
  s.couv = { c, fin: Date.now() + l6Dur(L6_T.nid.eclore[l6Niv('nid')] * 3.6e6) };
  l6Toast('Un œuf ' + EL[c].n.toLowerCase() + ' couve au Nid');
  return l6Fin('pop');
}
function l6NourrirPourquoi(i) {
  const d = l6S().bebes[i];
  if (!d) return 'Pas de bébé';
  if (d.r >= L6_T.nid.grand) return 'Il est grand';
  if (d.j === l6Jour()) return 'Un repas par jour';
  return matPourquoi(matPrix({ or: L6_T.nid.repas }));
}
function l6Nourrir(i) {
  if (!l6On() || l6NourrirPourquoi(i)) return false;
  if (!l6Payer({ or: L6_T.nid.repas }, 'le Nid')) return false;
  const d = l6S().bebes[i];
  d.r++;
  d.j = l6Jour();
  l6Toast(
    d.r >= L6_T.nid.grand
      ? 'Le dragon ' + EL[d.c].n.toLowerCase() + ' est grand !'
      : 'Le bébé ' + EL[d.c].n.toLowerCase() + ' a bien mangé (' + d.r + '/' + L6_T.nid.grand + ')'
  );
  return l6Fin('pop');
}
function l6Suivre(c) {
  const s = l6S();
  s.suit = s.suit === c ? '' : c;
  return l6Fin(0);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ARÈNE : un duel en 3 manches contre un compagnon. Attaque bat Feinte, Feinte bat Parade, Parade bat Attaque
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L6_COUPS = ['attaque', 'parade', 'feinte'],
  L6_COUPN = { attaque: 'Attaque', parade: 'Parade', feinte: 'Feinte' },
  l6Bat = (a, b) =>
    (a === 'attaque' && b === 'feinte') || (a === 'feinte' && b === 'parade') || (a === 'parade' && b === 'attaque');
function l6DuelPourquoi(e) {
  const s = l6S();
  if (!l6Bati('arene')) return 'L’Arène n’est pas bâtie';
  if (e !== null && (typeof l4CompLa !== 'function' || !l4CompLa(e))) return 'Pas encore dans le crew';
  if (s.duels.j === l6Jour() && s.duels.n >= L6_T.arene.parJour)
    return L6_T.arene.parJour + ' duels par jour : reviens demain';
  return '';
}
function l6DuelDebut(e) {
  if (!l6On() || l6DuelPourquoi(e)) return false;
  const s = l6S();
  if (s.duels.j !== l6Jour()) s.duels = { j: l6Jour(), n: 0 };
  s.duels.n++;
  L6.duel = { e, m: [], moi: 0, lui: 0, fin: 0 };
  return l6Fin(0);
}
function l6DuelCoup(c, rnd) {
  const D = L6.duel;
  if (!D || D.fin || !L6_COUPS.includes(c)) return null;
  const l =
      D.u && typeof l7CoupPote === 'function' ? l7CoupPote(D, rnd) : L6_COUPS[Math.floor((rnd || Math.random)() * 3)],
    r = c === l ? 0 : l6Bat(c, l) ? 1 : -1;
  if (r > 0) D.moi++;
  else if (r < 0) D.lui++;
  D.m.push([c, l, r]);
  const G = L6_T.arene.gagne;
  if (D.moi >= G || D.lui >= G) {
    D.fin = D.moi >= G ? 1 : -1;
    const s = l6S(),
      e = D.e;
    if (D.fin > 0) {
      const or = L6_T.arene.or[l6Niv('arene')];
      save.gold += or;
      s.duelsG++;
      if (typeof gainsVol === 'function') gainsVol({ or });
      l6Toast('Duel gagné contre ' + (D.nom || l4CompNom(e)) + ' · +' + or + ' or');
      l6Evt('duel');
    } else {
      if (!D.u && typeof l4AmitiePlus === 'function') l4AmitiePlus(e, L6_T.arene.amitie);
      l6Toast((D.nom || l4CompNom(e)) + ' gagne le duel · « Belle bagarre ! »', 'info');
    }
    if (typeof l6CrewDuel === 'function') l6CrewDuel(D, D.fin); // (lot D) mes coups, le classement de la semaine
  }
  l6Fin(D.fin > 0 ? 'coin' : 'pop');
  return r;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ÉCOLE DES HÉROS : un compagnon s'entraîne pendant ton absence
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6EcoleH = () => L6_T.ecole.heures[Math.max(1, l6Niv('ecole'))];
function l6EcolePourquoi(e) {
  if (!l6Bati('ecole')) return 'L’École n’est pas bâtie';
  if (typeof l4CompLa !== 'function' || !l4CompLa(e)) return 'Pas encore dans le crew';
  return '';
}
function l6Entrainer(e) {
  if (!l6On() || l6EcolePourquoi(e)) return false;
  const s = l6S();
  s.ecole = s.ecole && s.ecole.e === e ? null : { e, t: Date.now() };
  if (s.ecole) l6Toast(l4CompNom(e) + ' s’entraîne à l’École des héros');
  return l6Fin('pop');
}
const l6EcoleFin = () => {
  const s = l6S();
  return s.ecole ? s.ecole.t + l6Dur(l6EcoleH() * 3.6e6) : 0;
};
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA TOUR DES DÉFIS : un défi par étage, dans l'ordre ; le trésor en haut ; tout repart le lundi
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6Tour() {
  const s = l6S(),
    w = l6Sem();
  if (s.tour.w !== w) s.tour = { w, n: 0, ok: 0 };
  return s.tour;
}
// un geste (qtFait, une récolte, un duel, une offrande, une expédition, une victoire) : le défi de l'étage en cours
function l6Evt(t) {
  if (!l6On() || !l6Bati('tourdefis')) return;
  const T = l6Tour();
  if (T.n >= 6 || T.ok || !L6_DEFIS[T.n] || L6_DEFIS[T.n].t !== t) return;
  T.ok = 1;
  l6Toast('Tour des défis · étage ' + (T.n + 1) + ' réussi : monte le réclamer');
  L6.sale = 1;
  persist();
}
function l6Monter() {
  if (!l6On() || !l6Bati('tourdefis')) return false;
  const T = l6Tour();
  if (!T.ok || T.n >= 6) return false;
  const or = L6_T.tour.etage.or[T.n];
  save.gold += or;
  T.n++;
  T.ok = 0;
  let dit = 'étage ' + T.n + ' · +' + or + ' or';
  if (T.n >= 6) {
    const R = L6_T.tour.tresor;
    save.gold += R.or;
    save.sh[tHero] += R.ecl;
    matGagner({ az: R.az, mb: R.mb });
    l6S().tourMax = 1;
    dit =
      'le trésor du sommet ! +' +
      (R.or + or) +
      ' or, +' +
      R.ecl +
      ' éclats, +' +
      R.az +
      ' Alzium, +' +
      R.mb +
      ' Marbrufle';
  }
  if (typeof gainsVol === 'function') gainsVol({ or });
  l6Toast('Tour des défis · ' + dit);
  return l6Fin('coin');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE THÉÂTRE : un spectacle chaque soir (l'humeur du village) ; Lyra la barde y chante si elle est restée (lot 2)
// ---------------------------------------------------------------------------------------------------------------------------------------------
if (typeof VIE_T === 'object' && VIE_T.humeur && !VIE_T.humeur.spectacle) VIE_T.humeur.spectacle = L6_T.theatre.humeur;
const l6Lyra = () => typeof qtS === 'function' && Array.isArray(qtS().fx) && qtS().fx.some(f => f.k === 'ecoute');
function l6SpectaclePourquoi() {
  if (!l6Bati('theatre')) return 'Le Théâtre n’est pas bâti';
  if (!l6Nuit()) return 'Le spectacle commence le soir';
  if (l6Fait('theatre')) return 'Un spectacle par soir : reviens demain';
  return '';
}
function l6Spectacle() {
  if (!l6On() || l6SpectaclePourquoi()) return false;
  l6Marque('theatre');
  if (typeof vieEv === 'function') vieEv('spectacle', l6Lyra() ? 2 : 1);
  L6.fx = { k: 'theatre', t: performance.now() };
  l6Toast(
    l6Lyra() ? 'Lyra chante au Théâtre : tout le village est là !' : 'Le spectacle du soir : le village applaudit'
  );
  return l6Fin('pop');
}
// l'humeur du village compte le spectacle (lobby/vie-village.js : vieHumeurCalc rend { v, etat, plus, moins })
if (typeof vieHumeurCalc === 'function') {
  const avant = vieHumeurCalc;
  vieHumeurCalc = function () {
    const R = avant.apply(this, arguments);
    try {
      const p = Math.round(vieEvSomme('spectacle', Date.now()));
      if (R && p > 0) {
        const H = VIE_T.humeur;
        R.plus.push(['Le spectacle du Théâtre', p, 'spectacle']);
        R.v = Math.max(0, Math.min(100, R.v + p));
        R.etat = R.v < H.grognon ? 0 : R.v > H.content ? 2 : 1;
      }
    } catch (_) {}
    return R;
  };
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE GRAND MARCHÉ : tous les étals du marchand ambulant, chaque offre une fois par jour ; une bonne affaire par jour à moitié prix
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6Etals = () => L3_OFFRES.communes.concat(L3_OFFRES.rares.map(O => Object.assign({ rare: 1 }, O)));
function l6Marche() {
  const s = l6S().marche;
  if (s.j !== l6Jour()) {
    s.j = l6Jour();
    s.pris = [];
  }
  return s;
}
const l6Affaire = () => {
  const L = l6Etals();
  return L[(((l6Jour() * 40503) >>> 0) % 211) % L.length].id;
};
function l6EtalPrix(O) {
  const p = l3OffrePrix(O),
    k = O.id === l6Affaire() ? L6_T.marche.remise : 1;
  return matPrix({ or: Math.round((p.or * k) / 5) * 5, az: Math.round(p.az * k), mb: Math.round(p.mb * k) });
}
function l6Acheter(id) {
  if (!l6On() || !l6Bati('marche')) return false;
  const O = l6Etals().find(o => o.id === id),
    m = l6Marche();
  if (!O || m.pris.includes(id)) return false;
  // l'achat du marchand ambulant (le même don), au prix du Marché, sans toucher à son stock du jour
  const ok = l3Acheter(id, { O, prix: l6EtalPrix(O) });
  if (ok) m.pris.push(id);
  return ok && l6Fin(0);
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE COFFRE DU CREW : seul, ta réserve (lot D : partagé avec le crew)
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6CoffreMax = m => {
  const p = L6_T.coffre.plafond[Math.max(1, l6Niv('coffre'))];
  return m === 'or' ? p : Math.round(p / 10);
};
function l6Coffre(m, sens) {
  if (!l6On() || !l6Bati('coffre') || !['or', 'az', 'mb'].includes(m)) return false;
  if (typeof l6CrewCoffre === 'function' && l6CrewCoffre(m, sens)) return l6Fin('coin'); // (lot D) le coffre partagé
  const c = l6S().coffre,
    pas = L6_T.coffre.pas[m];
  c[m] = c[m] || 0;
  if (sens > 0) {
    const n = Math.min(pas, matStock(m), l6CoffreMax(m) - c[m]);
    if (n <= 0) return false;
    // (même en DEV, où rien ne se paie : le coffre ne fabrique pas de richesses)
    const dev = save.dev;
    save.dev = false;
    let ok = false;
    try {
      ok = l6Payer({ [m]: n }, 'le Coffre');
    } finally {
      save.dev = dev;
    }
    if (!ok) return false;
    c[m] += n;
  } else {
    const n = Math.min(pas, c[m]);
    if (n <= 0) return false;
    c[m] -= n;
    if (m === 'or') lobPay(n, 'le Coffre');
    else matGagner({ [m]: n });
  }
  return l6Fin('coin');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES TEMPLES : une offrande par jour → 24 h de bonus d'éclats pour le héros de son élément
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6OffrandePourquoi(k) {
  if (!l6Bati(k)) return 'Le temple n’est pas bâti';
  if (l6Fait('t' + k)) return 'Une offrande par jour';
  return matPourquoi(matPrix({ or: L6_T.temple.offrande }));
}
function l6Offrande(k) {
  if (!l6On() || l6OffrandePourquoi(k)) return false;
  if (!l6Payer({ or: L6_T.temple.offrande }, l3Def(k).n)) return false;
  const el = L6_TEMPLE[k];
  l6Marque('t' + k);
  l6S().temple[el] = Date.now() + L6_T.temple.h * 3.6e6;
  L6.fx = { k, t: performance.now() };
  l6Toast(
    l3Def(k).n +
      ' · ' +
      EL[el].hero +
      ' : +' +
      L6_T.temple.ecl[l6Niv(k)] +
      ' % d’éclats pendant ' +
      L6_T.temple.h +
      ' h'
  );
  l6Evt('offrande');
  return l6Fin('pop');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'AUBERGE : les visiteurs (lot 2) y dorment ; un voyageur de plus par semaine
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l6Dormeurs = () => {
  const s = typeof qtS === 'function' ? qtS() : null;
  return s && s.c && s.c.vus ? Object.keys(s.c.vus).filter(id => QT_CHOIX.some(D => D.id === id)) : [];
};
function l6AccueillirPourquoi() {
  if (!l6Bati('auberge')) return 'L’Auberge n’est pas bâtie';
  if (typeof qtOn !== 'function' || !qtOn()) return 'Les visiteurs viennent avec le lot 2 (les quêtes)';
  if (l6S().aub.w === l6Sem()) return 'Un voyageur par semaine : reviens lundi';
  if (qtS().c.v) return 'Un visiteur est déjà là';
  return '';
}
function l6Accueillir() {
  if (!l6On() || l6AccueillirPourquoi()) return false;
  if (!qtVisVenir()) return false;
  l6S().aub.w = l6Sem();
  l6Toast('L’Auberge a envoyé chercher un voyageur : il arrive par le bord de l’île');
  if (typeof l3PageFermer === 'function') l3PageFermer();
  return l6Fin('pop');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// L'ATELIER DE COUTURE : des teintures rares, ajoutées aux couleurs du perso (L4_LOOK.couleurs) et cachées tant qu'elles ne sont pas achetées
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L6_C0 = L4_LOOK.couleurs.length;
L6_TEINTES.forEach(c => L4_LOOK.couleurs.push([c[0], c[1], 'rare']));
const l6Teinte = i => i < L6_C0 || l6S().teintes.includes(i - L6_C0);
function l6TeindrePourquoi(i) {
  if (!l6Bati('couture')) return 'L’Atelier de couture n’est pas bâti';
  if (l6S().teintes.includes(i)) return 'Déjà à toi';
  if (i >= Math.min(L6_TEINTES.length, l6Niv('couture'))) return 'Améliore l’Atelier (niveau ' + (i + 1) + ')';
  return matPourquoi(matPrix({ or: L6_T.couture.prix[i] }));
}
function l6Teindre(i) {
  if (!l6On() || l6TeindrePourquoi(i)) return false;
  if (!l6Payer({ or: L6_T.couture.prix[i] }, 'l’Atelier de couture')) return false;
  l6S().teintes.push(i);
  if (typeof l4Pose === 'function') l4Pose('c1', L6_C0 + i);
  l6Toast('Teinture « ' + L6_TEINTES[i][0] + ' » : ta tenue en est teinte (change-la quand tu veux, dans Mon perso)');
  return l6Fin('coin');
}
// (lobby/perso.js) une couleur rare qu'on n'a pas (ou un jeu qui ne la connaît pas) : on garde la couleur de base la plus proche
const l6Proche = hex => {
  let best = 0,
    d0 = 1e9;
  for (let i = 0; i < L6_C0; i++) {
    const h = L4_LOOK.couleurs[i][1],
      d =
        Math.abs((h >> 16) - (hex >> 16)) +
        Math.abs(((h >> 8) & 255) - ((hex >> 8) & 255)) +
        Math.abs((h & 255) - (hex & 255));
    if (d < d0) {
      d0 = d;
      best = i;
    }
  }
  return best;
};
// ce que je publie aux potes : c1, c2 de base (un pote d'avant le comprend) ; r1, r2 : la teinture rare (champ nouveau et facultatif)
function l6LookPub(p) {
  if (!p) return p;
  const o = Object.assign({}, p);
  for (const k of ['c1', 'c2'])
    if (o[k] >= L6_C0) {
      o['r' + k[1]] = o[k] - L6_C0;
      o[k] = l6Proche(L4_LOOK.couleurs[o[k]][1]);
    }
  return o;
}
function l6LookNet(src, r) {
  if (!r || !src) return r;
  for (const k of ['1', '2']) {
    const v = src['r' + k];
    if (Number.isInteger(v) && v >= 0 && v < L6_TEINTES.length) r['c' + k] = L6_C0 + v;
  }
  return r;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES TOURS DE GARDE : le guet du jour ; LE JARDIN DU SOUVENIR ; LA PLACE DES TROPHÉES
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6GuetPourquoi(k) {
  if (!l6Bati(k)) return 'La tour n’est pas bâtie';
  if (l6Fait('g' + k)) return 'Le guet est fait pour aujourd’hui';
  return '';
}
function l6Guet(k) {
  if (!l6On() || l6GuetPourquoi(k)) return false;
  l6Marque('g' + k);
  const or = L6_T.garde.or[l6Niv(k)];
  save.gold += or;
  if (typeof gainsVol === 'function') gainsVol({ or });
  l6Toast(l3Def(k).n + ' · le guet est fait, rien à signaler · +' + or + ' or');
  return l6Fin('coin');
}
const l6Souvenirs = () => [1, 2, 3, 4, 5].filter(l6ChapFini),
  l6Exploits = () =>
    L6_EXPLOITS.filter(X => {
      try {
        return X.f();
      } catch (_) {
        return false;
      }
    });
// ---------------------------------------------------------------------------------------------------------------------------------------------
// le temps passe (deux fois par seconde, lobby/bientot-monde.js : l3Image) : le repos, l'œuf, l'entraînement
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l6Pousse() {
  if (!l6On()) return;
  const s = l6S(),
    now = Date.now();
  let ch = false;
  if (s.bains.fin > 0 && now >= s.bains.fin) {
    s.bains.fin = 0;
    s.bains.reste = L6_T.bains.parties;
    const B = l6BainsK();
    l6Toast(
      'Bien reposé ! Tes ' +
        L6_T.bains.parties +
        ' prochaines parties : +' +
        Math.round((B.xp - 1) * 100) +
        ' % d’XP, +' +
        Math.round((B.or - 1) * 100) +
        ' % d’or'
    );
    ch = true;
  }
  if (s.couv && now >= s.couv.fin) {
    s.bebes.push({ c: s.couv.c, r: 0, j: 0 });
    if (!s.suit) s.suit = s.couv.c;
    l6Toast('Le Nid : un bébé dragon ' + EL[s.couv.c].n.toLowerCase() + ' est né ! Il te suit.');
    s.couv = null;
    ch = true;
  }
  if (s.ecole && now >= l6EcoleFin()) {
    const e = s.ecole.e,
      c = l4C(e);
    s.ecole.t = now;
    if (c.c < l4CompMax(e)) {
      c.c++;
      l6Toast(l4CompNom(e) + ' a fini son entraînement : ' + KIT[e].skill + ' niveau ' + c.c + ' !');
    } else {
      if (typeof l4AmitiePlus === 'function') l4AmitiePlus(e, L6_T.ecole.amitie);
      l6Toast(l4CompNom(e) + ' a fini son entraînement : il est déjà au plus haut, l’amitié monte');
    }
    if (typeof L4 === 'object') L4.sale = 1;
    ch = true;
  }
  if (ch) l6Fin('coin');
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE DEV : la page du lot B (interrupteur, tout ouvrir, tout finir, remettre à zéro)
// ---------------------------------------------------------------------------------------------------------------------------------------------
// bâtir k tout de suite au niveau l (1 par défaut) : DEV et tests
function l6DevBatir(k, l) {
  if (!l6On() || !L6_IDS.includes(k)) return false;
  const b = l3B(k);
  b.fin = 0;
  b.l = Math.max(b.l, Math.min(6, l || 1));
  b.t = Date.now();
  L3.sale = L6.sale = 1;
  return true;
}
function lbDevHtml(B) {
  if (!vieIci()) return '';
  const on = vieOpts().lb !== 0;
  let h = B('lb:lb', 'Lot B · les bâtiments qui s’ouvrent : ' + (on ? 'oui' : 'non'), on);
  if (on && !l6On()) h += B('lb:rien', '· (avec le lot 3 : île d’essai au niveau 6, au plan du village)');
  if (l6On())
    h +=
      B('lb:ouvrir', '· Tout ouvrir : bâtir chaque bâtiment (niveau 1)') +
      B('lb:max', '· Tout au niveau 6') +
      B('lb:finir', '· Tout finir : chantiers, repos, œuf, entraînement') +
      B('lb:jour', '· Passer au jour suivant (gestes du jour, Marché)') +
      B('lb:oeufs', '· +3 œufs de dragon, +10 pièces de la Forge') +
      B('lb:vite', '· Minuteries de 5 s : ' + (L6.vite ? 'oui' : 'non'), !!L6.vite) +
      B('lb:raz', '· Remettre le lot B à zéro');
  return h;
}
function lbDev(a) {
  if (typeof a !== 'string' || !a.startsWith('lb:')) return false;
  if (a === 'lb:lb') {
    vieOptPose('lb', vieOpts().lb !== 0 ? 0 : 1);
    L3.sale = 1;
    return true;
  }
  if (!l6On()) return true;
  const s = l6S();
  if (a === 'lb:ouvrir' || a === 'lb:max') {
    for (const k of L6_IDS) l6DevBatir(k, a === 'lb:max' ? 6 : 1);
    toast(a === 'lb:max' ? 'Tous les bâtiments au niveau 6' : 'Tous les bâtiments sont bâtis');
  } else if (a === 'lb:finir') {
    for (const k of L6_IDS) {
      const b = save.l3.b[k];
      if (b && b.fin > 0) b.fin = Date.now() - 1;
    }
    if (s.bains.fin > 0) s.bains.fin = 1;
    if (s.couv) s.couv.fin = 1;
    if (s.ecole) s.ecole.t = 1;
    l3Pousse();
    l6Pousse();
  } else if (a === 'lb:jour') {
    L6.jourDev++;
    toast('Lot B : le jour suivant');
  } else if (a === 'lb:oeufs') {
    l3S().oeufs += 3;
    if (typeof l5S === 'function') l5S().pieces = (l5S().pieces || 0) + 10;
    toast('+3 œufs, +10 pièces de la Forge');
  } else if (a === 'lb:vite') L6.vite = !L6.vite;
  else if (a === 'lb:raz') {
    delete save.l3.six;
    delete save.l3.cache;
    for (const k of L6_IDS) delete save.l3.b[k];
    L6.jourDev = 0;
    L6.duel = null;
    toast('Lot B remis à zéro');
  }
  L3.sale = L6.sale = 1;
  persist();
  return true;
}
