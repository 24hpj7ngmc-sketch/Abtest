// [lobby/sanctuaire.js] Le Sanctuaire : le coffre du jour (absence, V17.3, chantier S). Contrat : docs/ABSENCE-CONTRAT.md, section 3.
// ---- UN COFFRE PAR JOUR, UNE SÉRIE DE SEPT JOURS. save.coffre = { j: le jour de la série qu'on va ouvrir (0 à 6), d: 'AAAA-MM-JJ' du dernier coffre ouvert, p: 1 une fois le Sanctuaire posé dans une île d'avant }.
// Le jour change à minuit, heure du téléphone (la date locale). Si l'on rate un jour, la série ATTEND : on reprend où l'on en était, sans punition. Après le jour 7, elle recommence au jour 1.
// Chacun son coffre : la série est dans la sauvegarde de chacun, même sur l'île d'un crew (le Sanctuaire y est commun, le coffre non).
// ---- LE BARÈME. Un coffre ≈ une petite partie (gains.js : une unité = 10 or et 20 éclats ; un jour 1 de Dernier Toit = 15 or et 30 éclats ; 5 vagues de L'Île en Normal ≈ 8 unités = 80 or et 160 éclats ;
// une victoire en 20 vagues = 710 or et 1 050 éclats). Sur la semaine : 1 030 or et 550 éclats, soit une bonne partie et demie ; le jour 7 est le gros coffre.
// Le tout × (1 + 25 % par niveau du Sanctuaire au-dessus du niveau 1), arrondi à 5 (comme payOut).
const SANCTB = [{ or: 50 }, { or: 80 }, { ecl: 100 }, { or: 150 }, { ecl: 150 }, { or: 250 }, { or: 500, ecl: 300 }],
  sanctK = () => 1 + 0.25 * bonus('sanct');
// la date d'aujourd'hui, locale (le téléphone) : « AAAA-MM-JJ »
function sanctDate() {
  const d = new Date(),
    z = n => (n < 10 ? '0' : '') + n;
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}
// la série, lue prudemment (une valeur absente ou abîmée repart de zéro, sans rien casser)
function coffreLire() {
  let c = save.coffre;
  if (!c || typeof c !== 'object' || Array.isArray(c)) c = save.coffre = {};
  const j = Math.floor(+c.j);
  c.j = Number.isFinite(j) ? ((j % 7) + 7) % 7 : 0;
  if (typeof c.d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.d)) c.d = '';
  return c;
}
// ce que rapporte le jour j (0 à 6) : { or, ecl } (0 si rien)
function sanctGain(j) {
  const b = SANCTB[j] || SANCTB[0],
    k = sanctK(),
    r = v => (v ? Math.round((v * k) / 5) * 5 : 0);
  return { or: r(b.or), ecl: r(b.ecl) };
}
// l'état du coffre : pret (jamais ouvert aujourd'hui, et un Sanctuaire à soi), jour (1 à 7 : celui qu'on ouvre), gain { or, ecl } de ce jour, B (le Sanctuaire de l'île où l'on est),
// date (aujourd'hui), prises (jours cochés sur la page : le coffre d'aujourd'hui compte une fois ouvert), niv (niveau du Sanctuaire, pour le coffre), gains (les sept)
function sanctEtat() {
  const c = coffreLire(),
    date = sanctDate(),
    pret = c.d !== date && hasB('sanct'),
    prises = c.d === date && c.j === 0 ? 7 : c.j;
  return {
    pret,
    jour: c.j + 1,
    gain: sanctGain(c.j),
    B: pastAffiche('sanct'),
    date,
    prises,
    niv: bLv('sanct') || 1,
    gains: SANCTB.map((_, j) => sanctGain(j))
  };
}
// « série : 4 jours » : le jour qu'on ouvre (avant l'ouverture), les jours pris (après)
const sanctSerie = E => {
  const n = E.pret ? E.jour : E.prises;
  return 'série : ' + n + ' jour' + (n > 1 ? 's' : '');
};
const sanctTexte = g =>
  [g.or ? String(g.or).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' or' : '', g.ecl ? g.ecl + ' éclats' : '']
    .filter(Boolean)
    .join(' + ');
