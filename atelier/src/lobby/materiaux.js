// [lobby/materiaux.js] (ressources, 5/12/2026, commande claude/prompt-ressources.md, contrat docs/RESSOURCES-CONTRAT.md) Les deux matériaux de l'île : l'Alzium (les bébés dragons) et le Marbrufle (les Carrières).
// Bâtir et améliorer coûtent les trois (or + Alzium + Marbrufle) ; un décor se paie en Alzium seulement. Seul sur son île : le stock est à soi (save.az, save.mb).
// Sur une île de crew d'au moins 2 membres : l'Alzium et le Marbrufle gagnés vont TOUT à la caisse de l'île (choix de Frédéric) ; on dépense la caisse d'abord, puis son propre stock (comme l'or).
// Une vieille sauvegarde n'a ni l'un ni l'autre : zéro (son choix : pas de stock offert). Le barème (prix, chronos, Alzium par dragon, Marbrufle par heure) est ici, en un seul endroit : BAR.
const MAT = {
    or: {
      n: 'or',
      get c() {
        return pvC(CHARTE.RES.or.c, '#ffcf5a');
      }
    },
    az: {
      n: 'Alzium',
      get c() {
        return pvC(CHARTE.RES.alzium.c, '#5fd4ff');
      }
    },
    mb: {
      n: 'Marbrufle',
      get c() {
        return pvC(CHARTE.RES.marbrufle.c, '#e4ecf6'); // (V21.5) sur son île d'essai : les couleurs de la charte du pivert
      }
    }
  },
  MATK = ['az', 'mb'];
for (const m of MATK) if (!Number.isFinite(save[m]) || save[m] < 0) save[m] = 0;
// ---- LE BARÈME (proposé, à faire valider par Frédéric ; aucun chiffre n'a été joué)
// or / az / mb / min : le prix et le chrono pour ATTEINDRE le niveau l (l = 1 : bâtir) ; l'or des niveaux 2 à 6 est celui d'avant (UPC)
const BAR = {
  or: [0, 150, 400, 1000, 2500, 5000, 10000],
  az: [0, 20, 60, 150, 350, 700, 1400],
  mb: [0, 50, 150, 400, 900, 1800, 3500],
  min: [0, 1, 10, 45, 180, 480, 1440], // 1 min au début, 1 jour au niveau 6 (« comme CoC »)
  atelier: 0.05, // chaque niveau de l'Atelier des bâtisseurs au-dessus du 1er : chantiers 5 % plus courts
  // l'Alzium d'un bébé dragon selon sa couleur (couleur = rareté) et la chance de chaque couleur
  dragon: { vert: 8, bleu: 20, violet: 50, dore: 150 },
  chance: { vert: 0.6, bleu: 0.28, violet: 0.1, dore: 0.02 },
  // la Carrière : Marbrufle par heure selon son niveau (1 à 5), +25 % par carrier, plafond = 4 h de production
  carr: [0, 60, 90, 130, 180, 240],
  carrier: 0.25,
  carrCap: 4,
  // Accélérer : le prix de 10 minutes de chantier = ces nombres × le niveau visé ; −1 h = 6 fois −10 min, −10 % ; Finir = les tranches de 10 min qui restent, −15 %
  acc: { or: 30, az: 4, mb: 8 },
  // les bâtisseurs : 2 avec une Mairie de niveau 1 (ou sans Mairie), +1 par niveau de Mairie au-dessus
  batisseurs: lvMairie => 1 + Math.max(1, lvMairie || 0)
};
// un prix propre : { or, az, mb } entiers ≥ 0
const matPrix = o => ({
  or: Math.max(0, Math.round((o && o.or) || 0)),
  az: Math.max(0, Math.round((o && o.az) || 0)),
  mb: Math.max(0, Math.round((o && o.mb) || 0))
});
// le prix pour amener le bâtiment k au niveau l (l = 1 : le bâtir) ; un décor : son ancien prix, en Alzium
function matPrixNiv(k, l) {
  const C = CAT[k];
  if (!C) return matPrix();
  if (!C.up) return matPrix({ az: C.c || 0 });
  l = Math.max(1, Math.min(6, l | 0));
  return matPrix({ or: BAR.or[l], az: BAR.az[l], mb: BAR.mb[l] });
}
// le chrono (ms) pour amener k au niveau l ; un décor n'a pas de chrono ; l'Atelier des bâtisseurs raccourcit tout
function matChrono(k, l) {
  const C = CAT[k];
  if (!C || !C.up) return 0;
  l = Math.max(1, Math.min(6, l | 0));
  const a = typeof bLv === 'function' ? bLv('atelier') : 0;
  return Math.round(BAR.min[l] * 60000 * (1 - BAR.atelier * Math.max(0, a - 1)));
}
// combien on peut encore en bâtir sur l'île où l'on est (la boutique de l'Atelier, la vue du ciel) : unique = 0 ou 1 ; la Carrière : une par évolution (CAT.carriere.nb)
function catReste(k) {
  const C = CAT[k];
  if (!C) return 0;
  const n = save.vil.filter(B => B.t === k && !B.o).length;
  if (C.u) return n ? 0 : 1;
  if (C.nb) return Math.max(0, C.nb() - n);
  return Infinity;
}
// ---- les stocks : l'île où l'on est (crew d'au moins 2 : la caisse + son propre stock, comme lobGold pour l'or)
const matCrew = () => crewIci() && crewN() >= 2,
  matStock = m =>
    m === 'or'
      ? Math.max(0, Math.floor(lobGold()))
      : Math.max(0, Math.floor((matCrew() ? +CREW[m] || 0 : 0) + (+save[m] || 0)));
