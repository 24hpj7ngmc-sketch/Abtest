// [survie.js] Ce qu'on porte, ce qu'on fabrique, ce qui s'use : les objets, le sac et ses piles, les recettes des établis, ce que lâchent les bêtes. Pur, sans écran.
// Une pile : { k (l'objet), n (combien), u (ce qu'il reste d'usure, pour un outil ou une tenue) }. Un sac, un coffre : une liste de piles, avec un nombre de cases.
// Tous les chiffres à régler sont dans OBJETS, RECETTES, BUTIN et FILON. Ce que coûte un bâtiment est dans REGLES.BATS (prix).
const SURVIE = (() => {
  const { min, max, floor } = Math;
  const PILE = 20;
  // sorte : brut, fait (transformé), soin (se mange, se boit, se respire), outil, tenue
  const OBJETS = {
    pierre: { nom: 'Pierre', sorte: 'brut', d: 'Partout par terre, et sous la pioche.' },
    fibre: { nom: 'Fibre', sorte: 'brut', d: 'Sur les plantes de Mars, ou dans ta serre.' },
    fer: { nom: 'Minerai de fer', sorte: 'brut', d: 'Dans les filons dorés. La forge en fait des lingots.' },
    charbon: { nom: 'Charbon', sorte: 'brut', d: 'Dans les filons dorés et violets. Il chauffe la forge.' },
    cristal: { nom: 'Cristal', sorte: 'brut', d: 'Dans les filons bleus et violets.' },
    glace: { nom: 'Glace', sorte: 'brut', d: 'Sous le sable, à la pelle. À sucer, ou à fondre au réchaud.', eau: 8 },
    graine: { nom: 'Graine', sorte: 'brut', d: 'À planter dans la serre.' },
    viande: { nom: 'Viande crue', sorte: 'brut', d: 'À cuire au réchaud avant de la manger.' },
    cuir: { nom: 'Cuir', sorte: 'brut', d: 'Les rôdeurs en laissent.' },
    fourrure: { nom: 'Fourrure', sorte: 'brut', d: 'Les coureurs en laissent.' },
    acide: { nom: 'Acide', sorte: 'brut', d: 'Les cracheurs en laissent.' },
    gaz: { nom: 'Gaz', sorte: 'brut', d: 'Les gonfleurs en laissent. L’extracteur en tire de l’oxygène.' },
    membrane: { nom: 'Membrane', sorte: 'brut', d: 'Les volants en laissent.' },
    dent: { nom: 'Dent de requin', sorte: 'brut', d: 'Le requin des sables en laisse.' },
    ecaille: { nom: 'Écaille de dragon', sorte: 'brut', d: 'Le dragon en laisse.' },
    lingot: { nom: 'Lingot', sorte: 'fait', d: 'Du fer fondu à la forge.' },
    plaque: { nom: 'Plaque', sorte: 'fait', d: 'Deux lingots pressés à la forge.' },
    clou: { nom: 'Clou', sorte: 'fait', pile: 40, d: 'Quatre par lingot, à la forge.' },
    legume: { nom: 'Légume', sorte: 'soin', faim: 20, eau: 4, d: 'Il pousse dans la serre.' },
    repas: { nom: 'Repas chaud', sorte: 'soin', faim: 50, vie: 15, d: 'De la viande cuite au réchaud.' },
    gourde: { nom: 'Gourde d’eau', sorte: 'soin', eau: 45, d: 'De la glace fondue au réchaud.' },
    bouteille: { nom: 'Bouteille d’oxygène', sorte: 'soin', air: 70, d: 'Pour aller plus loin.' },
    bandage: { nom: 'Bandage', sorte: 'soin', vie: 30, d: 'Il rend de la vie tout de suite.' },
    antidote: { nom: 'Antidote', sorte: 'soin', vie: 15, sain: true, d: 'Il arrête la brûlure de l’acide.' },
    pelle: { nom: 'Pelle', sorte: 'outil', outil: 'pelle', u: 48, d: 'Elle creuse le sable.' },
    pioche: { nom: 'Pioche', sorte: 'outil', outil: 'pioche', u: 50, d: 'Elle casse les filons.' },
    marteau: { nom: 'Marteau', sorte: 'outil', outil: 'repare', u: 60, d: 'Il répare et renforce tes murs.' },
    pelleF: {
      nom: 'Pelle de fer',
      sorte: 'outil',
      outil: 'pelle',
      u: 140,
      vite: 1.3,
      d: 'Plus rapide, et trois fois plus solide.'
    },
    piocheF: {
      nom: 'Pioche de fer',
      sorte: 'outil',
      outil: 'pioche',
      u: 150,
      vite: 1.3,
      d: 'Plus rapide, et trois fois plus solide.'
    },
    combi: {
      nom: 'Combinaison de cuir',
      sorte: 'tenue',
      place: 'corps',
      u: 260,
      peau: 0.15,
      air: 0.12,
      d: 'Moins de dégâts, moins d’oxygène perdu.'
    },
    combiF: {
      nom: 'Combinaison blindée',
      sorte: 'tenue',
      place: 'corps',
      u: 700,
      peau: 0.35,
      air: 0.2,
      d: 'La plaque encaisse, la fourrure tient chaud.'
    },
    sacoche: { nom: 'Sac à dos', sorte: 'tenue', place: 'dos', cases: 4, d: '4 cases de plus.' },
    grandSac: { nom: 'Grand sac', sorte: 'tenue', place: 'dos', cases: 10, d: '10 cases de plus.' }
  };
  const CASES = 14, // celles du sac, sans rien sur le dos
    COFFRE = 24;
  // Où l'on fabrique : `main`, ou un bâtiment (son type dans REGLES.BATS). k : ce qu'on obtient, n : combien d'un coup, de : ce qu'il faut, t : secondes
  const RECETTES = {
    main: [
      { k: 'pioche', de: { pierre: 4, fibre: 2 } },
      { k: 'pelle', de: { pierre: 3, fibre: 2 } },
      { k: 'marteau', de: { pierre: 3, fibre: 2 } },
      { k: 'bandage', de: { fibre: 5 } }
    ],
    etabli: [
      { k: 'piocheF', de: { lingot: 3, clou: 2, cuir: 1 }, t: 6 },
      { k: 'pelleF', de: { lingot: 2, clou: 2, cuir: 1 }, t: 6 },
      { k: 'sacoche', de: { cuir: 3, fibre: 6 }, t: 8 },
      { k: 'pioche', de: { pierre: 3, fibre: 1 }, t: 3 },
      { k: 'pelle', de: { pierre: 2, fibre: 1 }, t: 3 },
      { k: 'marteau', de: { pierre: 2, fibre: 1 }, t: 3 }
    ],
    rechaud: [
      { k: 'repas', de: { viande: 1 }, t: 8 },
      { k: 'gourde', de: { glace: 2 }, t: 6 }
    ],
    forge: [
      { k: 'lingot', de: { fer: 2, charbon: 1 }, t: 6 },
      { k: 'clou', n: 4, de: { lingot: 1 }, t: 5 },
      { k: 'plaque', de: { lingot: 2, charbon: 1 }, t: 10 }
    ],
    serre: [
      { k: 'legume', n: 3, de: { graine: 1, glace: 1 }, t: 30 },
      { k: 'fibre', n: 6, de: { graine: 1 }, t: 20 }
    ],
    extracteur: [
      { k: 'bouteille', de: { glace: 1, gaz: 1 }, t: 8 },
      { k: 'bouteille', de: { glace: 2, cristal: 1 }, t: 14 }
    ],
    couture: [
      { k: 'combi', de: { cuir: 4, fibre: 6 }, t: 10 },
      { k: 'combiF', de: { plaque: 3, fourrure: 3, cuir: 2 }, t: 16 },
      { k: 'grandSac', de: { cuir: 4, membrane: 2, clou: 4 }, t: 12 }
    ],
    infirmerie: [
      { k: 'bandage', n: 2, de: { fibre: 4 }, t: 4 },
      { k: 'antidote', n: 2, de: { acide: 1, fibre: 2 }, t: 6 }
    ]
  };
  // Ce que lâche une bête : [objet, au moins, au plus, chance]
  const GEANT = [
    ['lingot', 4, 6, 1],
    ['plaque', 1, 3, 1],
    ['cristal', 4, 6, 1]
  ];
  const BUTIN = {
    b: [
      ['cuir', 1, 2, 1],
      ['viande', 1, 1, 0.5]
    ],
    ste: [
      ['viande', 1, 2, 1],
      ['fourrure', 1, 1, 0.7]
    ],
    rng: [['acide', 1, 2, 1]],
    boum: [['gaz', 1, 2, 1]],
    dig: [
      ['fer', 2, 4, 1],
      ['plaque', 1, 1, 0.15]
    ],
    air: [
      ['membrane', 1, 1, 0.8],
      ['viande', 1, 1, 0.3]
    ],
    tank: [
      ['cristal', 3, 5, 1],
      ['charbon', 2, 3, 1]
    ],
    req: [
      ['dent', 1, 3, 1],
      ['viande', 2, 3, 1],
      ['cuir', 1, 2, 1]
    ],
    dra: [
      ['ecaille', 1, 3, 1],
      ['cristal', 3, 5, 1]
    ],
    boss: GEANT,
    boss1: GEANT,
    boss3: GEANT
  };
  // Un coup de pioche dans un filon, selon sa couleur ; le dernier coup donne le double
  const FILON = {
    or: { fer: 2, charbon: 1 },
    cyan: { cristal: 1, pierre: 1 },
    violet: { cristal: 2, charbon: 1 }
  };

  const pile = k => (OBJETS[k].u || OBJETS[k].place ? 1 : OBJETS[k].pile || PILE);
  const combien = (L, k) => L.reduce((s, p) => s + (p.k === k ? p.n : 0), 0);
  // range n objets dans une liste de `cases` cases ; rend ce qui n'a pas tenu
  function range(L, cases, k, n, u) {
    const P = pile(k);
    if (P > 1)
      for (const p of L) {
        if (n <= 0) return 0;
        if (p.k !== k || p.n >= P) continue;
        const q = min(P - p.n, n);
        p.n += q;
        n -= q;
      }
    while (n > 0 && L.length < cases) {
      const p = { k, n: min(P, n) };
      if (OBJETS[k].u) p.u = u === undefined ? OBJETS[k].u : u;
      L.push(p);
      n -= p.n;
    }
    return max(0, n);
  }
  // enlève n objets (il y en a assez) ; rend ce qui manque encore
  function ote(L, k, n) {
    for (let i = L.length - 1; i >= 0 && n > 0; i--) {
      if (L[i].k !== k) continue;
      const q = min(L[i].n, n);
      L[i].n -= q;
      n -= q;
      if (!L[i].n) L.splice(i, 1);
    }
    return n;
  }
  // de liste en liste (le sac, puis les coffres) : ce qu'il manque pour payer `prix`, et payer
  const total = (Ls, k) => Ls.reduce((s, L) => s + combien(L, k), 0);
  const manque = (Ls, prix, x = 1) =>
    Object.keys(prix)
      .map(k => ({ k, n: prix[k] * x - total(Ls, k) }))
      .filter(q => q.n > 0);
  function paye(Ls, prix, x = 1) {
    if (manque(Ls, prix, x).length) return false;
    for (const k in prix) {
      let n = prix[k] * x;
      for (const L of Ls) n = ote(L, k, n);
    }
    return true;
  }
  const dit = (k, n) => n + ' × ' + OBJETS[k].nom;
  const ditPrix = prix =>
    Object.keys(prix)
      .map(k => dit(k, prix[k]))
      .join(' · ');
  const ditManque = M => 'Il manque ' + M.map(q => dit(q.k, q.n)).join(', ');
  // des piles propres, venues d'une sauvegarde
  const propre = (L, cases) =>
    (Array.isArray(L) ? L : [])
      .filter(p => p && OBJETS[p.k] && p.n > 0)
      .slice(0, cases)
      .map(p => {
        const q = { k: p.k, n: min(pile(p.k), floor(p.n)) };
        if (OBJETS[p.k].u) q.u = p.u > 0 ? min(OBJETS[p.k].u, p.u) : OBJETS[p.k].u;
        return q;
      })
      .filter(p => p.n > 0);
  return {
    OBJETS,
    CASES,
    COFFRE,
    RECETTES,
    BUTIN,
    FILON,
    pile,
    combien,
    range,
    ote,
    total,
    manque,
    paye,
    dit,
    ditPrix,
    ditManque,
    propre
  };
})();