// ouvre la page de la série (le panneau du Sanctuaire) : la bulle, Action devant le Sanctuaire, une ligne de « Pendant ton absence » ; rend vrai si elle s'est ouverte
function sanctOuvrir() {
  const E = sanctEtat();
  if (!hasB('sanct') || typeof batOuvrir !== 'function') return false;
  lGuard = performance.now() + 450; // le « clic » qui suit le toucher ne traverse pas vers la page qui vient de s'ouvrir
  batOuvrir('sanct', 'serie', E.B ? { B: E.B } : {});
  return true;
}
// ouvrir le coffre (le bouton doré de la page) : crédite, fait voler les gains, annonce ; 20 % de l'or vont à la caisse d'une île de crew d'au moins 2 membres (comme les gains des parties :
// crewDonAuto). Rend { or, ecl, caisse, jour } ou null si le coffre n'est pas prêt
function sanctPrendre() {
  const E = sanctEtat();
  if (!E.pret) return null;
  const c = coffreLire(),
    g = E.gain,
    caisse = g.or && crewIci() && crewN() >= 2 ? crewDonAuto(g.or) : 0;
  save.gold += g.or - caisse;
  if (g.ecl) save.sh[tHero] += g.ecl;
  c.j = (c.j + 1) % 7;
  c.d = E.date;
  toast(
    'Coffre du jour · +' +
      [g.or ? g.or + ' or' : '', g.ecl ? g.ecl + ' éclats pour ' + EL[tHero].hero : ''].filter(Boolean).join(' · +') +
      (caisse ? ' (dont ' + caisse + ' dans la caisse)' : ''),
    { marque: 'rec' }
  );
  toastT = 3.5;
  SND.play('coin');
  persist();
  lobSync();
  if (typeof gainsVol === 'function') gainsVol({ de: E.B, or: g.or - caisse, ecl: g.ecl });
  if (typeof batSync === 'function') batSync(); // la page se redessine : jour pris, « Revient demain »
  return { or: g.or, ecl: g.ecl, caisse, jour: E.jour };
}
// la lueur dorée du coffre prêt (appelée à chaque image par la boucle du lobby, pour le Sanctuaire affiché)
function sanctTick(u, t) {
  const gl = u.sanct.glow,
    on = sanctEtat().pret;
  if (gl.visible !== on) gl.visible = on;
  if (!on) return;
  const k = Math.sin(t * 2.4);
  gl.scale.setScalar((3.3 + 0.35 * k) * (u.sanct.k || 1));
  gl.material.opacity = 0.85 + 0.15 * k;
}
// le Sanctuaire dans une île d'avant : posé tout seul, une seule fois, sur une parcelle libre (le coffre p de la série le retient) ; une île neuve l'a déjà par vilDemo.
// Pas en visite (on ne bâtit pas chez un autre) ; s'il n'y a pas de place, une annonce dit de le poser au marteau
function sanctInstall() {
  const c = coffreLire();
  if (c.p || VISIT.on) return;
  c.p = 1;
  if (!hasB('sanct') && CAT.sanct && !window.__nodemo) {
    const ps = [TPLOT.sanct].concat(
        PLOTS.map((_, i) => i).filter(i => i >= 6 && i !== TPLOT.sanct && i !== TPLOT.elem)
      ),
      i = ps.find(i => !vilWhy('sanct', PLOTS[i].x, PLOTS[i].z)),
      ok = i !== undefined;
    if (ok) {
      lQuiet = true;
      vilPlace('sanct', PLOTS[i].x, PLOTS[i].z, -PLOTS[i].a);
      lQuiet = false;
      vilGround();
      lobSync();
    }
    setTimeout(() => {
      toast(
        ok
          ? 'Nouveau bâtiment : le Sanctuaire, un coffre chaque jour'
          : 'Nouveau bâtiment : le Sanctuaire, à bâtir à l’Atelier des bâtisseurs',
        { marque: 'new' }
      );
      toastT = 6;
    }, 1100);
  }
  persist();
}
// ---- la page de la série (portail-cj2) dans le panneau commun des bâtiments (lobby/batpanneau.js : BATD.sanct)
const SCOF =
  '<svg class="sc-svg" viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="24" cy="35" rx="19" ry="3" fill="rgba(0,0,0,.35)"/><rect x="6" y="19" width="36" height="15" rx="2" fill="#a8602c" stroke="#6b3b1b" stroke-width="1.6"/><path d="M6 19Q6 6 24 6Q42 6 42 19Z" fill="#c07434" stroke="#6b3b1b" stroke-width="1.6" stroke-linejoin="round"/><rect x="11.5" y="6.5" width="5" height="27.5" fill="#e3a92f" stroke="#a8741a" stroke-width="1"/><rect x="31.5" y="6.5" width="5" height="27.5" fill="#e3a92f" stroke="#a8741a" stroke-width="1"/><rect x="6" y="18" width="36" height="3.2" fill="#e3a92f" stroke="#a8741a" stroke-width=".8"/><rect x="20.5" y="17.5" width="7" height="9" rx="1.2" fill="#ffd25a" stroke="#a8741a" stroke-width="1"/><circle cx="24" cy="21.5" r="1.4" fill="#6b3b1b"/></svg>';