// ce qui manque pour payer p : { or, az, mb } (0 = assez)
function matManque(p) {
  p = matPrix(p);
  const o = {};
  for (const m of ['or', 'az', 'mb']) o[m] = save.dev ? 0 : Math.max(0, p[m] - matStock(m));
  return o;
}
// la phrase du bouton grisé : « Il manque 48 Alzium » (vide : on peut payer)
function matPourquoi(p) {
  const q = matManque(p),
    L = ['or', 'az', 'mb'].filter(m => q[m] > 0).map(m => matSep(q[m]) + ' ' + MAT[m].n);
  return L.length ? 'Il manque ' + L.join(' et ').replace(/ et (?=.* et )/, ', ') : '';
}
const matPeut = p => !matPourquoi(p),
  matSep = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// payer p (bâtir, améliorer, accélérer, un décor) ; rend false sans rien prendre s'il manque quelque chose ; gratuit en mode dev
function matPayer(p, quoi) {
  p = matPrix(p);
  if (save.dev) return true;
  if (!matPeut(p)) return false;
  if (p.or) lobPay(-p.or, quoi);
  for (const m of MATK) {
    const n = p[m];
    if (!n) continue;
    if (matCrew()) {
      const from = Math.min(Math.max(0, +CREW[m] || 0), n),
        reste = n - from;
      if (reste > 0) {
        save[m] = Math.max(0, save[m] - reste);
        crewDonMat(m, reste); // compté comme un don de lui, puis dépensé : les comptes restent justes
      }
      crewSpendMat(m, n, quoi);
    } else save[m] = Math.max(0, save[m] - n);
  }
  persist();
  return true;
}
// rendre p (ranger un décor, annuler) : à la caisse sur une île de crew d'au moins 2, sinon à soi
function matRendre(p, quoi) {
  p = matPrix(p);
  if (save.dev) return;
  if (p.or) lobPay(p.or, quoi);
  for (const m of MATK) {
    if (!p[m]) continue;
    if (matCrew()) crewSpendMat(m, -p[m], quoi);
    else save[m] += p[m];
  }
  persist();
}
// gagner de l'Alzium ou du Marbrufle ({ az, mb }) ; de = d'où partent les pièces qui volent (un bâtiment, un point du monde, ou rien)
function matGagner(o, de) {
  const g = { az: Math.max(0, Math.round((o && o.az) || 0)), mb: Math.max(0, Math.round((o && o.mb) || 0)) };
  if (!g.az && !g.mb) return g;
  for (const m of MATK) {
    if (!g[m]) continue;
    if (matCrew()) crewDonMat(m, g[m]);
    else save[m] += g[m];
  }
  persist();
  if (typeof gainsVol === 'function') gainsVol({ de, az: g.az, mb: g.mb });
  return g;
}
// chez soi, sur son île de crew passée à 2 membres ou plus : son stock part une fois à la caisse (« tout à la caisse »)
function matVerse() {
  if (!matCrew() || CREW.on || VISIT.on) return;
  for (const m of MATK)
    if (save[m] > 0) {
      crewDonMat(m, save[m]);
      save[m] = 0;
    }
}
// ---- l'affichage
// une petite icône : l'or (pièce), l'Alzium (cristal bleu), le Marbrufle (bloc de marbre blanc veiné de bleu)
const matIcone = m => '<i class="mat-ic mat-' + m + '"></i>';
// les trois prix côte à côte ; celui qui manque en rouge (opt.stock : false = sans comparer au stock)
function matPrixHTML(p, opt) {
  p = matPrix(p);
  const q = opt && opt.stock === false ? { or: 0, az: 0, mb: 0 } : matManque(p);
  return (
    '<span class="mat-prix">' +
    ['or', 'az', 'mb']
      .filter(m => p[m] > 0)
      .map(
        m =>
          '<span class="mat-p mat-p-' + m + (q[m] > 0 ? ' manque' : '') + '">' + matIcone(m) + matSep(p[m]) + '</span>'
      )
      .join('') +
    (p.or || p.az || p.mb ? '' : '<span class="mat-p">gratuit</span>') +
    '</span>'
  );
}
// l'encart de l'île : deux lignes en plus (« Alzium 352 », « Marbrufle 1 380 »), avec leurs icônes (posées après le dessin de l'ATH : il n'écrit que du texte)
const matEncart = () => [
  { nom: 'Alzium', valeur: matSep(matStock('az')), couleur: MAT.az.c },
  { nom: 'Marbrufle', valeur: matSep(matStock('mb')), couleur: MAT.mb.c }
];
function matEncartIcones() {
  const E = ath.el && ath.el.encart;
  if (!E) return;
  for (const s of E.querySelectorAll('.s small')) {
    const m = s.textContent === 'Alzium' ? 'az' : s.textContent === 'Marbrufle' ? 'mb' : '';
    if (m && !s.querySelector('.mat-ic')) s.insertAdjacentHTML('afterbegin', matIcone(m));
  }
}
