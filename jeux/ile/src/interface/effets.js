// [commun/effets.js] Les EFFETS d'une partie (« build » façon roguelite), les mêmes dans tous les mini-jeux : EFFETS.
// Commande claude/prompt-effets.md (5 déc. 2026, croquis effets-ef1 à ef6 validés par Frédéric) : « ce ne sont plus des bonus comme ça, mais des effets (tir multiple, santé +50 %…)
// que le joueur cumule tout au long de la partie. Ça dynamise le jeu et aucune partie ne sera pareille. » Un ennemi abattu lâche parfois une orbe ; la ramasser = choisir 1 effet parmi 3
// (8 s, sans pause, puis une carte au hasard) ; tout s'empile jusqu'à la fin de la partie, puis repart à zéro. Rien n'est gardé d'une partie à l'autre.
// Ici : le CATALOGUE commun (19 effets), le tirage des 3 cartes (rareté), la FILE des choix (« 1 / 3 »), le CHRONO, les TOTAUX (les simples s'empilent sans limite, chaque prise
// valant 90 % de la précédente ; les spéciaux ont une limite), le BUILD (rangée au-dessus de la vie), le détail pour la page « Partie » du menu de la carte, les stats de l'écran de fin.
// Chaque jeu ajoute ses effets propres (option `propres`), retire ceux qui n'ont pas de sens chez lui (option `exclus`) et BRANCHE chaque effet sur ses règles (rappel `applique`,
// lecture de `total(k)`). L'affichage passe par l'ATH commun (ath.effetChoix, ath.effetChrono, ath.build, ath.toast avec { effet }). Le module ne parle ni au réseau ni au lobby.
// L'original est atelier/commun/effets.js ; les jeux en ont une copie refaite par atelier/outils/communs.sh (ne jamais modifier une copie). Mode d'emploi : atelier/commun/SQUELETTE.md.
const EFFETS = (() => {
  // ---- les raretés : couleur (bandeau des cartes, bord des icônes et des annonces) et poids du tirage (≈ 60 / 28 / 10 / 2 %)
  const RARETES = {
    c: { nom: 'Commun', couleur: '#c9d6db', poids: 60, rang: 0 },
    r: { nom: 'Rare', couleur: '#4fc3ff', poids: 28, rang: 1 },
    e: { nom: 'Épique', couleur: '#c07bff', poids: 10, rang: 2 },
    l: { nom: 'Légendaire', couleur: '#ffcf5a', poids: 2, rang: 3 }
  };
  const DECROIT = 0.9, // une prise d'un effet simple vaut 90 % de la précédente (Dégâts : +15 %, +13,5 %, +12,2 %…)
    CHRONO = 8; // secondes pour choisir ; ensuite, une carte au hasard
  const pc = x => Math.round(x * 100 + 1e-9) + ' %',
    plus = x => '+' + pc(x),
    moins = x => '−' + pc(x);
  // ---- le catalogue commun. k : la clé (réseau, tests) ; v : ce que vaut UNE prise (la 1re pour un effet simple) ; lim : 0 = simple (sans limite, de moins en moins) ;
  // lim > 0 = spécial (chaque prise vaut v, s'arrête à lim : il ne sort plus) ; max : plafond du total d'un simple ; aff(total) : le total en texte court (page Partie).
  const COMMUNS = [
    { k: 'degats', ic: '⚔', nom: 'Dégâts', d: '+15 % de dégâts', r: 'c', v: 0.15, aff: plus },
    { k: 'cadence', ic: '»', nom: 'Cadence', d: '+12 % de cadence', r: 'c', v: 0.12, aff: plus },
    { k: 'oeil', ic: '✦', nom: 'Œil vif', d: '+8 % de coups critiques', r: 'c', v: 0.08, max: 0.6, aff: plus },
    {
      k: 'multi',
      ic: '⇶', // (pas « ⁂ » : sur le téléphone il ressemble au trèfle de Chanceux)
      nom: 'Tir multiple',
      d: '+1 balle en éventail',
      r: 'e',
      v: 1,
      lim: 3,
      aff: t => 1 + t + ' balles par tir'
    },
    {
      k: 'perfo',
      ic: '➶',
      nom: 'Perforant',
      d: 'traverse 1 ennemi de plus',
      r: 'r',
      v: 1,
      lim: 3,
      aff: t => '+' + t + ' ennemi' + (t > 1 ? 's' : '')
    },
    {
      k: 'ricochet',
      ic: '↯',
      nom: 'Ricochet',
      d: 'le tir rebondit sur un ennemi voisin',
      r: 'r',
      v: 1,
      lim: 3,
      aff: t => t + ' rebond' + (t > 1 ? 's' : '')
    },
    {
      k: 'explosif',
      ic: '✹',
      nom: 'Balles explosives',
      d: 'petite explosion à l’impact',
      r: 'e',
      v: 1,
      lim: 2,
      aff: t => (t > 1 ? 'grosse' : 'petite') + ' explosion'
    },
    {
      k: 'grace',
      ic: '☠',
      nom: 'Coup de grâce',
      d: 'un ennemi sous 15 % de vie meurt au coup',
      r: 'e',
      v: 0.15,
      lim: 1,
      aff: () => 'sous 15 % de vie'
    },
    { k: 'sante', ic: '✚', nom: 'Santé', d: '+50 % de vie max', r: 'r', v: 0.5, aff: plus },
    { k: 'peau', ic: '⛨', nom: 'Peau dure', d: '−10 % de dégâts reçus', r: 'c', v: 0.1, max: 0.6, aff: moins },
    {
      k: 'regen',
      ic: '❦',
      nom: 'Régénération',
      d: '+2 vie par seconde',
      r: 'r',
      v: 2,
      aff: t => '+' + Math.round(t * 10) / 10 + ' / s'
    },
    {
      k: 'vampire',
      ic: '♥',
      nom: 'Vampire',
      d: '3 % des dégâts infligés te soignent',
      r: 'r',
      v: 0.03,
      max: 0.25,
      aff: t => Math.round(t * 1000) / 10 + ' %'
    },
    {
      k: 'chance',
      ic: '✧',
      nom: 'Seconde chance',
      d: 'une fois : au lieu de tomber, relevé à mi-vie',
      r: 'l',
      v: 1,
      lim: 1,
      aff: () => 'une fois'
    },
    { k: 'vitesse', ic: '➜', nom: 'Vitesse', d: '+10 % de vitesse', r: 'c', v: 0.1, max: 0.6, aff: plus },
    { k: 'comp', ic: '⟳', nom: 'Compétence', d: '−15 % de recharge', r: 'c', v: 0.15, max: 0.7, aff: moins },
    { k: 'ultime', ic: '★', nom: 'Ultime', d: 'se charge 20 % plus vite', r: 'r', v: 0.2, aff: plus },
    {
      k: 'onde',
      ic: '◎',
      nom: 'Onde de choc',
      d: 'tous les 40 ennemis tués, une onde balaie autour de toi',
      r: 'e',
      v: 1,
      lim: 2,
      aff: t => 'tous les ' + Math.round(40 / t) + ' tués'
    },
    { k: 'pieces', ic: '◉', nom: 'Pièces', d: '+20 % de pièces', r: 'c', v: 0.2, aff: plus },
    { k: 'chanceux', ic: '♣', nom: 'Chanceux', d: 'plus d’effets au sol', r: 'r', v: 0.3, lim: 2, aff: plus }
  ];
  // le total des prises n d'un effet e : simple = v (1 + 0,9 + 0,81 + …), plafonné à max ; spécial = v × n (n ≤ lim)
  function totalDe(e, n) {
    if (!e || !(n > 0)) return 0;
    if (e.lim) return e.v * Math.min(n, e.lim);
    const t = (e.v * (1 - Math.pow(DECROIT, n))) / (1 - DECROIT);
    return e.max ? Math.min(e.max, t) : t;
  }
  // ce que vaut la prochaine prise (texte des cartes : « +13,5 % » pour la 2e Dégâts), en fraction
  const prochaine = (e, n) => totalDe(e, n + 1) - totalDe(e, n);
  // ---- une partie : EFFETS.creer(o) rend une instance. Options :
  //   ath : l'ATH du jeu (cartes, build, annonces) ; propres : [effets propres au jeu, même forme que COMMUNS] ; exclus : [clés des effets communs qui ne sortent pas dans ce jeu] ;
  //   applique(k, n, E) : appelée après chaque prise (le jeu met à jour ses règles : il peut aussi lire E.total(k) à tout moment) ;
  //   son(sorte) : 'choix' (les cartes s'ouvrent), 'pris' (un effet pris) — le jeu joue ses sons (rien si le son est coupé) ; actif() : faux = le choix attend en file et le chrono aussi (menu de la carte, fin) ;
  //   hasard() : un nombre au hasard de 0 à 1 (Math.random par défaut : chaque joueur tire ses cartes chez lui) ;
  //   retenir(k) : faux = l'effet k ne sort pas maintenant (ex. Charpentier quand le cœur est plein) ; absent = tout peut sortir.
  function creer(o) {
    o = o || {};
    const ex = new Set(o.exclus || []),
      L = COMMUNS.filter(e => !ex.has(e.k)).concat((o.propres || []).filter(e => e && e.k && e.nom)),
      DE = {},
      rnd = typeof o.hasard === 'function' ? o.hasard : Math.random,
      A = () => o.ath || null;
    for (const e of L) DE[e.k] = e;
    let pris = {},
      ordre = [], // dans l'ordre de la première prise (le build garde l'ordre à égalité)
      n = 0,
      file = [], // les choix en attente : { texte }
      cur = null, // le choix ouvert : { texte, cartes, reste }
      serie = { i: 0, tot: 0 }, // « 1 / 3 » : la série en cours (remise à zéro quand la file est vide)
      neuf = '',
      neufT = 0;
    const nb = k => pris[k] || 0,
      dispo = e => !(e.lim && nb(e.k) >= e.lim) && !(o.retenir && o.retenir(e.k) === false);
    // ---- le tirage : une rareté au poids (parmi celles qui ont encore un effet possible), puis un effet de cette rareté ; 3 cartes toutes différentes
    function tirer(nbCartes) {
      const out = [],
        reste = L.filter(dispo);
      while (out.length < (nbCartes || 3) && reste.length) {
        const rs = Object.keys(RARETES).filter(r => reste.some(e => e.r === r));
        let tot = 0;
        for (const r of rs) tot += RARETES[r].poids;
        let v = rnd() * tot,
          r = rs[0];
        for (const q of rs) {
          v -= RARETES[q].poids;
          if (v <= 0) {
            r = q;
            break;
          }
        }
        const de = reste.filter(e => e.r === r),
          e = de[Math.floor(rnd() * de.length) % de.length];
        out.push(e.k);
        reste.splice(reste.indexOf(e), 1);
      }
      return out;
    }
    // ---- l'affichage
    const carte = k => {
      const e = DE[k],
        R = RARETES[e.r],
        m = nb(k);
      return {
        k,
        ic: e.ic,
        nom: e.nom,
        d: m && !e.lim ? e.d.replace(/^[+−-]?\d+(,\d+)? ?%/, x => formePrise(e, m) || x) : e.d,
        rar: R.nom,
        couleur: R.couleur,
        pied: m ? '×' + m + ' → ×' + (m + 1) : 'nouveau',
        neuf: !m
      };
    };
    // « +13,5 % » au lieu de « +15 % » pour une 2e prise d'un effet simple en pourcentage
    const formePrise = (e, m) => {
      if (!/%/.test(e.d)) return '';
      const p = prochaine(e, m) * 100,
        s = (Math.round(p * 10) / 10).toString().replace('.', ',');
      return (/^−/.test(e.d) ? '−' : '+') + s + ' %';
    };
    function montrer() {
      const a = A();
      if (!a || !a.effetChoix) return;
      if (!cur) {
        a.effetChoix(null);
        return;
      }
      a.effetChoix({
        titre: cur.texte || 'Choisis un effet',
        sous: cur.texte ? '' : 'il dure toute la partie',
        file: serie.tot > 1 ? serie.i + ' / ' + serie.tot : '',
        reste: cur.reste,
        total: CHRONO,
        cartes: cur.cartes.map(carte),
        choisir: i => E.choisir(i)
      });
    }
    function suivant() {
      cur = null;
      while (!cur && file.length) {
        const f = file.shift(),
          c = tirer(3);
        serie.i++;
        if (c.length) cur = { texte: f.texte || '', cartes: c, reste: CHRONO };
      }
      if (!cur) serie = { i: 0, tot: 0 };
      else if (o.son) o.son('choix');
      montrer();
    }
    function majBuild() {
      const a = A();
      if (a && a.build) a.build(E.build(), neufT > 0 ? neuf : '');
    }
    const E = {
      RARETES,
      CHRONO,
      liste: L,
      de: k => DE[k] || null,
      nb,
      // le total cumulé de l'effet k (0 s'il n'est pas pris) : voir COMMUNS pour l'unité de chaque effet
      total: k => totalDe(DE[k], nb(k)),
      get pris() {
        return n;
      },
      // un choix (ou n) de plus dans la file ; texte : l'en-tête (« Léa a ramassé un effet · choisis le tien »), vide = « Choisis un effet »
      // pendant que le jeu n'est pas actif (menu de la carte ouvert…), le choix attend dans la file : il s'ouvre dès que le jeu reprend (E.tick)
      proposer(nbChoix, texte) {
        const m = Math.max(1, Math.min(99, Math.round(+nbChoix || 1)));
        for (let i = 0; i < m; i++) file.push({ texte: texte || '' });
        serie.tot += m;
        if (!cur && (!o.actif || o.actif())) suivant();
        else if (cur) montrer();
        return true;
      },
      // prendre la carte i du choix ouvert (le toucher, ou le hasard au bout du chrono)
      choisir(i) {
        if (!cur) return null;
        const k = cur.cartes[Math.max(0, Math.min(cur.cartes.length - 1, i | 0))];
        E.prendre(k);
        suivant();
        return k;
      },
      // prendre un effet (sans choix : le dev, le réseau) ; rend le nouveau nombre de prises, ou 0 si l'effet n'existe pas / est à sa limite
      prendre(k, sansAnnonce) {
        const e = DE[k];
        if (!e || (e.lim && nb(k) >= e.lim)) return 0;
        if (!pris[k]) ordre.push(k);
        pris[k] = nb(k) + 1;
        n++;
        neuf = k;
        neufT = 1.6;
        const a = A();
        if (!sansAnnonce && a && a.toast)
          a.toast(e.nom + (pris[k] > 1 ? ' ×' + pris[k] : '') + ' · ' + (e.aff ? e.aff(E.total(k)) : e.d), {
            effet: { ic: e.ic, couleur: RARETES[e.r].couleur },
            cle: 'effet'
          });
        if (!sansAnnonce && o.son) o.son('pris');
        if (o.applique) o.applique(k, pris[k], E);
        majBuild();
        return pris[k];
      },
      // le dev : n effets au hasard, pris tout de suite (« Donner 10 effets au hasard »)
      hasard(m) {
        let k = 0;
        for (let i = 0; i < (m || 10); i++) {
          const c = tirer(1);
          if (!c.length) break;
          if (E.prendre(c[0], true)) k++;
        }
        const a = A();
        if (a && a.toast) a.toast(k + ' effets au hasard', { cle: 'effet' });
        return k;
      },
      // à chaque image : le chrono du choix ouvert (au bout de 8 s, une carte au hasard), la lueur du dernier effet pris dans le build
      tick(dt) {
        dt = Math.max(0, Math.min(0.5, +dt || 0));
        if (neufT > 0) {
          neufT -= dt;
          if (neufT <= 0) majBuild();
        }
        if (o.actif && !o.actif()) return; // menu ou fin : le chrono attend, un choix en file aussi
        if (!cur && file.length) suivant();
        if (!cur) return;
        cur.reste -= dt;
        const a = A();
        if (cur.reste <= 0) E.choisir(Math.floor(rnd() * cur.cartes.length));
        else if (a && a.effetChrono) a.effetChrono(cur.reste, CHRONO);
      },
      ouvert: () => !!cur,
      enAttente: () => file.length + (cur ? 1 : 0),
      // le build : les effets pris, les plus importants d'abord (rareté, puis nombre de prises, puis l'ordre de prise) : [{ k, ic, nom, n, couleur, r }]
      build() {
        return ordre
          .map((k, i) => ({ k, i, e: DE[k] }))
          .sort((a, b) => RARETES[b.e.r].rang - RARETES[a.e.r].rang || nb(b.k) - nb(a.k) || a.i - b.i)
          .map(x => ({ k: x.k, ic: x.e.ic, nom: x.e.nom, n: nb(x.k), couleur: RARETES[x.e.r].couleur, r: x.e.r }));
      },
      // le détail pour la page « Partie » du menu de la carte (CARTEMENU, ligne { effets: E.page(droite) }) : { titre, droite, liste: [{ ic, couleur, nom, d, tot }] }
      page(droite) {
        return {
          titre: 'Tes effets · ' + n + ' pris',
          droite: droite || '',
          liste: E.build().map(b => {
            const e = DE[b.k];
            return {
              ic: e.ic,
              couleur: RARETES[e.r].couleur,
              nom: e.nom + (b.n > 1 ? ' ×' + b.n : ''),
              d: e.d + (b.n > 1 && !e.lim ? ', de moins en moins' : ''),
              tot: e.aff ? e.aff(E.total(b.k)) : ''
            };
          })
        };
      },
      // pour l'écran de fin commun (FIN.ouvrir, stats.effets) : { pris, build: [{ ic, nom, n, couleur }] }
      stats: () => ({ pris: n, build: E.build().map(b => ({ ic: b.ic, nom: b.nom, n: b.n, couleur: b.couleur })) }),
      // ce qui est pris, en petit (le réseau : { clé: nombre }) ; charger(o) le remet (un effet inconnu est ignoré)
      etat: () => Object.assign({}, pris),
      charger(q) {
        pris = {};
        ordre = [];
        n = 0;
        for (const k of Object.keys(q || {}))
          if (DE[k]) {
            const m = Math.max(0, Math.min(DE[k].lim || 99, Math.round(+q[k]) || 0));
            if (m) {
              pris[k] = m;
              ordre.push(k);
              n += m;
            }
          }
        majBuild();
      },
      // une nouvelle partie : plus rien (ni effets, ni choix en attente)
      raz() {
        pris = {};
        ordre = [];
        n = 0;
        file = [];
        cur = null;
        serie = { i: 0, tot: 0 };
        neuf = '';
        neufT = 0;
        montrer();
        majBuild();
      }
    };
    return E;
  }
  return { RARETES, COMMUNS, DECROIT, CHRONO, creer, totalDe };
})();
if (typeof module !== 'undefined') module.exports = EFFETS;