function sanctCorps(d) {
  const E = sanctEtat();
  d.className += ' bp-page';
  d.innerHTML =
    `<p class="pm-info sc-ph">Reviens chaque jour : le coffre grossit. Le jour 7, gros coffre, puis la série recommence.</p>` +
    `<div class="sc-cases">${E.gains
      .map((g, j) => {
        const pris = j < E.prises,
          cour = E.pret && j === E.jour - 1;
        return (
          `<div class="sc-c${pris ? ' pris' : ''}${cour ? ' cour' : ''}${j === 6 ? ' gros' : ''}" data-jour="${j + 1}">` +
          `<b>Jour ${j + 1}</b>${SCOF}${pris ? '<i class="sc-ok">✓</i>' : ''}<span>${PORTAILMENU.esc(sanctTexte(g))}</span></div>`
        );
      })
      .join('')}</div>`;
}
function sanctDesc() {
  const E = sanctEtat(),
    B = BATO.B,
    peut = E.pret && !!B;
  return {
    sous: 'Un coffre chaque jour : plus le Sanctuaire monte, plus il est gros.',
    lignes: [
      {
        id: 'serie',
        nom: 'Coffre du jour',
        pastille: pastLigne('sanct', 'coffre'), // ✓ doré quand il est prêt
        titre: E.pret ? sanctTexte(E.gain) : 'Pris aujourd’hui',
        sous: E.pret ? 'jour ' + E.jour + ' sur 7 · prêt' : sanctSerie(E) + ' · revient demain'
      }
    ],
    pages: {
      serie: {
        titre: 'Coffre du jour',
        largeur: 780,
        haut: s => {
          const e = sanctEtat();
          s.innerHTML = `<span class="sc-serie">${PORTAILMENU.esc(sanctSerie(e))}</span>`;
        },
        corps: sanctCorps,
        action: () =>
          peut
            ? { texte: 'OUVRIR · ' + sanctTexte(E.gain).toUpperCase(), id: 'sanctGo', fait: () => sanctPrendre() }
            : {
                texte: E.pret ? 'OUVRIR' : 'REVIENT DEMAIN',
                id: 'sanctGo',
                desactive: true,
                raison: E.pret ? 'Pas de Sanctuaire sur ton île' : ''
              }
      }
    }
  };
}
