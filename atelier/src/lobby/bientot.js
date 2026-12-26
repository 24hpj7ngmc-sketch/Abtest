// [lobby/bientot.js] (le livre, lot 3) L'état et les règles : le bouton du lot, la sauvegarde (une seule clé nouvelle : save.l3), les noms et les niveaux qui changent sur l'île
// d'essai, LE PLAN (où va chaque chantier : l3Plan recale le croquis sur le plan du village sans déplacer les 14 bâtiments en jeu), le Moulin et la Serre céleste
// (bâtir, améliorer, produire, ramasser), la Mine d'Alzium, le Marbrufle en butin, le marchand ambulant, le siège du crew, les outils DEV. Les chiffres : L3_T (lobby/bientot-table.js).
const L3 = { plan: null, sig: '', noms: null, t: 0, jourDev: 0 };
// ---- où et quand : l'île d'essai à soi, chez soi (comme les lots 1 et 2), au plan du village (les places sont celles du niveau 6), avec son propre bouton DEV
const l3On = () => (vieIci() || solInvite()) && vieOpts().l3 !== 0 && typeof planGOn === 'function' && planGOn();
const l3Def = id => L3_BAT.find(D => D.id === id) || null;
// ---- la sauvegarde : save.l3 (nouvelle clé ; les versions d'avant l'ignorent)
function l3S() {
  let s = save.l3;
  if (!s || typeof s !== 'object' || Array.isArray(s)) s = save.l3 = {};
  if (!s.b || typeof s.b !== 'object' || Array.isArray(s.b)) s.b = {}; // le Moulin et la Serre : { l: niveau, fin: la fin du chantier (ms) ou 0, r: la réserve, t: la dernière mise à jour }
  if (!s.siege || typeof s.siege !== 'object' || Array.isArray(s.siege)) s.siege = {}; // { nom, bl: blason, c1, c2: couleurs, adj: [noms des adjoints], inv: 1 (les invités sont accueillis) }
  if (!Array.isArray(s.siege.adj)) s.siege.adj = [];
  if (!s.mar || typeof s.mar !== 'object' || Array.isArray(s.mar)) s.mar = {}; // le marchand ambulant : { j: le jour du stock, pris: [offres achetées] }
  if (!Array.isArray(s.mar.pris)) s.mar.pris = [];
  if (!Number.isFinite(s.oeufs)) s.oeufs = 0; // les œufs de dragon gardés pour le Nid
  if (!Array.isArray(s.tenues)) s.tenues = []; // les tenues gardées pour le perso (lot 4)
  return s;
}
const l3Ile = () => (typeof palN === 'function' ? palN() : save.evo || 1);
// ---- les noms et les niveaux d'ouverture qui changent tant que le lot est allumé (3.2, 3.3, 3.4) ; remis comme avant dès qu'il s'éteint ou qu'on quitte l'île d'essai
function l3Noms() {
  const on = l3On();
  if (on === !!L3.noms) return;
  // la réserve de la Mine change d'unité avec elle (une fois : retenu dans save.l3.az)
  if (save.hv && save.hv.s && typeof save.hv.s.mine === 'number') {
    if (on && !l3S().az) {
      save.hv.s.mine *= L3_T.mine.k;
      l3S().az = 1;
    } else if (!on && save.l3 && save.l3.az) {
      save.hv.s.mine /= L3_T.mine.k;
      delete save.l3.az;
    }
  }
  if (on) {
    L3.noms = { n: {}, d: {}, lv: {}, bpn: {}, upd: UPD.mine };
    // la ligne « Améliorer » de la Mine parle d'Alzium
    UPD.mine = ['Alzium produit à chaque partie terminée', l => '+' + Math.round(MINEG[l] * L3_T.mine.k) + ' Alzium'];
    for (const k in L3_NOMS) {
      L3.noms.n[k] = CAT[k].n;
      L3.noms.d[k] = CAT[k].d;
      L3.noms.bpn[k] = BPN[k];
      CAT[k].n = L3_NOMS[k][0];
      CAT[k].d = L3_NOMS[k][2];
      BPN[k] = [L3_NOMS[k][0], L3_NOMS[k][1]];
    }
    for (const k in L3_NIV) {
      L3.noms.lv[k] = CAT[k].lv;
      if (L3_NIV[k] > 1) CAT[k].lv = L3_NIV[k];
      else delete CAT[k].lv;
    }
  } else {
    UPD.mine = L3.noms.upd;
    for (const k in L3.noms.n) {
      CAT[k].n = L3.noms.n[k];
      CAT[k].d = L3.noms.d[k];
      BPN[k] = L3.noms.bpn[k];
    }
    for (const k in L3.noms.lv) {
      if (L3.noms.lv[k] === undefined) delete CAT[k].lv;
      else CAT[k].lv = L3.noms.lv[k];
    }
    L3.noms = null;
  }
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE PLAN : chaque place du croquis est recalée (la plus proche qui ne gêne ni un bâtiment en jeu, ni un chemin, ni l'eau, ni un coin à découvrir, ni un autre chantier)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3Coeur(R) {
  const c = L3_T.chantier.coeur;
  return Math.max(c[1], Math.min(c[2], R * c[0]));
}
function l3PlanSig() {
  let s = Math.round(RI) + '';
  for (const B of save.vil) if (CAT[B.t] && CAT[B.t].up) s += '|' + B.t + Math.round(B.x) + ',' + Math.round(B.z);
  return s;
}
function l3Pente(x, z, rc) {
  let a = 1e9,
    b = -1e9;
  for (let i = 0; i < 8; i++) {
    const h = hAt(x + Math.sin(i * 0.785) * rc, z + Math.cos(i * 0.785) * rc);
    a = Math.min(a, h);
    b = Math.max(b, h);
  }
  const h0 = hAt(x, z);
  return { d: Math.max(b, h0) - Math.min(a, h0), bas: Math.min(a, h0) };
}
// la place (x, z) convient-elle à un chantier de cœur rc ? faits : les chantiers déjà placés ; pente : l'écart de hauteur accepté
// (19/12) le creux de la montagne où se fait le lac (lobby/eau.js : eauLac), d'après le relief brut (MH0) : même tant que le lac n'est pas rempli
function l3Creux(x, z) {
  try {
    const i = Math.round((x + VH) / VC),
      j = Math.round((z + VH) / VC);
    return i >= 0 && j >= 0 && i < VW && j < VW && MH0[i + j * VW] < -0.5;
  } catch (e) {
    return false;
  }
}
function l3Libre(x, z, rc, faits, pente) {
  if (Math.hypot(x, z) > RI - rc - 6) return false;
  const P = l3Pente(x, z, rc);
  if (P.bas < -0.3 || P.d > pente) return false;
  for (const B of save.vil) {
    const C = CAT[B.t];
    if (C && !C.pass && Math.hypot(x - B.x, z - B.z) < rOf(B) + rc + (C.up ? 7 : 1)) return false;
  }
  if (typeof citProche === 'function' && citProche(x, z, rc + 6)) return false;
  if (Math.hypot(x - PLANG_PLACE[0], z - PLANG_PLACE[1]) < PLANG_PLACE[2] + rc + 5) return false;
  for (const T of TGS.L) if (Math.hypot(x - T.x, z - T.z) < T.R + rc + 3) return false;
  if (payNearRoad(x, z, rc + 2) || payNearRiv(x, z, rc + 2.5)) return false;
  // (19/12) pas dans un lac ni une mare (l'eau de l'île d'essai, lobby/eau.js) : le centre et deux cercles
  if (typeof rnPresEau === 'function')
    for (let k = 0; k < 17; k++) {
      const r = k ? (k > 8 ? rc : rc * 0.5) : 0,
        a = k * 0.785;
      if (rnPresEau(x + Math.sin(a) * r, z + Math.cos(a) * r) || l3Creux(x + Math.sin(a) * r, z + Math.cos(a) * r))
        return false;
    }
  for (const c of PLANG_COINS) if (Math.hypot(x - c[1], z - c[2]) < 15 + rc) return false;
  for (const L of [typeof PGK !== 'undefined' ? PGK.vide : [], typeof PGV !== 'undefined' ? PGV.vide : []])
    for (const v of L) if (Math.hypot(x - v[0], z - v[1]) < v[2] + rc + 1) return false;
  for (const S of faits) if (!S.cercle && Math.hypot(x - S.x, z - S.z) < (S.rr || S.rc) + rc + 7) return false;
  return true;
}
function l3Plan() {
  const sig = l3PlanSig();
  if (L3.plan && L3.sig === sig) return L3.plan;
  const T = L3_T.chantier,
    faits = [],
    r1 = v => Math.round(v * 10) / 10;
  // les plus grands d'abord : ils ont le moins de choix
  for (const D of L3_BAT.slice().sort((a, b) => b.p[2] - a.p[2])) {
    const R = D.p[2],
      S = { id: D.id, D, x: D.p[0], z: D.p[1], R, rc: l3Coeur(R), gros: R >= 30 ? 2 : R >= 16 ? 1 : 0, dep: 0 };
    S.rr = Math.max(S.rc, typeof l6Emprise === 'function' ? l6Emprise(D.id) : 0); // (19/12) la place gardée : le bâtiment entier au niveau 6
    if (D.cercle) {
      // la Place des trophées : autour de la Grand-Place, rien à recaler
      S.cercle = 1;
      S.x = PLANG_PLACE[0];
      S.z = PLANG_PLACE[1];
      S.R = PLANG_PLACE[2] + 6;
      S.rc = 0;
      faits.push(S);
      continue;
    }
    let ok = false;
    // (V25.6) l'île à plat : les places d'avant, tant que le village n'a pas bougé (sinon un bâtiment déjà bâti changerait de place au chargement)
    // (V26.1) en visite : les places du chef
    const g0 = solVu()
      ? solJson(solVu().pl, {})[D.id]
      : save.sol0 && save.sol0.s === sig && solPlat() && save.sol0.p[D.id];
    if (Array.isArray(g0) && Number.isFinite(g0[0]) && Number.isFinite(g0[1])) {
      S.x = g0[0];
      S.z = g0[1];
      ok = true;
    }
    for (const pente of [T.pente, T.pente * 2.2, 99]) {
      for (let d = 0; d <= (pente === 99 && S.rr > S.rc ? T.cherche * 2 : T.cherche) && !ok; d += 3) {
        const n = d ? Math.max(8, Math.round((2 * Math.PI * d) / 5)) : 1;
        for (let j = 0; j < n && !ok; j++) {
          const a = (j / n) * 2 * Math.PI + d * 0.37,
            x = r1(D.p[0] + Math.sin(a) * d),
            z = r1(D.p[1] + Math.cos(a) * d);
          if (!l3Libre(x, z, S.rr, faits, pente)) continue;
          S.x = x;
          S.z = z;
          S.dep = d;
          ok = true;
        }
      }
      if (ok) break;
    }
    S.force = !ok; // aucune place libre à 75 m (150 m pour un bâtiment refait, au dernier essai) : il reste à la place du croquis
    // le panneau regarde le cœur du village
    S.ry = Math.round(Math.atan2(PLANG_PLACE[0] - S.x, PLANG_PLACE[1] - S.z) * 100) / 100;
    faits.push(S);
  }
  // dans l'ordre de la table
  L3.plan = L3_BAT.map(D => faits.find(S => S.id === D.id));
  L3.sig = sig;
  return L3.plan;
}
// (V25.6) l'île vidée depuis LA ROUE (lobby/ile-zero.js : save.l3.cache) : une place où rien n'est bâti ne montre plus son chantier ni son panneau
const l3Cache = id =>
  !!((solVu() ? solVu().ca : save.l3 && save.l3.cache) && !window.__palApercu) &&
  l3Etat(id) !== 'bati' &&
  l3Etat(id) !== 'chantier';
const l3Site = id => (l3On() ? l3Plan().find(S => S.id === id) || null : null);
// la signature de ce qui retire les arbres (lobby/packs.js : pksSig, pksLibre) : vide quand le lot est éteint
function l3Sig() {
  if (!l3On() || !L3.plan) return '';
  return (
    'l3' +
    ((solVu() ? solVu().ca : save.l3 && save.l3.cache) ? 'c' : '') +
    L3.plan.length +
    L3.sig.length +
    (L3.pans || []).length +
    L3.plan.reduce((a, S) => a + Math.round(S.x + S.z * 3), 0)
  );
}
// un arbre des packs peut-il pousser en (x, z) ? non dans le cœur d'un chantier
function l3Arbre(x, z, pad) {
  if (!l3On() || !L3.plan) return true;
  const c = L3_T.chantier.clair,
    ray = typeof l6Places === 'function' ? l6Places().ray : {}; // les rayons des bâtiments bâtis
  for (const S of L3.plan)
    if (
      !S.cercle &&
      !l3Cache(S.id) &&
      Math.hypot(S.x - x, S.z - z) < Math.max(S.rc + c[0], S.R * c[1], ray[S.id] ? ray[S.id] + 4 : 0) + pad
    )
      return false;
  if (typeof l6Parvis === 'function')
    for (const q of l6Parvis()) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + pad) return false;
  // autour des socles et du panneau de la Place des trophées
  if (!l3Cache('trophees'))
    for (const q of L3.pans || []) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + pad) return false;
  return true;
}
// pas d'herbe haute dans un chantier ni devant son panneau (lobby/rendu-herbe.js) : des ronds [x, z, rayon]
function l3Herbe() {
  if (!l3On() || !L3.plan) return [];
  const C = [];
  for (const S of L3.plan) if (!S.cercle && !l3Cache(S.id)) C.push([S.x, S.z, S.rc + 5]);
  if (!l3Cache('trophees')) for (const q of L3.pans || []) C.push([q[0], q[1], 2.2]);
  return C;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE MOULIN ET LA SERRE CÉLESTE : ils s'ouvrent pour de bon (3.3). k = 'moulin' | 'serre'
// ---------------------------------------------------------------------------------------------------------------------------------------------
const L3_OUV = ['moulin', 'serre'],
  L3_RES = { moulin: 'or', serre: 'ecl' },
  // (le livre, lot 5) le Port des nuages se bâtit et s'améliore comme eux, mais ne produit rien : son état est dans save.l5 (lobby/expe.js)
  l3Port = k => k === 'port' && typeof l5On === 'function' && l5On(),
  // (lot B) tous les autres chantiers (sauf les terrains) s'ouvrent à leur niveau : lobby/batis.js
  l3Ouv = k => L3_OUV.includes(k) || l3Port(k) || (typeof l6Ouv === 'function' && l6Ouv(k));
// son état : { l: le niveau fini (0 : pas bâti), fin: > 0 un chantier court jusque-là, vers: le niveau visé }
function l3B(k) {
  if (l3Port(k)) return l5P();
  const s = l3S();
  let b = s.b[k];
  if (!b || typeof b !== 'object') b = s.b[k] = { l: 0, fin: 0, r: 0, t: Date.now() };
  if (!Number.isFinite(b.l)) b.l = 0;
  if (!Number.isFinite(b.fin)) b.fin = 0;
  if (!Number.isFinite(b.r)) b.r = 0;
  if (!Number.isFinite(b.t)) b.t = Date.now();
  return b;
}
const l3Bati = k => l3Ouv(k) && l3B(k).l >= 1,
  l3EnChantier = k => l3Ouv(k) && l3B(k).fin > 0,
  // (le livre, lot 4) le compagnon qui y travaille (Sylve à la Serre) : l4Bonus (lobby/perso.js)
  l3Taux = (k, l) =>
    Math.round(
      L3_T[k].parHeure[Math.max(0, Math.min(6, l === undefined ? l3B(k).l : l))] *
        vieProd() *
        (typeof l4Bonus === 'function' ? l4Bonus(k) : 1)
    ),
  l3Plafond = k => l3Taux(k) * L3_T[k].plafond;
// le prix et la durée (ms) pour amener k au niveau l (1 : le bâtir)
function l3Prix(k, l) {
  l = Math.max(1, Math.min(6, l | 0));
  const f = L3_T.prixK * (typeof l6PrixK === 'function' ? l6PrixK(k) : 1),
    r = v => Math.round((v * f) / 5) * 5;
  return matPrix({ or: r(BAR.or[l]), az: r(BAR.az[l]), mb: r(BAR.mb[l]) });
}
const l3Duree = l => L3_T.minutes[Math.max(1, Math.min(6, l | 0))] * 60000;
// pourquoi on ne peut pas (bâtir ou améliorer) : '' = on peut
function l3Pourquoi(k) {
  const b = l3B(k),
    D = l3Def(k),
    l = b.l + 1;
  if (b.fin > 0) return 'Le chantier est en cours';
  if (b.l >= 6) return 'Niveau maximum';
  if (!save.dev && D.niv > l3Ile()) return 'S’ouvre au niveau ' + D.niv + ' de l’île';
  if (!save.dev && l > l3Ile()) return 'Il faut une île de niveau ' + l;
  return matPourquoi(l3Prix(k, l));
}
function l3Batir(k) {
  if (!l3On() || !l3Ouv(k) || l3Pourquoi(k)) return false;
  const b = l3B(k),
    l = b.l + 1,
    D = l3Def(k);
  if (!matPayer(l3Prix(k, l), D.n)) return false;
  if (typeof l7Batir === 'function') l7Batir(k, l); // (lot D) chez un pote : le chantier part aussi au chef
  l3Pousse();
  b.fin = Date.now() + (save.dev ? 4000 : l3Duree(l));
  toast(D.n + ' : ' + (l === 1 ? 'les bâtisseurs se mettent au travail' : 'amélioration lancée vers le niveau ' + l));
  SND.play('coin');
  persist();
  L3.sale = 1;
  return true;
}
// le temps passe : les chantiers finissent, les réserves se remplissent (appelé deux fois par seconde, et avant chaque lecture)
function l3Pousse() {
  const now = Date.now();
  let change = false;
  for (const k of L3_OUV.concat(typeof l6Ids === 'function' ? l6Ids() : [])) {
    const b = l3B(k);
    if (b.fin > 0 && now >= b.fin) {
      // la réserve d'avant le chantier est gardée ; le nouveau niveau produit à partir de maintenant
      l3Produit(k, b, b.fin);
      b.fin = 0;
      b.l = Math.min(6, b.l + 1);
      b.t = now;
      change = true;
      toast(
        l3Def(k).n +
          (b.l === 1 ? (L3_T[k] ? ' : ouvert ! Il produit ' : ' : ouvert !') : ' : niveau ' + b.l + ' ! ') +
          (b.l === 1 && L3_T[k] ? l3TauxTexte(k) : ''),
        { marque: 'rec' }
      );
      SND.play('coin');
    }
    l3Produit(k, b, now);
  }
  if (change) {
    L3.sale = 1;
    persist();
  }
}
function l3Produit(k, b, now) {
  if (b.l < 1 || !L3_T[k] || !L3_T[k].parHeure) {
    b.t = now;
    return;
  }
  const h = Math.max(0, Math.min(72, (now - b.t) / 3.6e6));
  b.t = now;
  b.r = Math.min(Math.max(b.r, l3Plafond(k)), b.r + l3Taux(k) * h);
}
const l3Unite = k => (L3_RES[k] === 'or' ? 'or' : 'éclats'),
  l3TauxTexte = (k, l) =>
    L3_T[k] && L3_T[k].parHeure
      ? '+' + l3Taux(k, l) + ' ' + l3Unite(k) + ' par heure'
      : typeof l6Role === 'function'
        ? l6Role(k)
        : '';
// ramasser la réserve (en passant devant, ou par le panneau) ; force : même une petite réserve
function l3Recolter(k, force) {
  if (!l3On() || !l3Bati(k)) return 0;
  l3Pousse();
  const b = l3B(k),
    n = Math.floor(b.r);
  if (n < (force ? 1 : L3_T[k].mini)) return 0;
  b.r -= n;
  const S = l3Site(k),
    de = S ? { x: S.x, y: hAt(S.x, S.z) + 5, z: S.z } : undefined;
  if (L3_RES[k] === 'or') save.gold += n;
  else save.sh[tHero] += n;
  toast(
    'Récolte ' +
      (k === 'moulin' ? 'du Moulin' : 'de la Serre céleste') +
      ' · +' +
      n +
      (k === 'moulin' ? ' or' : ' éclats pour ' + EL[tHero].hero),
    { marque: 'rec' }
  );
  toastT = 3;
  if (typeof gainsVol === 'function') gainsVol(k === 'moulin' ? { de, or: n } : { de, ecl: n });
  if (typeof l4Evt === 'function') l4Evt('bravo'); // (le livre, lot 4) un compagnon félicite
  if (typeof qsSemFait === 'function') qsSemFait('recolte'); // (lot A) « la grande récolte »
  if (typeof l6Evt === 'function') l6Evt('recolte'); // (lot B) le défi de la Tour
  SND.play('coin');
  persist();
  if (typeof lobSync === 'function') lobSync();
  return n;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LA MINE D'ALZIUM (3.3) : la réserve de la Mine (lobby/recoltes.js) compte en Alzium ; l'or ne vient plus d'elle
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l3MineAz = () => l3On(),
  l3MineK = () => (l3On() ? L3_T.mine.k : 1);
// « parfois le butin d'une partie » : du Marbrufle à la fin d'une partie (appelé par payOut, lobby/gains.js) ; rend le nombre gagné
function l3Butin(win) {
  if (!l3On()) return 0;
  const B = L3_T.butin;
  L3.butin = 0;
  if (Math.random() >= B.chance) return 0;
  const n = Math.round((B.mb[0] + Math.random() * (B.mb[1] - B.mb[0])) * (win ? B.victoire : 1));
  save.mb = (+save.mb || 0) + n;
  L3.butin = n;
  return n;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE MARCHAND AMBULANT (3.4) : 4 offres par jour, dont une rare
// ---------------------------------------------------------------------------------------------------------------------------------------------
const l3Jour = () => vieJour() + L3.jourDev;
function l3Offres() {
  const j = l3Jour(),
    s = l3S();
  if (s.mar.j !== j) {
    s.mar.j = j;
    s.mar.pris = [];
  }
  // un tirage qui ne dépend que du jour : tout le monde voit le même stock, et il ne change pas en rouvrant le panneau
  let g = (j * 2654435761) >>> 0 || 1;
  const rnd = () => {
      g ^= g << 13;
      g >>>= 0;
      g ^= g >>> 17;
      g ^= g << 5;
      g >>>= 0;
      return g / 4294967296;
    },
    tire = (L, n) => {
      const R = L.slice(),
        o = [];
      while (o.length < n && R.length) o.push(R.splice(Math.floor(rnd() * R.length), 1)[0]);
      return o;
    },
    // le panier de plats a besoin du lot 1 ; les heures de récolte, d'un Moulin ou d'une Serre bâtis
    ok = O => (!O.don.plat || vieOn()) && (!O.don.h || l3Bati(O.don.h[0]));
  return tire(L3_OFFRES.communes.filter(ok), L3_T.marchand.communes)
    .map(O => Object.assign({ rare: 0 }, O))
    .concat(tire(L3_OFFRES.rares, L3_T.marchand.rares).map(O => Object.assign({ rare: 1 }, O)));
}
const l3OffrePrise = id => l3S().mar.pris.includes(id);
function l3OffrePrix(O) {
  const k = typeof viePrixK === 'function' ? viePrixK() : 1; // (lot 1) une marchande qui boude, la brute du village : l'or coûte plus cher
  return matPrix({ or: Math.round(((O.prix.or || 0) * k) / 5) * 5, az: O.prix.az, mb: O.prix.mb });
}
// (lot B) le Grand Marché achète par ici : marche = { O: l'offre, prix } (sans toucher au stock du marchand ambulant)
function l3Acheter(id, marche) {
  if (!l3On()) return false;
  const O = marche ? marche.O : l3Offres().find(o => o.id === id),
    s = l3S();
  if (!O || (!marche && l3OffrePrise(id))) return false;
  if (O.don.bourse && save.boost) {
    toast('Tu as déjà une bourse de départ prête');
    return false;
  }
  if (!matPayer(marche ? marche.prix : l3OffrePrix(O), O.n)) return false;
  const d = O.don;
  let dit = O.s;
  if (d.or) save.gold += d.or;
  if (d.ecl) save.sh[tHero] += d.ecl;
  if (d.az || d.mb) matGagner({ az: d.az, mb: d.mb });
  if (d.or || d.ecl) if (typeof gainsVol === 'function') gainsVol({ or: d.or, ecl: d.ecl });
  if (d.plat) {
    const pl = vieS().pl,
      noms = [];
    for (let i = 0; i < d.plat; i++) {
      const k = vieTire(VIE_PLATS);
      pl[k] = Math.min(VIE_T.platsMax, (pl[k] || 0) + 1);
      noms.push(VIE_T.plats[k].n);
    }
    dit = noms.join(', ');
  }
  if (d.deco) for (let i = 0; i < d.deco[1]; i++) decoInvPlus(d.deco[0]);
  if (d.plan) decoInvPlus(d.plan);
  if (d.bourse) save.boost = 1;
  if (d.h && l3Bati(d.h[0])) {
    l3Pousse();
    l3B(d.h[0]).r += l3Taux(d.h[0]) * d.h[1];
  }
  if (d.tenue && !s.tenues.includes(d.tenue)) s.tenues.push(d.tenue);
  if (d.oeuf) s.oeufs += d.oeuf;
  if (!marche) s.mar.pris.push(id);
  toast((marche ? 'Grand Marché · ' : O.rare ? 'Trouvaille rare · ' : 'Marchand ambulant · ') + O.n + ' : ' + dit, {
    marque: 'rec'
  });
  toastT = 3.2;
  SND.play('coin');
  persist();
  if (typeof lobSync === 'function') lobSync();
  return true;
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LE SIÈGE DU CREW (3.4) : le nom, le blason et les couleurs du crew ; les adjoints du chef ; les invités. Tout est gardé chez soi (rien sur le serveur du crew).
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3Siege() {
  const g = l3S().siege,
    n = L3_COULEURS.length;
  return {
    nom: typeof g.nom === 'string' && g.nom.trim() ? g.nom.trim().slice(0, L3_T.siege.nom) : 'Crew de ' + viePseudo(),
    bl: Number.isInteger(g.bl) && g.bl >= 0 && g.bl < L3_BLASONS.length ? g.bl : 0,
    c1: Number.isInteger(g.c1) && g.c1 >= 0 && g.c1 < n ? g.c1 : 0,
    c2: Number.isInteger(g.c2) && g.c2 >= 0 && g.c2 < n ? g.c2 : 4,
    adj: g.adj.filter(a => typeof a === 'string').slice(0, L3_T.siege.adjoints),
    inv: g.inv !== 0
  };
}
function l3SiegePose(k, v) {
  if (!l3On()) return;
  const g = l3S().siege;
  if (k === 'nom')
    g.nom = String(v || '')
      .replace(/[<>&"]/g, '')
      .trim()
      .slice(0, L3_T.siege.nom);
  else if (k === 'bl' || k === 'c1' || k === 'c2') g[k] = v | 0;
  else if (k === 'inv') g.inv = v ? 1 : 0;
  else if (k === 'adj') {
    const i = g.adj.indexOf(v);
    if (i >= 0) g.adj.splice(i, 1);
    else if (g.adj.length < L3_T.siege.adjoints) g.adj.push(v);
    else {
      toast('Deux adjoints au plus : retire-en un d’abord');
      return;
    }
  }
  L3.sale = 1;
  persist();
}
// ceux que le chef peut nommer adjoints : les membres du crew logés au Palais (lobby/palais.js), sauf lui
function l3Membres() {
  const B = typeof palaisB === 'function' ? palaisB() : null,
    P = B && typeof palaisVue === 'function' ? palaisVue(B) : null;
  return P ? P.E.filter(e => !e.moi && e.nom).map(e => e.nom) : [];
}
// ---------------------------------------------------------------------------------------------------------------------------------------------
// LES OUTILS DEV (lobby/dev.js)
// ---------------------------------------------------------------------------------------------------------------------------------------------
function l3DevHtml(B) {
  if (!vieIci()) return '';
  const on = vieOpts().l3 !== 0;
  let h = B('l3:l3', 'Le livre · lot 3 : les bâtiments : ' + (on ? 'oui' : 'non'), on);
  if (on && !l3On()) h += B('l3:rien', '· (les chantiers se voient au plan du village : île d’essai au niveau 6)');
  if (l3On())
    h +=
      B('l3:finir', '· Finir les chantiers du Moulin et de la Serre') +
      B('l3:bati', '· Bâtir le Moulin et la Serre tout de suite') +
      B('l3:plein', '· Remplir leurs réserves') +
      B('l3:jour', '· Marchand ambulant : le stock de demain') +
      B('l3:raz', '· Remettre le lot 3 à zéro');
  return h;
}
function l3Dev(a) {
  if (typeof a !== 'string' || !a.startsWith('l3:')) return false;
  if (a === 'l3:l3') {
    vieOptPose('l3', vieOpts().l3 !== 0 ? 0 : 1);
    L3.sale = 1;
    return true;
  }
  if (!l3On()) return true;
  if (a === 'l3:finir') {
    for (const k of L3_OUV) if (l3B(k).fin > 0) l3B(k).fin = Date.now() - 1;
    l3Pousse();
  } else if (a === 'l3:bati') {
    for (const k of L3_OUV) {
      const b = l3B(k);
      b.fin = 0;
      b.l = Math.max(1, b.l);
      b.t = Date.now();
    }
    toast('Le Moulin et la Serre céleste sont bâtis');
  } else if (a === 'l3:plein') {
    for (const k of L3_OUV) if (l3Bati(k)) l3B(k).r = l3Plafond(k);
    toast('Réserves pleines');
  } else if (a === 'l3:jour') {
    L3.jourDev++;
    toast('Marchand ambulant : nouveau stock');
  } else if (a === 'l3:raz') {
    const az = save.l3 && save.l3.az;
    delete save.l3;
    if (az) l3S().az = 1; // la réserve de la Mine reste en Alzium
    L3.jourDev = 0;
    toast('Lot 3 remis à zéro');
  }
  L3.sale = 1;
  persist();
  return true;
}
