// [regles.js] Les règles de Premier jour sur Mars, sans écran : survie (oxygène, eau, faim), sac, établis, bâtiments, bêtes, nuit. Les objets et les recettes sont dans survie.js. Tout est pur : le test les joue dans node.
// REGLES.creer({ map, heros, armes, mode }) rend l'état S ; REGLES.pas(S, dt, cmd) avance ; REGLES.demain(S) passe au jour d'après ; garde / reprend : la sauvegarde d'une aube ; S.evt reçoit ce que l'écran doit montrer (vidé par l'écran).
// Tous les chiffres à régler sont dans B (équilibre), ARMES, BATS, BETES, RODEURS et KITS.
const REGLES = (() => {
  const { sin, cos, hypot, min, max, floor, atan2, PI } = Math,
    V = SURVIE;
  const B = {
    jour: 600, // secondes de jour avant la nuit
    air: 100 / 165, // oxygène perdu par seconde dehors (plein : 2 min 45)
    airSprint: 1.35,
    airRend: 26, // rendu par seconde près de l'abri ou d'une machine à oxygène
    airAbri: 5.5,
    airMachine: 11,
    eau: 100 / 460,
    faim: 100 / 560,
    asphyxie: 7, // vie perdue par seconde sans oxygène
    manque: 1.4, // vie perdue par seconde sans eau, ou sans nourriture
    soin: 2.2, // vie rendue par seconde, 6 s après le dernier coup, si rien ne manque
    vie: 100,
    retour: 5,
    pelle: 0.42, // un coup de pioche toutes les … secondes
    trou: 4, // coups de pelle pour trouver la glace
    glace: 2, // les morceaux trouvés
    coups: 5, // coups pour vider un filon
    repousse: 130,
    zone: 30, // on bâtit à moins de … m du milieu de la base
    nuit: 165, // une nuit dure … secondes ; puis l'aube, quoi qu'il reste de bêtes
    rodeursNuit: 10, // des rôdeurs passent toutes les … secondes environ, la nuit (un peu plus vite chaque jour)
    rodeursJour: 50, // … et le jour
    aveugle: 15, // une bête te voit à moins de … m, le jour
    jourSuite: 480, // les jours d'après sont plus courts
    rover: {
      prix: { lingot: 3, clou: 4, cristal: 2 },
      v: 16,
      recul: 6,
      braque: 1.75,
      r: 1.65,
      oeil: 2,
      air: 0.42,
      choc: 8
    }, // vitesses en m/s ; choc : dégâts par m/s
    glane: 1.5, // on ramasse ce qui traîne en passant à moins de … m
    repousseGlane: 150,
    coffres: 18, // les coffres à moins de … m comptent avec le sac pour fabriquer et bâtir
    butin: 240, // ce qui tombe par terre reste … secondes (sauf ton sac, à la mort)
    poison: 1.6, // l'acide brûle : vie perdue par seconde
    poisonT: 7,
    largage: 35, // le ravitaillement tombe à … s du début du jour
    laboX: 200 // le labo est loin de la map : tout ce qui a x > 120 est dedans
  };
  // Les six armes communes. d : dégâts d'une balle, c : cadence (s), p : portée, e : écart (radians), n : plombs, z : zoom en visant
  const ARMES = {
    pistolet: {
      nom: 'Pistolet',
      d: 18,
      c: 0.27,
      p: 55,
      e: 0.008,
      n: 1,
      z: 1.35
    },
    fusil: { nom: 'Fusil', d: 40, c: 0.6, p: 80, e: 0.004, n: 1, z: 1.7 },
    assaut: { nom: 'Assaut', d: 11, c: 0.105, p: 60, e: 0.02, n: 1, z: 1.45 },
    sniper: {
      nom: 'Sniper',
      d: 130,
      c: 1.25,
      p: 120,
      e: 0,
      n: 1,
      z: 4,
      lunette: true
    },
    pompe: { nom: 'Pompe', d: 11, c: 0.85, p: 26, e: 0.075, n: 8, z: 1.25 },
    lance: {
      nom: 'Lance-flammes',
      d: 9,
      c: 0.08,
      p: 13,
      e: 0.06,
      n: 1,
      z: 1.2,
      flamme: true
    }
  };
  // Les héros gardent leur élément ; leur Compétence et leur Ultime sont des ondes autour d'eux (r : rayon, d : dégâts, fige : secondes, soin, air)
  const KITS = {
    feu: { comp: { r: 9, d: 60, cd: 12 }, ult: { r: 20, d: 320 } },
    eau: {
      comp: { r: 9, d: 25, cd: 13, soin: 40, air: 40 },
      ult: { r: 20, d: 200, soin: 100, air: 100 }
    },
    bois: {
      comp: { r: 10, d: 30, cd: 12, fige: 2.2 },
      ult: { r: 20, d: 220, fige: 4, soin: 50 }
    },
    terre: {
      comp: { r: 8, d: 45, cd: 13, fige: 1.4, garde: 4 },
      ult: { r: 18, d: 260, garde: 8 }
    },
    elec: {
      comp: { r: 12, d: 48, cd: 11, fige: 0.8 },
      ult: { r: 26, d: 280, fige: 1.5 }
    },
    vent: {
      comp: { r: 11, d: 30, cd: 10, pousse: 8 },
      ult: { r: 24, d: 240, pousse: 14 }
    }
  };
  const BAT = {
    eau: 'feu',
    feu: 'bois',
    bois: 'vent',
    vent: 'terre',
    terre: 'elec',
    elec: 'eau'
  };
  const contre = (a, d) => (BAT[a] === d ? 1.5 : BAT[d] === a ? 0.75 : 1);
  // Ce qu'on bâtit : prix en objets, `poste` : on y fabrique (SURVIE.RECETTES), vie, rayon (murs et porte : une boîte de 3 m)
  const BATS = {
    oxygene: {
      nom: 'Oxygène',
      prix: { fer: 5, cristal: 2 },
      vie: 220,
      r: 1.6,
      d: 'Tu respires tout autour.'
    },
    mur: {
      nom: 'Mur',
      prix: { pierre: 4 },
      vie: 170,
      mur: true,
      d: 'Il arrête les bêtes tant qu’il tient.'
    },
    porte: {
      nom: 'Porte',
      prix: { pierre: 3, fer: 2 },
      vie: 200,
      mur: true,
      d: 'Tu passes, les bêtes non.'
    },
    coffre: {
      nom: 'Coffre',
      prix: { pierre: 4, fer: 2 },
      vie: 160,
      r: 0.8,
      d: 'Il garde tes affaires, même si tu tombes.'
    },
    etabli: {
      nom: 'Établi',
      prix: { pierre: 6, fer: 2 },
      vie: 180,
      r: 1.2,
      poste: true,
      d: 'Des outils solides et un sac à dos.'
    },
    rechaud: {
      nom: 'Réchaud',
      prix: { pierre: 6, fer: 1 },
      vie: 140,
      r: 0.8,
      poste: true,
      d: 'Il cuit la viande et fond la glace.'
    },
    forge: {
      nom: 'Forge',
      prix: { pierre: 10, charbon: 3 },
      vie: 240,
      r: 1.4,
      poste: true,
      d: 'Lingots, plaques et clous.'
    },
    extracteur: {
      nom: 'Extracteur',
      prix: { lingot: 2, cristal: 3 },
      vie: 180,
      r: 1.1,
      poste: true,
      d: 'Il remplit des bouteilles d’oxygène.'
    },
    couture: {
      nom: 'Couture',
      prix: { lingot: 2, clou: 4, fibre: 6 },
      vie: 150,
      r: 1.2,
      poste: true,
      d: 'Combinaisons et grand sac.'
    },
    infirmerie: {
      nom: 'Infirmerie',
      prix: { lingot: 2, clou: 4, fibre: 4 },
      vie: 150,
      r: 1.2,
      poste: true,
      d: 'Bandages et antidotes.'
    },
    serre: {
      nom: 'Serre',
      prix: { fer: 4, fibre: 6, cristal: 2 },
      vie: 200,
      r: 3,
      poste: true,
      d: 'Légumes et fibres y poussent, et on y respire.'
    },
    tourelle: {
      nom: 'Tourelle',
      prix: { lingot: 4, clou: 4, cristal: 2 },
      vie: 240,
      r: 1.8,
      d: 'Elle tire toute seule sur les bêtes.'
    },
    mortier: {
      nom: 'Mortier',
      prix: { plaque: 3, lingot: 3, cristal: 4 },
      vie: 260,
      r: 1.9,
      plan: true,
      d: 'Ses obus explosent au milieu des bêtes, de loin.'
    }
  };
  // Les bêtes. s : vitesse, a : portée de l'attaque, cd : repos, r : rayon, h : hauteur du corps
  const BETES = {
    b: { vie: 42, d: 7, s: 5.2, a: 1.5, cd: 1.1, r: 0.6, h: 1.5 },
    air: {
      vie: 34,
      d: 8,
      s: 6.4,
      a: 1.7,
      cd: 1.7,
      r: 0.7,
      h: 1.2,
      vole: true
    },
    dig: {
      vie: 70,
      d: 11,
      s: 4.6,
      a: 1.7,
      cd: 1.3,
      r: 0.8,
      h: 1.7,
      creuse: true
    },
    // le cracheur s'arrête à distance et envoie de l'acide, qu'on esquive ; le gonfleur vient tout près et éclate
    rng: { vie: 60, d: 13, s: 3.8, a: 12, cd: 2.6, r: 0.8, h: 1.5, elan: 0.6, crache: true },
    boum: { vie: 75, d: 36, s: 3.4, a: 1.6, cd: 9, r: 0.8, h: 1.9, elan: 0.95, eclate: 4.2 },
    tank: { vie: 260, d: 24, s: 2.9, a: 2.2, cd: 1.7, r: 1.2, h: 2.5 },
    // le requin nage sous le sable, l'aileron dehors, et sort pour mordre ; le dragon tourne autour de sa proie et crache du feu (28/12)
    req: { vie: 150, d: 20, s: 5.8, a: 1.9, cd: 1.5, r: 0.9, h: 2.45, creuse: true, nage: 0.5 },
    dra: { vie: 220, d: 16, s: 6.5, a: 17, cd: 3.2, r: 1.1, h: 1.6, elan: 0.8, vole: true, orbite: 8.5, crache: 'feu' },
    ste: { vie: 130, d: 15, s: 5.6, a: 1.7, cd: 1.2, r: 0.9, h: 2 }, // à partir du jour 2
    boss: {
      nom: 'Géant',
      vie: 1500,
      d: 38,
      s: 3,
      a: 3.8,
      cd: 2,
      r: 2.2,
      h: 5,
      boss: true
    },
    boss1: {
      nom: 'Colosse',
      vie: 1500,
      d: 34,
      s: 3.7,
      a: 3.6,
      cd: 1.6,
      r: 2,
      h: 4.8,
      boss: true
    },
    boss3: {
      nom: 'Roc',
      vie: 2000,
      d: 50,
      s: 2.5,
      a: 4,
      cd: 2.3,
      r: 2.4,
      h: 5.6,
      boss: true
    }
  };
  // Pas de vagues (28/12) : des rôdeurs passent de temps en temps, le jour comme la nuit. Un groupe : [bêtes, à partir du jour…]
  const RODEURS = [
    [['b'], 1],
    [['b', 'b'], 1],
    [['air'], 1],
    [['rng'], 1],
    [['dig'], 1],
    [['b', 'rng'], 1],
    [['boum'], 1],
    [['tank'], 1],
    [['req'], 1],
    [['dra'], 1],
    [['ste', 'ste'], 2],
    [['ste', 'ste', 'air'], 2],
    [['boum', 'boum'], 2],
    [['tank', 'rng'], 2],
    [['ste', 'ste', 'ste'], 3]
  ];
  // le géant de la nuit : un autre chaque nuit
  const BOSS = ['boss', 'boss1', 'boss3'];
  // Les places des murs autour de la base (18 × 15 m) ; `vide` : les trous du début
  const PLACES = [];
  for (let i = 0; i < 6; i++)
    for (const c of [-1, 1])
      PLACES.push({
        x: -7.5 + i * 3,
        z: 7.4 * c,
        a: 0,
        metal: c < 0,
        vide: c > 0 && (i === 3 || i === 4)
      });
  for (let i = 0; i < 5; i++)
    for (const c of [-1, 1])
      PLACES.push({
        x: 9.3 * c,
        z: -5.9 + i * 2.95,
        a: PI / 2,
        metal: c < 0 && i < 3,
        vide: c > 0 && (i === 2 || i === 3)
      });

  const debout = (S, type) => S.bats.find(b => b.type === type);
  // où trouver de la viande, si on n'en a pas (ni au feu)
  const viandeOu = S => {
    const f = debout(S, 'rechaud');
    if (combien(S, 'viande') || (f && f.file)) return null;
    return (
      S.caisses.find(c => !c.vide && !dedans(c.x) && c.L.some(q => q[0] === 'viande')) ||
      S.sacs.find(c => c.L.some(p => p.k === 'viande')) ||
      prochain(
        S,
        S.betes.filter(e => (e.k === 'b' || e.k === 'ste') && !e.mort && dedans(e.x) === dedans(S.j.x))
      )
    );
  };
  // Les étapes du jour : ce que dit le bandeau, et quand c'est fait
  const BUTS = [
    {
      id: 'epave',
      t: S => 'Fouille les caisses de la fusée ' + min(2, S.st.caisses) + '/2',
      ok: S => S.st.caisses >= 2,
      ou: S =>
        prochain(
          S,
          S.caisses.filter(c => !c.vide && c.fusee)
        )
    },
    {
      id: 'air',
      t: () => 'Rentre à la base et pose l’oxygène',
      ok: S => S.bats.some(b => b.type === 'oxygene'),
      ou: () => ({ x: 4, z: 3 })
    },
    {
      id: 'etabli',
      t: () => 'Ramasse des pierres et pose un établi',
      ok: S => debout(S, 'etabli'),
      ou: S =>
        combien(S, 'pierre') < 6
          ? prochain(
              S,
              S.glane.filter(g => g.k === 'pierre' && g.t <= 0)
            )
          : { x: 0, z: 0 }
    },
    {
      id: 'creuse',
      t: S => 'Prends la Pioche : creuse des filons ' + min(4, S.st.filons) + '/4',
      ok: S => S.st.filons >= 4,
      ou: S =>
        prochain(
          S,
          S.filons.filter(f => f.n > 0)
        )
    },
    {
      id: 'coffre',
      t: S => (S.bats.some(b => b.L) ? 'Range tes matières dans le coffre' : 'Pose un coffre dans ta base'),
      ok: S => S.bats.some(b => b.L && b.L.length),
      ou: S => S.bats.find(b => b.L) || { x: 0, z: 0 }
    },
    {
      id: 'bois',
      t: () => 'Va boire au glacier',
      ok: S => S.st.bu >= 15,
      ou: S => S.eauXZ
    },
    {
      id: 'repas',
      t: S =>
        !debout(S, 'rechaud')
          ? 'Pose un réchaud dans ta base'
          : viandeOu(S)
            ? 'Trouve de la viande : la caisse verte, ou un rôdeur'
            : 'Cuis ta viande au réchaud',
      ok: S => S.st.fait.repas > 0,
      ou: S => (debout(S, 'rechaud') && viandeOu(S)) || debout(S, 'rechaud') || { x: 0, z: 0 }
    },
    {
      id: 'forge',
      t: S =>
        debout(S, 'forge')
          ? 'Fonds des lingots à la forge ' + min(2, S.st.fait.lingot || 0) + '/2'
          : 'Pose une forge dans ta base',
      ok: S => S.st.fait.lingot >= 2,
      ou: S => debout(S, 'forge') || { x: 0, z: 0 }
    },
    {
      id: 'murs',
      t: S => 'Ferme la base : murs et porte ' + (PLACES.length - trous(S).length) + '/' + PLACES.length,
      ok: S => !trous(S).length,
      ou: S => trous(S)[0]
    },
    {
      id: 'tour',
      t: () => 'Pose une tourelle',
      ok: S => S.bats.some(b => b.type === 'tourelle'),
      ou: () => ({ x: 0, z: 0 })
    },
    {
      id: 'nuit',
      t: () => 'Prépare-toi, puis lance la nuit',
      ok: () => false,
      ou: () => null
    }
  ];
  // les jours d'après
  const nuitBut = BUTS[BUTS.length - 1],
    mursBut = BUTS.find(b => b.id === 'murs'),
    largageBut = {
      id: 'largage',
      t: S =>
        S.caisses.some(c => c.largage && !c.vide)
          ? 'Va chercher le ravitaillement'
          : 'Un ravitaillement va tomber du ciel',
      ok: S => S.st.largages > 0,
      ou: S => S.caisses.find(c => c.largage && !c.vide) || null
    },
    coeurBut = {
      id: 'coeur',
      t: S =>
        dedans(S.j.x)
          ? S.betes.some(e => e.gardien)
            ? 'Abats le gardien du labo'
            : 'Prends le cœur du labo'
          : 'Va au labo : tu as la carte rouge',
      ok: S => S.st.coeur > 0,
      ou: S => S.labo.coeur
    },
    BUTS2 = [
      {
        id: 'rover',
        t: S => (S.rover.ok ? 'Monte dans le rover' : 'Répare le rover, au sud de la base'),
        ok: S => S.st.roule > 25,
        ou: S => (S.j.rover ? null : S.rover)
      },
      largageBut,
      coeurBut,
      {
        id: 'mortier',
        t: () => 'Pose un mortier dans ta base',
        ok: S => S.bats.some(b => b.type === 'mortier'),
        ou: () => ({ x: 0, z: 0 })
      },
      {
        id: 'combi',
        t: S => (debout(S, 'couture') ? 'Couds une combinaison, puis enfile-la' : 'Pose un établi de couture'),
        ok: S => !!S.j.tenue.corps,
        ou: S => debout(S, 'couture') || { x: 0, z: 0 }
      },
      mursBut,
      nuitBut
    ],
    BUTS3 = [largageBut, coeurBut, mursBut, nuitBut];
  const butsDe = jour => (jour < 2 ? BUTS : jour === 2 ? BUTS2 : BUTS3);
  // où aller pour le but du moment : par la porte du labo s'il faut entrer ou sortir
  function ouAller(S) {
    const b = S.buts[S.but].ou(S);
    if (!b || !S.labo || dedans(b.x) === dedans(S.j.x)) return b;
    return dedans(S.j.x) ? S.labo.sortie : S.labo.porte;
  }
  const prochain = (S, L) =>
    L.reduce((m, o) => (!m || hypot(o.x - S.j.x, o.z - S.j.z) < hypot(m.x - S.j.x, m.z - S.j.z) ? o : m), null);
  const trous = S => PLACES.filter(p => !S.bats.some(b => b.place === p));

  function creer(o) {
    const map = o.map,
      dur = o.mode === 'difficile',
      F = map.lieux.fusee,
      G = map.lieux.glacier;
    const S = {
      map,
      mode: dur ? 'difficile' : 'normal',
      kV: dur ? 1.5 : 1,
      kD: dur ? 1.3 : 1,
      t: 0,
      phase: 'jour', // jour, nuit, fin
      heure: 0, // secondes de jour écoulées
      jour: 1,
      t0: 0, // le début du jour en cours
      buts: BUTS,
      duree: B.jour,
      carte: false, // la carte rouge du labo (le boss du jour 1 la lâche)
      plans: {}, // ce qu'on a appris au labo
      obus: [],
      acide: [], // les crachats en l'air
      rover: { x: 6.5, z: 12, y: 0, cap: 2.2, v: 0, ok: false, air: 100 },
      labo: null,
      vague: 0, // les heures de nuit tenues (0 à 5)
      num: 0, // les groupes de rôdeurs passés
      attente: 0,
      vt: 0,
      gagne: null,
      evt: [],
      id: 1,
      rnd: o.rnd || Math.random,
      el: KITS[o.heros] ? o.heros : 'feu',
      mods: {
        degats: 0,
        cadence: 0,
        crit: 0.04,
        vie: 0,
        peau: 0,
        regen: 0,
        vampire: 0,
        vitesse: 0,
        comp: 0,
        ultime: 0,
        grace: 0,
        air: 0,
        mineur: 0
      },
      j: {
        x: F[0] + 13,
        z: F[1] + 1,
        y: 0,
        vy: 0,
        yaw: 1.2,
        pitch: 0,
        oeil: 1.7,
        vie: B.vie,
        mort: 0,
        coup: 9,
        cd: 0,
        comp: 0,
        ult: 0,
        garde: 0,
        air: 72,
        eau: 78,
        faim: 80,
        // ce qu'on porte : des piles (survie.js) ; tenue : ce qu'on a sur soi
        sac: [
          { k: 'pioche', n: 1, u: 24 },
          { k: 'pelle', n: 1, u: 16 },
          { k: 'marteau', n: 1, u: 40 },
          { k: 'gourde', n: 1 },
          { k: 'bandage', n: 1 }
        ],
        tenue: { corps: null, dos: null },
        poison: 0, // secondes de brûlure d'acide
        auSol: true,
        airOk: false,
        boit: false,
        rover: false
      },
      bats: [],
      creux: [], // les trous de la pelle
      filons: map.filons.map((f, i) => ({
        i,
        x: f[0],
        z: f[1],
        c: f[2],
        n: B.coups,
        t: 0
      })),
      caisses: [
        {
          x: F[0] + 8.2,
          z: F[1] + 4.4,
          a: 0.5,
          c: 'orange',
          fusee: true,
          L: [
            ['fer', 6],
            ['pierre', 8],
            ['fibre', 4]
          ]
        },
        {
          x: F[0] + 6.4,
          z: F[1] - 4.6,
          a: -0.4,
          c: 'cyan',
          fusee: true,
          L: [
            ['fer', 4],
            ['cristal', 3],
            ['bouteille', 1]
          ],
          air: 60
        },
        {
          x: -6.2,
          z: 5.6,
          a: 0,
          c: 'vert',
          L: [
            ['viande', 2],
            ['legume', 2],
            ['graine', 3],
            ['bandage', 2]
          ]
        }
      ],
      sacs: [], // ce qui est par terre : { id, x, z, L (des piles), sorte: 'mort' | 'butin' | 'trop', t }
      glane: semis(map),
      orbes: [],
      sansOrbe: 0,
      betes: [],
      eauXZ: { x: G[0] - 3, z: G[1] + 3, r: 4.6 },
      but: 0,
      st: compteurs()
    };
    if (o.labo) {
      const X = B.laboX,
        L = o.labo,
        P = map.lieux.labo;
      S.labo = {
        boites: L.boites.map(q => [q[0] + X, q[1], q[2], q[3]]),
        solides: L.solides.map(q => [q[0] + X, q[1], q[2]]),
        coeur: { x: X + L.coeur[0], z: L.coeur[1] },
        entree: { x: X + L.entree[0], z: L.entree[1] },
        sortie: { x: X, z: 7 },
        porte: { x: P[0] - sin(0.5) * 3.7, z: P[1] + cos(0.5) * 3.7 }, // devant la trappe
        pris: true
      };
    }
    S.rover.y = map.haut(S.rover.x, S.rover.z);
    // l'abri : le cœur de la base
    S.abri = {
      id: S.id++,
      type: 'abri',
      x: -5,
      z: -3.4,
      a: 0,
      r: 3.4,
      vie: 700,
      max: 700
    };
    S.bats.push(S.abri);
    for (const p of PLACES)
      if (!p.vide)
        S.bats.push({
          id: S.id++,
          type: 'mur',
          metal: p.metal,
          x: p.x,
          z: p.z,
          a: p.a,
          place: p,
          vie: p.metal ? 320 : 170,
          max: p.metal ? 320 : 170
        });
    peuple(S);
    S.j.y = map.haut(S.j.x, S.j.z);
    return S;
  }
  const compteurs = () => ({
    caisses: 0,
    filons: 0,
    trous: 0,
    bu: 0,
    mange: 0,
    tues: 0,
    boss: 0,
    morts: 0,
    poses: 0,
    minerai: 0, // les matières ramassées
    fait: {}, // ce qui a été fabriqué, par objet
    largages: 0,
    coeur: 0,
    roule: 0
  });
  // les bêtes du jour, autour de leurs coins ; à partir du jour 2, le labo a les siennes, trois caisses et son cœur
  function peuple(S) {
    const N = S.map.lieux.nid,
      M = S.map.lieux.mine;
    [
      ['b', N[0] - 11, N[1] - 6],
      ['b', N[0] - 9, N[1] + 6],
      ['dig', N[0] - 12, N[1]],
      ['b', M[0] + 9, M[1] + 9],
      ['rng', M[0] + 12, M[1] + 2],
      ['air', 10, -30],
      ['boum', -24, 24],
      ['b', 19, -9],
      ['air', 28, 6],
      ['b', 4, 24],
      ['tank', -38, -14]
    ].forEach((q, i) => bete(S, S.jour > 1 && q[0] === 'b' && i % 3 === 0 ? 'ste' : q[0], q[1], q[2]));
    if (S.jour < 2 || !S.labo) return;
    const X = B.laboX,
      L = S.labo;
    L.pris = false;
    [
      ['b', -0.8, -11],
      ['b', -10, -9.5],
      ['b', -6, -8.5],
      ['ste', 9.5, -8],
      ['b', 7, -7.5],
      ['b', -5, -23],
      ['ste', 5.5, -23],
      ...(S.jour > 2
        ? [
            ['ste', -11, -6.2],
            ['b', 11.5, -8],
            ['ste', 0, -29]
          ]
        : [])
    ].forEach(q => bete(S, q[0], X + q[1], q[2]));
    bete(S, 'tank', X, -20).gardien = true;
    S.caisses = S.caisses.filter(c => !dedans(c.x));
    S.caisses.push(
      {
        x: X - 12,
        z: -5.4,
        a: 0.4,
        c: 'cyan',
        L: [
          ['cristal', 6],
          ['gaz', 3],
          ['bouteille', 2]
        ],
        air: 100
      },
      {
        x: X + 13,
        z: -8.4,
        a: -0.3,
        c: 'vert',
        L: [
          ['repas', 2],
          ['gourde', 2],
          ['antidote', 1],
          ['graine', 4]
        ]
      },
      {
        x: X + 8,
        z: -30,
        a: 0.6,
        c: 'orange',
        L: [
          ['lingot', 6],
          ['plaque', 3],
          ['clou', 8]
        ]
      }
    );
  }
  // ---- le jour d'après : tout ce qu'on a bâti reste, les bêtes reviennent plus fortes
  function demain(S) {
    S.jour++;
    S.t0 = S.t;
    S.buts = butsDe(S.jour);
    Object.assign(S, {
      phase: 'jour',
      heure: 0,
      duree: B.jourSuite,
      vague: 0,
      num: 0,
      attente: 0,
      vt: 0,
      gagne: null,
      but: 0,
      betes: [],
      obus: [],
      acide: [], // les crachats en l'air
      st: compteurs(),
      lache: false,
      geant: false
    });
    S.abri.vie = min(S.abri.max, S.abri.vie + S.abri.max * 0.5);
    S.creux = [];
    for (const f of S.filons) Object.assign(f, { n: B.coups, t: 0 });
    for (const g of S.glane) g.t = 0;
    S.sacs = S.sacs.filter(c => c.sorte === 'mort' && !dedans(c.x));
    // la nuit a laissé le temps de tout finir
    for (const b of S.bats) if (b.file) avanceFile(S, b, 1e6, true);
    S.st.fait = {};
    const j = S.j;
    if (dedans(j.x) || j.mort > 0) aLAbri(S);
    Object.assign(j, {
      mort: 0,
      vie: vieMax(S),
      air: 100,
      eau: max(60, j.eau),
      faim: max(60, j.faim),
      poison: 0
    });
    S.rover.air = 100;
    peuple(S);
    S.evt.push({ e: 'jour', n: S.jour });
  }
  function aLAbri(S) {
    Object.assign(S.j, { x: -5, z: 1.6, y: 0.12, vy: 0, rover: false });
  }
  // la sauvegarde d'une aube : du texte simple, sans la map ; `reprend` refait l'état au début de ce jour-là
  function garde(S) {
    return {
      v: 2,
      jour: S.jour,
      mode: S.mode,
      sacs: S.sacs.filter(c => c.sorte === 'mort' && !dedans(c.x)).map(c => ({ x: c.x, z: c.z, L: c.L })),
      j: { sac: S.j.sac, tenue: S.j.tenue, eau: S.j.eau, faim: S.j.faim, ult: S.j.ult },
      plans: Object.assign({}, S.plans),
      abri: S.abri.vie,
      rover: { x: S.rover.x, z: S.rover.z, cap: S.rover.cap, ok: S.rover.ok },
      bats: S.bats
        .filter(b => b !== S.abri)
        .map(b => ({
          type: b.type,
          metal: !!b.metal,
          x: b.x,
          z: b.z,
          a: b.a,
          p: b.place ? PLACES.indexOf(b.place) : -1,
          vie: b.vie,
          max: b.max,
          L: b.L,
          file: b.file,
          pret: b.pret
        }))
    };
  }
  function reprend(o, g) {
    if (!g || (g.v !== 1 && g.v !== 2) || !(g.jour > 1) || !Array.isArray(g.bats)) return null;
    const S = creer(Object.assign({}, o, { mode: g.mode }));
    S.jour = floor(g.jour) - 1;
    S.bats = [S.abri];
    for (const b of g.bats)
      if (BATS[b.type])
        S.bats.push({
          id: S.id++,
          type: b.type,
          metal: b.metal,
          x: b.x,
          z: b.z,
          a: b.a,
          place: PLACES[b.p] || null,
          vie: b.vie,
          max: b.max,
          cd: 0,
          cap: 0,
          L: b.type === 'coffre' ? V.propre(b.L, V.COFFRE) : undefined,
          file: b.file && b.file.n > 0 && (V.RECETTES[b.type] || [])[b.file.i] ? b.file : null,
          pret: V.propre(b.pret, 40)
        });
    S.caisses = [];
    S.carte = true;
    S.plans = Object.assign({}, g.plans);
    Object.assign(S.rover, g.rover);
    S.rover.y = o.map.haut(S.rover.x, S.rover.z);
    const q = g.j || {},
      T = q.tenue || {};
    Object.assign(S.j, { eau: q.eau, faim: q.faim, ult: q.ult || 0 });
    if (g.v === 2) {
      S.j.tenue = { corps: V.propre([T.corps], 1)[0] || null, dos: V.propre([T.dos], 1)[0] || null };
      S.j.sac = V.propre(q.sac, casesDe(S));
      S.sacs = (g.sacs || []).map(c => ({ id: S.id++, x: c.x, z: c.z, L: V.propre(c.L, 60), sorte: 'mort' }));
    } else {
      // une base d'avant le sac (V1.6 et moins) : ses minerais deviennent des matières
      const n = max(0, q.minerai || 0);
      for (const [k, part, plein] of [
        ['pierre', 0.4, 40],
        ['fer', 0.3, 30],
        ['charbon', 0.15, 15],
        ['cristal', 0.15, 15]
      ])
        donne(S, k, min(plein, floor(n * part)), true);
    }
    aLAbri(S);
    demain(S);
    S.abri.vie = g.abri;
    S.evt.length = 0;
    return S;
  }
  // l'élément de chaque espèce (sa faiblesse se devine à son allure)
  const ELB = {
    b: 'terre',
    ste: 'elec',
    rng: 'bois',
    dig: 'terre',
    air: 'vent',
    tank: 'terre',
    req: 'eau',
    dra: 'feu'
  };
  function bete(S, k, x, z, nuit) {
    const T = BETES[k],
      v = T.vie * S.kV * (1 + 0.16 * (S.jour - 1)),
      e = {
        id: S.id++,
        k,
        x,
        z,
        x0: x,
        z0: z,
        y: 0,
        cap: S.rnd() * 6.28,
        vie: v,
        max: v,
        el: ELB[k] || 'feu',
        cd: 1,
        arme: 0,
        fige: 0,
        nuit: !!nuit,
        colere: 0,
        ter: 0,
        saute: 0,
        but: null,
        cote: S.rnd() < 0.5 ? -1 : 1
      };
    S.betes.push(e);
    return e;
  }

  // ---- le monde : hauteur, collisions
  const dedans = x => x > 120;
  // où un rayon (ou un pas) entre dans une boîte du labo ; Infinity : il la manque
  function entreBoite(b, x, z, dx, dz) {
    let t0 = 0,
      t1 = Infinity;
    for (const [p, d, c, h] of [
      [x, dx, b[0], b[2]],
      [z, dz, b[1], b[3]]
    ]) {
      if (Math.abs(d) < 1e-9) {
        if (Math.abs(p - c) > h) return Infinity;
        continue;
      }
      const a = (c - h - p) / d,
        e = (c + h - p) / d;
      t0 = max(t0, min(a, e));
      t1 = min(t1, max(a, e));
    }
    return t0 <= t1 ? t0 : Infinity;
  }
  // rien entre deux points du labo ?
  const seVoient = (S, a, b) => !S.labo.boites.some(q => entreBoite(q, a.x, a.z, b.x - a.x, b.z - a.z) < 1);
  const surDalle = (x, z) => Math.abs(x) < 9 && Math.abs(z) < 7;
  const sol = (S, x, z) =>
    dedans(x)
      ? 0
      : S.map.haut(x, z) + (surDalle(x, z) ? 0.12 : hypot(x - S.eauXZ.x - 3, z - S.eauXZ.z + 3) < 10 ? 0.3 : 0);
  // pousse un rond hors d'un rond, puis hors d'une boîte de mur ; rend vrai si touché
  function horsRond(o, r, x, z, R) {
    const dx = o.x - x,
      dz = o.z - z,
      d = hypot(dx, dz),
      m = r + R;
    if (d >= m) return false;
    const k = d > 1e-4 ? m / d : 0;
    o.x = x + (k ? dx * k : m);
    o.z = z + dz * k;
    return true;
  }
  function horsMur(o, r, w) {
    const tourne = Math.abs(sin(w.a)) > 0.5,
      hx = (tourne ? 0.36 : 1.62) + r,
      hz = (tourne ? 1.62 : 0.36) + r,
      dx = o.x - w.x,
      dz = o.z - w.z;
    if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) return false;
    if (hx - Math.abs(dx) < hz - Math.abs(dz)) o.x = w.x + (dx < 0 ? -hx : hx);
    else o.z = w.z + (dz < 0 ? -hz : hz);
    return true;
  }
  const rayonBat = b => (b.type === 'abri' ? b.r : BATS[b.type].r);
  const estMur = b => b.type === 'mur' || b.type === 'porte';
  // ce qui arrête un corps ; rend le bâtiment touché (ou null). `soi` : le héros (il passe les portes)
  function bouge(S, o, r, soi) {
    let t = null;
    if (dedans(o.x)) {
      for (const s of S.labo.solides) if (horsRond(o, r, s[0], s[1], s[2])) o.bute = true;
      for (const b of S.labo.boites) {
        const dx = o.x - b[0],
          dz = o.z - b[1],
          hx = b[2] + r,
          hz = b[3] + r;
        if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) continue;
        o.bute = true;
        if (hx - Math.abs(dx) < hz - Math.abs(dz)) o.x = b[0] + (dx < 0 ? -hx : hx);
        else o.z = b[1] + (dz < 0 ? -hz : hz);
      }
      return null;
    }
    if (o !== S.rover && !(soi && S.j.rover) && horsRond(o, r, S.rover.x, S.rover.z, B.rover.r)) o.bute = true;
    if (!(o.passe > 0))
      for (const s of S.map.solides)
        if (Math.abs(o.x - s[0]) < s[2] + r && horsRond(o, r, s[0], s[1], s[2])) o.bute = true;
    for (const f of S.filons) if (f.n > 0 && horsRond(o, r, f.x, f.z, 1.1)) o.bute = true;
    for (const b of S.bats) {
      if (estMur(b)) {
        if (soi && b.type === 'porte') continue;
        if (horsMur(o, r, b)) t = b;
      } else if (horsRond(o, r, b.x, b.z, rayonBat(b))) t = b;
    }
    const d = hypot(o.x, o.z),
      R = S.map.rayon;
    if (d > R) {
      o.x *= R / d;
      o.z *= R / d;
    }
    return t;
  }

  // ---- le héros
  const vieMax = S => B.vie * (1 + S.mods.vie);
  function blesse(S, n, de) {
    const j = S.j;
    if (j.mort > 0 || S.phase === 'fin') return;
    n *= 1 - S.mods.peau;
    const C = j.tenue.corps;
    if (C && de) {
      C.u -= min(n, 50);
      n *= 1 - V.OBJETS[C.k].peau;
      if (C.u <= 0) {
        j.tenue.corps = null;
        S.evt.push({ e: 'use', k: C.k });
      }
    }
    if (j.garde > 0) n *= 0.35;
    if (j.rover && de) n *= 0.5; // la tôle encaisse
    j.vie -= n;
    if (de) {
      j.coup = 0;
      S.evt.push({ e: 'touche-moi', n, x: de.x, z: de.z });
    }
    if (j.vie <= 0) {
      j.vie = 0;
      j.mort = B.retour;
      descend(S);
      S.st.morts++;
      j.poison = 0;
      // les outils restent à la ceinture, tout le reste du sac tombe là
      const L = j.sac.filter(p => !V.OBJETS[p.k].outil);
      j.sac = j.sac.filter(p => V.OBJETS[p.k].outil);
      tombeLa(S, j.x, j.z, L, 'mort');
      S.evt.push({ e: 'mort', perdu: L.length });
    }
  }
  // ---- le sac
  const casesDe = S => V.CASES + (S.j.tenue.dos ? V.OBJETS[S.j.tenue.dos.k].cases : 0);
  // ce qu'on peut dépenser ici : le sac, et les coffres tout près
  const reserves = S => [
    S.j.sac,
    ...S.bats.filter(b => b.L && !dedans(S.j.x) && hypot(b.x - S.j.x, b.z - S.j.z) < B.coffres).map(b => b.L)
  ];
  const combien = (S, k) => V.total(reserves(S), k);
  const refuse = (S, t) => (S.evt.push({ e: 'refus', t }), false);
  // des objets par terre, en un seul tas s'il y en a déjà un du même genre tout près
  function tombeLa(S, x, z, L, sorte) {
    if (!L.length) return;
    let c = sorte !== 'mort' && S.sacs.find(c => c.sorte === sorte && hypot(c.x - x, c.z - z) < 2);
    if (!c) S.sacs.push((c = { id: S.id++, x, z, L: [], sorte }));
    c.t = B.butin;
    for (const p of L) V.range(c.L, 60, p.k, p.n, p.u);
  }
  // n objets de plus dans le sac ; ce qui ne tient pas tombe aux pieds
  function donne(S, k, n, muet) {
    const reste = V.range(S.j.sac, casesDe(S), k, n);
    if (V.OBJETS[k].sorte === 'brut' && !muet) S.st.minerai += n;
    if (!reste) return;
    tombeLa(S, S.j.x, S.j.z, [{ k, n: reste }], 'trop');
    S.evt.push({ e: 'plein' });
  }
  // « Bon mineur » : le bonus est compté juste, au hasard pour les restes
  function plus(S, n) {
    const v = n * (1 + S.mods.mineur),
      q = floor(v);
    return q + (v > q && S.rnd() < v - q ? 1 : 0);
  }
  // prend dans un tas autant que le sac en tient ; rend ce qui a été pris : [[objet, combien], …]
  function ramasse(S, L) {
    const pris = [];
    for (const p of L) {
      const n = p.n;
      p.n = V.range(S.j.sac, casesDe(S), p.k, p.n, p.u);
      if (n > p.n) pris.push([p.k, n - p.n]);
    }
    return pris;
  }
  // l'outil qu'on a pour ça : le meilleur, puis le plus usé
  const vite = p => V.OBJETS[p.k].vite || 1;
  const outilDe = (S, sorte) =>
    S.j.sac.filter(p => V.OBJETS[p.k].outil === sorte).sort((a, b) => vite(b) - vite(a) || a.u - b.u)[0] || null;
  function use(S, p) {
    p.u--;
    if (p.u > 0) return;
    S.j.sac.splice(S.j.sac.indexOf(p), 1);
    S.evt.push({ e: 'use', k: p.k, outil: V.OBJETS[p.k].outil });
  }
  // se servir d'une case du sac : manger, boire, respirer, soigner, enfiler. Rend faux si ça ne sert à rien maintenant
  function utilise(S, i) {
    const j = S.j,
      p = j.sac[i],
      O = p && V.OBJETS[p.k];
    if (!O || j.mort > 0) return false;
    if (O.place) {
      const avant = j.tenue[O.place];
      // un sac plus petit : seulement si tout y tient encore
      if (O.place === 'dos' && j.sac.length - 1 + (avant ? 1 : 0) > V.CASES + O.cases)
        return refuse(S, 'Ce sac est trop petit pour tes affaires');
      j.sac.splice(i, 1);
      if (avant) j.sac.push(avant);
      j.tenue[O.place] = p;
      S.evt.push({ e: 'enfile', k: p.k });
      return true;
    }
    if (!(O.faim || O.eau || O.air || O.vie || O.sain)) return false;
    if (!(
      (O.faim && j.faim < 97) ||
      (O.eau && j.eau < 97) ||
      (O.air && j.air < 97) ||
      (O.vie && j.vie < vieMax(S) - 1) ||
      (O.sain && j.poison > 0)
    ))
      return refuse(S, 'Tu n’en as pas besoin');
    for (const q of ['faim', 'eau', 'air']) if (O[q]) j[q] = min(100, j[q] + O[q]);
    if (O.vie) j.vie = min(vieMax(S), j.vie + O.vie);
    if (O.sain) j.poison = 0;
    if (O.faim) S.st.mange++;
    if (!--p.n) j.sac.splice(i, 1);
    S.evt.push({ e: 'avale', k: p.k });
    return true;
  }
  // enlever une tenue : elle revient dans le sac
  function retire(S, place) {
    const j = S.j,
      p = j.tenue[place];
    if (!p) return false;
    if (j.sac.length + 1 > (place === 'dos' ? V.CASES : casesDe(S))) return refuse(S, 'Pas de place dans le sac');
    j.tenue[place] = null;
    j.sac.push(p);
    return true;
  }
  // poser une pile par terre, un peu devant : on ne la reprend pas aussitôt
  function jette(S, i) {
    const j = S.j,
      p = j.sac[i];
    if (!p) return false;
    j.sac.splice(i, 1);
    tombeLa(S, j.x - sin(j.yaw) * 2.6, j.z - cos(j.yaw) * 2.6, [p], 'trop');
    return true;
  }

  // ---- les coffres et les établis
  // celui qu'on a sous la main (le plus proche)
  function presPoste(S) {
    const j = S.j;
    if (j.rover || j.mort > 0 || dedans(j.x)) return null;
    let m = null,
      dm = 1.9;
    for (const b of S.bats) {
      const T = BATS[b.type];
      if (!T || !(b.L || T.poste)) continue;
      const d = hypot(b.x - j.x, b.z - j.z) - T.r;
      if (d < dm) {
        dm = d;
        m = b;
      }
    }
    return m;
  }
  // une pile du sac vers le coffre (sens 1), ou du coffre vers le sac (−1)
  function deplace(S, b, i, sens) {
    const [A, C, cases] = sens > 0 ? [S.j.sac, b.L, V.COFFRE] : [b.L, S.j.sac, casesDe(S)],
      p = A[i];
    if (!p) return false;
    const n = p.n;
    p.n = V.range(C, cases, p.k, p.n, p.u);
    if (p.n === n) return refuse(S, sens > 0 ? 'Le coffre est plein' : 'Ton sac est plein');
    if (!p.n) A.splice(i, 1);
    return true;
  }
  // toutes les matières vont au coffre ; outils, soins et tenues restent sur soi
  function toutRanger(S, b) {
    let n = 0;
    for (let i = S.j.sac.length - 1; i >= 0; i--) {
      const p = S.j.sac[i],
        q = p.n;
      if (!/brut|fait/.test(V.OBJETS[p.k].sorte)) continue;
      p.n = V.range(b.L, V.COFFRE, p.k, p.n);
      n += q - p.n;
      if (!p.n) S.j.sac.splice(i, 1);
    }
    return n > 0 || refuse(S, 'Rien à ranger');
  }
  // fabriquer : à la main, tout de suite (b null) ; à un établi, n fois de suite, au rythme de la recette
  function fabrique(S, b, i, n = 1) {
    const r = V.RECETTES[b ? b.type : 'main'][i];
    if (!r || S.j.mort > 0) return false;
    if (b && b.file && b.file.i !== i) return refuse(S, 'Déjà au travail : attends la fin');
    const R = reserves(S);
    if (!V.paye(R, r.de, n)) return refuse(S, V.ditManque(V.manque(R, r.de, n)));
    if (b) {
      if (b.file) b.file.n += n;
      else b.file = { i, n, t: r.t };
      S.evt.push({ e: 'lance', b, k: r.k });
      return true;
    }
    for (let q = 0; q < n; q++) donne(S, r.k, r.n || 1, true);
    S.st.fait[r.k] = (S.st.fait[r.k] || 0) + (r.n || 1) * n;
    S.evt.push({ e: 'fait', k: r.k, n: (r.n || 1) * n });
    return true;
  }
  function avanceFile(S, b, dt, muet) {
    const F = b.file,
      r = V.RECETTES[b.type][F.i],
      n = r.n || 1;
    F.t -= dt;
    while (F.t <= 0 && F.n > 0) {
      b.pret = b.pret || [];
      V.range(b.pret, 40, r.k, n);
      S.st.fait[r.k] = (S.st.fait[r.k] || 0) + n;
      F.n--;
      F.t += r.t;
      if (!muet) S.evt.push({ e: 'pret', b, k: r.k, n, fini: !F.n });
    }
    if (!F.n) b.file = null;
  }
  // arrêter : ce qui n'est pas fini est rendu
  function arrete(S, b) {
    if (!b.file) return false;
    const r = V.RECETTES[b.type][b.file.i];
    for (const k in r.de) donne(S, k, r.de[k] * b.file.n, true);
    b.file = null;
    return true;
  }
  // prendre ce qui est prêt
  function prend(S, b) {
    const L = ramasse(S, b.pret || []);
    b.pret = (b.pret || []).filter(p => p.n > 0);
    if (!L.length) return refuse(S, 'Ton sac est plein');
    S.evt.push({ e: 'pris', L });
    return true;
  }
  // ce qui traîne sur le sable : des pierres et des plantes, toujours aux mêmes places
  function semis(map) {
    const L = [],
      h = n => {
        const v = sin(n * 127.1 + 11.7) * 43758.5453;
        return v - floor(v);
      };
    for (let i = 1; L.length < 40 && i < 400; i++) {
      const a = h(i) * 6.283,
        r = 13 + h(i + 500) * 36,
        x = sin(a) * r,
        z = cos(a) * r;
      if (map.solides.some(s => hypot(s[0] - x, s[1] - z) < s[2] + 1)) continue;
      if (map.filons.some(f => hypot(f[0] - x, f[1] - z) < 2.4)) continue;
      if (L.some(g => hypot(g.x - x, g.z - z) < 4)) continue;
      L.push({ i: L.length, x, z, a, k: L.length % 5 < 2 ? 'pierre' : 'fibre', t: 0 });
    }
    return L;
  }
  function glane(S, dt) {
    const j = S.j;
    for (const g of S.glane) {
      if (g.t > 0) {
        g.t -= dt;
        continue;
      }
      if (hypot(g.x - j.x, g.z - j.z) > (j.rover ? 2.4 : B.glane)) continue;
      const L = [{ k: g.k, n: plus(S, 2) }];
      if (g.k === 'fibre' && S.rnd() < 0.4) L.push({ k: 'graine', n: 1 });
      const pris = ramasse(S, L);
      if (!pris.length) continue; // plus de place : elle reste là
      g.t = B.repousseGlane;
      S.st.minerai += pris.reduce((s, q) => s + q[1], 0);
      S.evt.push({ e: 'glane', g, L: pris });
    }
  }
  function marche(S, dt, cmd) {
    const j = S.j;
    const n = max(1, Math.ceil((hypot(cmd.x, cmd.z) * dt) / 0.3));
    for (let i = 0; i < n; i++) {
      j.x += (cmd.x * dt) / n;
      j.z += (cmd.z * dt) / n;
      bouge(S, j, 0.42, true);
    }
    const s = sol(S, j.x, j.z);
    // descendre une pente en marchant : on reste au sol
    if (j.auSol && j.vy <= 0 && j.y > s && j.y - s < 0.35) j.y = s;
    const v = MARCHE.vertical(j, s, dt, cmd.saut);
    j.y = v.y;
    j.vy = v.vy;
    j.auSol = v.auSol;
    if (v.saute) S.evt.push({ e: 'saut' });
    j.oeil = MARCHE.oeil(j.oeil, cmd.accroupi, dt);
  }
  // ---- le rover : on s'assoit dedans, le joystick avance et tourne, la cabine a son air, l'avant écrase les bêtes
  const presRover = S => !S.j.rover && S.j.mort <= 0 && hypot(S.rover.x - S.j.x, S.rover.z - S.j.z) < 3.6;
  function repareRover(S) {
    if (S.rover.ok || !presRover(S)) return false;
    const R = reserves(S);
    if (!V.paye(R, B.rover.prix)) return refuse(S, V.ditManque(V.manque(R, B.rover.prix)));
    S.rover.ok = true;
    S.evt.push({ e: 'rover', x: S.rover.x, z: S.rover.z });
    return true;
  }
  function monte(S) {
    // (un double appui ne fait pas monter puis descendre)
    if (!S.rover.ok || !presRover(S) || S.phase === 'fin' || S.t < (S.rover.siege || 0)) return false;
    S.rover.siege = S.t + 0.5;
    S.j.rover = true;
    S.rover.v = 0;
    S.j.yaw = S.rover.cap;
    S.j.pitch = -0.04;
    S.evt.push({ e: 'monte' });
    return true;
  }
  function descend(S) {
    const j = S.j,
      R = S.rover;
    if (!j.rover || (j.vie > 0 && S.t < (R.siege || 0))) return false;
    R.siege = S.t + 0.5;
    j.rover = false;
    R.v = 0;
    // à gauche, à droite, derrière : le premier côté libre
    for (const [c, a] of [
      [-2.3, 0],
      [2.3, 0],
      [0, 3.4],
      [0, -3.4]
    ]) {
      const q = {
          x: R.x + cos(R.cap) * c + sin(R.cap) * a,
          z: R.z - sin(R.cap) * c + cos(R.cap) * a
        },
        x = q.x,
        z = q.z;
      bouge(S, q, 0.42, true);
      j.x = q.x;
      j.z = q.z;
      if (hypot(q.x - x, q.z - z) < 0.3) break;
    }
    j.y = sol(S, j.x, j.z);
    j.vy = 0;
    S.evt.push({ e: 'descend' });
    return true;
  }
  // cmd.av : −1 à 1 (gaz, marche arrière), cmd.tourne : −1 à 1 (droite)
  function conduit(S, dt, cmd) {
    const j = S.j,
      R = S.rover,
      Q = B.rover,
      av = cmd.av || 0,
      but = av > 0 ? av * Q.v : av * Q.recul;
    R.v += (but - R.v) * min(1, dt * (Math.abs(but) < Math.abs(R.v) || but * R.v < 0 ? 2.6 : 1.3));
    const da = -(cmd.tourne || 0) * Q.braque * dt * max(-1, min(1, R.v / 5));
    R.cap += da;
    j.yaw += da;
    const n = max(1, Math.ceil((Math.abs(R.v) * dt) / 0.3)),
      x0 = R.x,
      z0 = R.z;
    for (let i = 0; i < n; i++) {
      R.x += (-sin(R.cap) * R.v * dt) / n;
      R.z += (-cos(R.cap) * R.v * dt) / n;
      bouge(S, R, Q.r, false);
    }
    const fait = hypot(R.x - x0, R.z - z0);
    S.st.roule += fait;
    if (Math.abs(R.v) > 2 && fait < Math.abs(R.v) * dt * 0.45) {
      if (Math.abs(R.v) > 7) S.evt.push({ e: 'choc', v: Math.abs(R.v) });
      R.v *= 0.3;
    }
    R.y += (sol(S, R.x, R.z) - R.y) * min(1, dt * 12);
    if (Math.abs(R.v) > 4)
      for (const e of S.betes.slice()) {
        const T = BETES[e.k],
          dx = e.x - R.x,
          dz = e.z - R.z,
          d = hypot(dx, dz);
        if (e.mort || e.ter > 0.6 || (e.choc || 0) > S.t || d > T.r + 2.1 || (T.vole && e.y - R.y > 3)) continue;
        e.choc = S.t + 0.6;
        const v = Math.abs(R.v);
        if (!T.boss) {
          e.x += (dx / (d || 1)) * v * 0.16;
          e.z += (dz / (d || 1)) * v * 0.16;
        }
        e.fige = max(e.fige, T.boss ? 0 : 0.5);
        tape(S, e, v * Q.choc, {});
        S.evt.push({ e: 'ecrase', b: e });
        R.v *= T.boss ? 0.25 : T.r > 1 ? 0.55 : 0.88;
      }
    Object.assign(j, {
      x: R.x,
      z: R.z,
      y: R.y,
      vy: 0,
      auSol: true,
      oeil: Q.oeil
    });
  }

  // ---- le labo : la carte rouge ouvre la trappe
  const presPorte = S =>
      !!S.labo && !S.j.rover && !dedans(S.j.x) && hypot(S.labo.porte.x - S.j.x, S.labo.porte.z - S.j.z) < 3.6,
    presSortie = S => dedans(S.j.x) && S.j.z > 5.4,
    presCoeur = S => dedans(S.j.x) && !S.labo.pris && hypot(S.labo.coeur.x - S.j.x, S.labo.coeur.z - S.j.z) < 3.6;
  function entre(S) {
    if (!S.carte || !presPorte(S) || S.j.mort > 0) return false;
    Object.assign(S.j, {
      x: S.labo.entree.x,
      z: S.labo.entree.z,
      y: 0,
      vy: 0,
      yaw: 0,
      pitch: 0
    });
    S.evt.push({ e: 'entre' });
    return true;
  }
  function sort(S) {
    if (!presSortie(S) || S.j.mort > 0) return false;
    const P = S.labo.porte;
    Object.assign(S.j, {
      x: P.x,
      z: P.z,
      y: sol(S, P.x, P.z),
      vy: 0,
      yaw: PI - 0.5,
      pitch: 0
    });
    S.evt.push({ e: 'sort' });
    return true;
  }
  function prendCoeur(S) {
    if (!presCoeur(S)) return false;
    if (S.betes.some(e => e.gardien)) {
      S.evt.push({ e: 'refus', t: 'Abats d’abord le gardien' });
      return false;
    }
    S.labo.pris = true;
    S.st.coeur++;
    const plan = !S.plans.mortier;
    S.plans.mortier = true;
    const L = [
      ['cristal', 8],
      ['plaque', 4],
      ['lingot', 4]
    ];
    for (const q of L) donne(S, q[0], q[1]);
    S.evt.push({
      e: 'coeur',
      plan,
      L,
      x: S.labo.coeur.x,
      z: S.labo.coeur.z
    });
    return true;
  }
  // on respire à moins de … m de :
  const AIR = { abri: B.airAbri, oxygene: B.airMachine, serre: 4.6 };
  // cmd : { x, z (vitesse voulue, m/s), sprint, saut, accroupi, creuse } ; au volant : { av, tourne }
  function heros(S, dt, cmd) {
    const j = S.j;
    j.coup += dt;
    j.cd = max(0, j.cd - dt);
    j.comp = max(0, j.comp - dt);
    j.garde = max(0, j.garde - dt);
    j.airOk = j.boit = false;
    if (j.mort > 0) {
      j.mort -= dt;
      if (j.mort <= 0) {
        aLAbri(S);
        Object.assign(j, {
          mort: 0,
          vie: vieMax(S),
          air: 100,
          eau: max(45, j.eau),
          faim: max(45, j.faim)
        });
        S.evt.push({ e: 'retour' });
      }
      return;
    }
    if (j.rover) conduit(S, dt, cmd);
    else marche(S, dt, cmd);
    // respirer, boire, manger
    const source = q => S.bats.some(b => AIR[b.type] && hypot(b.x - q.x, b.z - q.z) < AIR[b.type]);
    j.airOk = source(j);
    const R = S.rover;
    // la cabine : son réservoir se remplit près de la base (3 m de mieux que toi : il se gare devant les murs)
    if (source(R) || hypot(R.x, R.z) < 16) R.air = min(100, R.air + 12 * dt);
    else if (j.rover) R.air = max(0, R.air - B.rover.air * dt);
    if (j.rover && R.air > 0) j.airOk = true;
    j.air = j.airOk
      ? min(100, j.air + B.airRend * dt)
      : max(
          0,
          j.air -
            B.air *
              (cmd.sprint ? B.airSprint : 1) *
              (1 - S.mods.air) *
              (1 - (j.tenue.corps ? V.OBJETS[j.tenue.corps.k].air : 0)) *
              dt
        );
    j.eau = max(0, j.eau - B.eau * dt);
    j.faim = max(0, j.faim - B.faim * dt);
    const E = S.eauXZ;
    if (hypot(j.x - E.x, j.z - E.z) < E.r && j.eau < 100) {
      const q = min(100 - j.eau, 22 * dt);
      j.eau += q;
      S.st.bu += q;
      j.boit = true;
    }
    if (j.poison > 0) {
      j.poison -= dt;
      blesse(S, B.poison * dt);
    }
    if (!j.air) blesse(S, B.asphyxie * dt);
    if (!j.eau) blesse(S, B.manque * dt);
    if (!j.faim) blesse(S, B.manque * dt);
    if (j.mort > 0) return;
    if (j.air && j.eau && j.faim && j.coup > 6 && !(j.poison > 0)) j.vie = min(vieMax(S), j.vie + B.soin * dt);
    j.vie = min(vieMax(S), j.vie + S.mods.regen * dt);
    // ramasser
    for (const c of S.caisses)
      if (!c.vide && !(c.chute > 0) && hypot(c.x - j.x, c.z - j.z) < (j.rover ? 3.6 : 2.1)) {
        c.vide = true;
        if (c.fusee) S.st.caisses++;
        if (c.air) j.air = min(100, j.air + c.air);
        for (const q of c.L) donne(S, q[0], q[1]);
        if (c.largage) {
          S.st.largages++;
          S.evt.push({ e: 'orbe' });
        }
        S.evt.push({
          e: 'caisse',
          L: c.L,
          air: c.air,
          c
        });
      }
    S.sacs = S.sacs.filter(c => {
      if (c.sorte !== 'mort' && (c.t -= dt) <= 0) return false;
      if (hypot(c.x - j.x, c.z - j.z) > (j.rover ? 3 : 1.9)) return true;
      const pris = ramasse(S, c.L);
      c.L = c.L.filter(p => p.n > 0);
      if (pris.length) S.evt.push({ e: 'sac', L: pris, sorte: c.sorte, reste: c.L.length });
      return c.L.length > 0;
    });
    glane(S, dt);
    S.orbes = S.orbes.filter(c => {
      c.t -= dt;
      if (hypot(c.x - j.x, c.z - j.z) < 2.6) {
        S.evt.push({ e: 'orbe' });
        return false;
      }
      return c.t > 0;
    });
    if ((cmd.creuse || cmd.fouille || cmd.frappe) && !j.rover && j.cd <= 0) {
      const p = cmd.creuse ? outilDe(S, 'pioche') : cmd.fouille ? outilDe(S, 'pelle') : null;
      j.cd = B.pelle / (p ? vite(p) : 1);
      if (cmd.creuse && p) creuse(S, p);
      else if (cmd.fouille && p) fouille(S, p);
      else cogne(S, 10);
    }
  }
  // le filon devant soi (null : aucun à portée)
  function filonVise(S) {
    const j = S.j,
      fx = -sin(j.yaw),
      fz = -cos(j.yaw);
    return prochain(
      S,
      S.filons.filter(f => f.n > 0 && hypot(f.x - j.x, f.z - j.z) < 3.6 && (f.x - j.x) * fx + (f.z - j.z) * fz > 0.2)
    );
  }
  // un coup sur la bête d'en face (n : ses dégâts) ; dans le vide, le geste seul
  function cogne(S, n) {
    const j = S.j,
      e = S.betes.find(
        e =>
          !e.ter &&
          hypot(e.x - j.x, e.z - j.z) < 2.6 + BETES[e.k].r &&
          (e.x - j.x) * -sin(j.yaw) + (e.z - j.z) * -cos(j.yaw) > 0
      );
    S.evt.push({ e: 'coup', vide: !e });
    if (e) tape(S, e, n, {});
    return !!e;
  }
  // la pelle : quatre coups au même endroit, et la glace du sous-sol donne à boire (un trou sur trois cache aussi autre chose)
  function trouVise(S) {
    const j = S.j,
      x = j.x - sin(j.yaw) * 1.7,
      z = j.z - cos(j.yaw) * 1.7,
      t = S.creux.find(t => hypot(t.x - x, t.z - z) < 1.5);
    return {
      x,
      z,
      t,
      non: dedans(x)
        ? 'Pas de terre ici'
        : S.bats.some(b => hypot(b.x - x, b.z - z) < 2.4) ||
            S.filons.some(f => f.n > 0 && hypot(f.x - x, f.z - z) < 1.4)
          ? 'Pas la place de creuser'
          : t && t.n >= B.trou
            ? 'Trou vide : creuse plus loin'
            : ''
    };
  }
  function fouille(S, p) {
    if (cogne(S, 16)) return use(S, p);
    const v = trouVise(S);
    if (v.non) return;
    let t = v.t;
    if (!t) {
      S.creux.push((t = { id: S.id++, x: v.x, z: v.z, n: 0 }));
      if (S.creux.length > 24) S.creux.shift();
    }
    t.n++;
    S.evt.push({ e: 'terre', t });
    use(S, p);
    if (t.n < B.trou) return;
    // un trou sur trois cache aussi autre chose
    const L = [['glace', plus(S, B.glace)]];
    if (++S.st.trous % 3 === 0) L.push([['fer', 'charbon', 'graine', 'clou'][floor(S.rnd() * 4)], 3]);
    for (const q of L) donne(S, q[0], q[1]);
    S.evt.push({ e: 'glace', t, L });
  }
  function creuse(S, p) {
    const f = filonVise(S),
      j = S.j;
    if (!f) {
      if (cogne(S, 24)) use(S, p);
      return;
    }
    f.n--;
    const T = V.FILON[f.c],
      L = Object.keys(T).map(k => [k, plus(S, T[k] * (f.n ? 1 : 2))]),
      air = f.c === 'cyan' ? 9 : 0;
    for (const q of L) donne(S, q[0], q[1]);
    j.air = min(100, j.air + air);
    S.evt.push({ e: 'creuse', f, L, air });
    use(S, p);
    if (!f.n) {
      f.t = B.repousse;
      S.st.filons++;
      S.evt.push({ e: 'vide', f });
    }
  }

  // ---- les coups
  function tape(S, e, n, o) {
    const j = S.j,
      boss = !!BETES[e.k].boss;
    n *= (1 + S.mods.degats) * contre(o.el, e.el);
    const crit = S.rnd() < S.mods.crit;
    if (crit) n *= 2;
    if (o.tete) n *= o.tete;
    if (S.mods.grace && !boss && e.vie - n < e.max * S.mods.grace) n = e.vie + 1;
    const reel = min(n, e.vie);
    e.vie -= n;
    e.colere = 12;
    e.flash = 0.12;
    j.vie = min(vieMax(S), j.vie + (j.mort > 0 ? 0 : reel * S.mods.vampire));
    if (!o.ult) j.ult = min(100, j.ult + (reel / 7) * (1 + S.mods.ultime));
    const tue = e.vie <= 0;
    if (tue) tombe(S, e, true);
    if (!o.muet)
      S.evt.push({
        e: 'touche',
        b: e,
        n,
        crit,
        tete: !!o.tete,
        fort: contre(o.el, e.el) > 1,
        tue
      });
    return { n, tue };
  }
  function tombe(S, e, moi) {
    if (e.mort) return;
    e.mort = true;
    S.st.tues++;
    if (BETES[e.k].boss) {
      S.st.boss++;
      if (!S.carte && S.labo) {
        S.carte = true;
        S.evt.push({ e: 'carte' });
      }
    }
    // ce qu'elle lâche reste où elle tombe : il faut aller le chercher
    tombeLa(
      S,
      e.x,
      e.z,
      V.BUTIN[e.k]
        .filter(q => S.rnd() < q[3])
        .map(q => ({ k: q[0], n: plus(S, q[1] + floor(S.rnd() * (q[2] - q[1] + 1))) })),
      'butin'
    );
    S.sansOrbe++;
    if (BETES[e.k].boss || S.rnd() < S.sansOrbe * 0.045) {
      S.sansOrbe = 0;
      S.orbes.push({ id: S.id++, x: e.x, z: e.z, t: 28 });
    }
    S.evt.push({ e: 'tue', b: e, moi });
    if (BETES[e.k].eclate) eclate(S, e, 0.6);
  }
  // la première bête (ou le premier rocher) sur un rayon ; rend { b, d, tete } ou { d }
  function rayon(S, x, y, z, dx, dy, dz, portee, marge) {
    let best = { d: portee, b: null, tete: false };
    const ici = dedans(x);
    if (ici)
      for (const b of S.labo.boites) {
        const d = entreBoite(b, x, z, dx, dz);
        if (d < best.d) best = { d, b: null, tete: false };
      }
    for (const s of ici ? S.labo.solides : S.map.solides) {
      const px = s[0] - x,
        pz = s[1] - z,
        h = hypot(dx, dz) || 1e-6,
        t = (px * dx + pz * dz) / h,
        q = s[2] * 0.85,
        l2 = px * px + pz * pz - t * t;
      if (t <= 0 || l2 > q * q) continue;
      const d = (t - Math.sqrt(q * q - l2)) / h;
      if (d > 0 && d < best.d && (ici || y + dy * d < S.map.haut(s[0], s[1]) + s[2] * 1.3))
        best = { d, b: null, tete: false };
    }
    for (const e of S.betes) {
      if (e.ter > 0.6 || e.mort) continue;
      const T = BETES[e.k],
        r = T.r + (marge || 0),
        py = e.y + T.h * 0.5 - y,
        px = e.x - x,
        pz = e.z - z,
        t = px * dx + py * dy + pz * dz;
      if (t <= 0 || t > best.d + r) continue;
      const ax = px - dx * t,
        ay = py - dy * t,
        az = pz - dz * t;
      if (hypot(ax, az) > r || Math.abs(ay) > T.h * 0.55 + (marge || 0)) continue;
      const d = max(0.1, t - T.r * 0.7);
      if (d < best.d) best = { d, b: e, tete: -ay > T.h * 0.22 };
    }
    return best;
  }
  const direction = (yaw, pitch) => [-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch)];
  // un tir du héros : { arme, el, visee } ; faux si l'arme n'est pas prête
  function tire(S, o) {
    const j = S.j,
      A = ARMES[o.arme] || ARMES.pistolet;
    if (j.cd > 0 || j.mort > 0 || j.rover || S.phase === 'fin') return false;
    j.cd = A.c / (1 + S.mods.cadence);
    const y = j.y + j.oeil,
      T = new Map(),
      traits = [];
    for (let i = 0; i < A.n; i++) {
      const e = A.e * (o.visee ? 0.55 : 1),
        d = direction(j.yaw + (S.rnd() - 0.5) * 2 * e, j.pitch + (S.rnd() - 0.5) * 2 * e),
        h = rayon(S, j.x, y, j.z, d[0], d[1], d[2], A.p, 0.12),
        p = [j.x + d[0] * h.d, y + d[1] * h.d, j.z + d[2] * h.d];
      traits.push(p);
      if (h.b) {
        const q = T.get(h.b) || { n: 0, tete: false };
        q.n += A.d;
        q.tete = q.tete || h.tete;
        T.set(h.b, q);
      }
    }
    S.evt.push({ e: 'tir', arme: o.arme, el: o.el, traits });
    for (const [b, q] of T) tape(S, b, q.n, { el: o.el, tete: q.tete ? (A.lunette ? 2 : 1.5) : 0 });
    return true;
  }
  function onde(S, K, ult) {
    const j = S.j;
    for (const e of S.betes.slice()) {
      const d = hypot(e.x - j.x, e.z - j.z);
      if (d > K.r + BETES[e.k].r || e.mort) continue;
      if (K.fige) e.fige = max(e.fige, K.fige * (BETES[e.k].boss ? 0.35 : 1));
      if (K.pousse && !BETES[e.k].boss) {
        e.x += ((e.x - j.x) / (d || 1)) * K.pousse;
        e.z += ((e.z - j.z) / (d || 1)) * K.pousse;
      }
      tape(S, e, K.d, { el: S.el, ult });
    }
    if (K.soin) j.vie = min(vieMax(S), j.vie + K.soin);
    if (K.air) j.air = min(100, j.air + K.air);
    if (K.garde) j.garde = K.garde;
    S.evt.push({ e: ult ? 'ult' : 'comp', r: K.r });
  }
  function comp(S) {
    if (S.j.comp > 0 || S.j.mort > 0 || S.phase === 'fin') return false;
    const K = KITS[S.el].comp;
    S.j.comp = K.cd * (1 - S.mods.comp);
    onde(S, K, false);
    return true;
  }
  function ult(S) {
    if (S.j.ult < 100 || S.j.mort > 0 || S.phase === 'fin') return false;
    S.j.ult = 0;
    onde(S, KITS[S.el].ult, true);
    return true;
  }

  // ---- bâtir. Rend { x, z, a, place, ok, raison } pour le fantôme bleu
  function vise(S, type, x, z, a) {
    const T = BATS[type],
      r = { x, z, a: a || 0, place: null, ok: true, raison: '' };
    if (T.mur) {
      let m = 5;
      for (const p of trous(S)) {
        const d = hypot(p.x - x, p.z - z);
        if (d < m) {
          m = d;
          r.place = p;
        }
      }
      if (r.place) Object.assign(r, { x: r.place.x, z: r.place.z, a: r.place.a });
      else r.a = (Math.round((a || 0) / (PI / 2)) * PI) / 2;
    }
    const R = T.mur ? 1.2 : T.r,
      non = t => {
        if (r.ok) Object.assign(r, { ok: false, raison: t });
      };
    if (T.plan && !S.plans[type]) non('Son plan est dans le labo');
    const M = V.manque(reserves(S), T.prix);
    if (M.length) non(V.ditManque(M));
    if (hypot(r.x, r.z) > B.zone) non('Trop loin de la base');
    if (!r.place) {
      if (hypot(S.rover.x - r.x, S.rover.z - r.z) < B.rover.r + R) non('Le rover gêne');
      for (const b of S.bats) {
        const q = { x: r.x, z: r.z };
        if (estMur(b) ? horsMur(q, T.mur ? 0.1 : R, b) : hypot(b.x - r.x, b.z - r.z) < rayonBat(b) + R)
          non('Pas la place');
      }
      for (const s of S.map.solides) if (hypot(s[0] - r.x, s[1] - r.z) < s[2] + R) non('Un rocher gêne');
      for (const f of S.filons) if (hypot(f.x - r.x, f.z - r.z) < 1.2 + R) non('Un filon gêne');
    }
    return r;
  }
  function pose(S, type, x, z, a) {
    const r = vise(S, type, x, z, a);
    if (!r.ok || S.phase === 'fin') return r;
    const T = BATS[type];
    V.paye(reserves(S), T.prix);
    S.st.poses++;
    const b = {
      id: S.id++,
      type,
      x: r.x,
      z: r.z,
      a: r.a,
      place: r.place,
      vie: T.vie,
      max: T.vie,
      cd: 0,
      cap: 0
    };
    if (type === 'coffre') b.L = [];
    S.bats.push(b);
    S.evt.push({ e: 'pose', b });
    r.b = b;
    return r;
  }
  function batVise(S) {
    const j = S.j,
      x = j.x - sin(j.yaw) * 2.4,
      z = j.z - cos(j.yaw) * 2.4;
    let m = null,
      dm = 9;
    for (const b of S.bats) {
      const d = hypot(b.x - x, b.z - z) - (estMur(b) ? 1.2 : rayonBat(b));
      if (d < 1.2 && d < dm) {
        dm = d;
        m = b;
      }
    }
    return m;
  }
  // le marteau, sur ce qu'on regarde : abîmé, une pierre rend 30 points de vie ; un mur de pierre intact devient un mur de métal
  const METAL = { lingot: 1, clou: 2 };
  // rend { b, quoi : 'repare' | 'metal' | '', prix, non (la raison) }
  function marteau(S) {
    const b = batVise(S),
      r = { b, quoi: '', prix: null, non: '' };
    if (!b) r.non = 'Approche-toi d’un mur ou d’un bâtiment';
    else if (b.vie < b.max) Object.assign(r, { quoi: 'repare', prix: { pierre: 1 } });
    else if (b.type === 'mur' && !b.metal) Object.assign(r, { quoi: 'metal', prix: METAL });
    else r.non = 'Il est en parfait état';
    if (r.prix) {
      const M = V.manque(reserves(S), r.prix);
      if (M.length) r.non = V.ditManque(M);
    }
    if (!outilDe(S, 'repare')) r.non = 'Il te faut un marteau';
    return r;
  }
  function repare(S) {
    if (S.j.cd > 0) return false;
    const r = marteau(S);
    if (r.non) return false;
    S.j.cd = 0.35;
    V.paye(reserves(S), r.prix);
    if (r.quoi === 'metal') Object.assign(r.b, { metal: true, vie: 320, max: 320 });
    else r.b.vie = min(r.b.max, r.b.vie + 30);
    S.evt.push({ e: r.quoi, b: r.b });
    use(S, outilDe(S, 'repare'));
    return true;
  }
  // le gonfleur éclate : tout le monde autour trinque, les bêtes aussi (k : sa force, moindre s'il est abattu)
  function eclate(S, e, k) {
    const T = BETES[e.k],
      j = S.j,
      n = T.d * k * S.kD,
      d = hypot(j.x - e.x, j.z - e.z);
    e.mort = true;
    S.evt.push({ e: 'eclate', b: e, r: T.eclate });
    if (d < T.eclate && Math.abs(j.y - e.y) < 3) blesse(S, n * (1 - (d / T.eclate) * 0.6), e);
    for (const b of S.bats) if (hypot(b.x - e.x, b.z - e.z) - (b.r || 1) < T.eclate) abime(S, b, n * 1.2, e);
    for (const o of S.betes)
      if (!o.mort && o !== e && hypot(o.x - e.x, o.z - e.z) < T.eclate) {
        o.vie -= 70;
        o.flash = 0.12;
        if (o.vie <= 0) tombe(S, o, k < 1);
      }
  }
  function crache(S, e, c) {
    const d = hypot(c.x - e.x, c.z - e.z),
      t = 0.35 + d * 0.06,
      q = {
        id: S.id++,
        b: e,
        x0: e.x,
        z0: e.z,
        y0: e.y + 0.9,
        x: e.x,
        y: e.y + 0.9,
        z: e.z,
        x1: c.x,
        z1: c.z,
        t: 0,
        d: t,
        feu: BETES[e.k].crache === 'feu'
      };
    S.acide.push(q);
    S.evt.push({ e: 'crache', q });
  }
  function acide(S, dt) {
    const j = S.j;
    for (const q of S.acide) {
      q.t += dt;
      const u = min(1, q.t / q.d),
        y1 = sol(S, q.x1, q.z1);
      q.x = q.x0 + (q.x1 - q.x0) * u;
      q.z = q.z0 + (q.z1 - q.z0) * u;
      q.y = q.y0 + (y1 - q.y0) * u + sin(u * PI) * (1 + q.d);
      if (u < 1) continue;
      q.fini = true;
      S.evt.push({ e: 'acide', q });
      const T = q.feu ? BETES.dra : BETES.rng,
        n = T.d * S.kD * (1 + 0.08 * (S.jour - 1));
      if (hypot(j.x - q.x1, j.z - q.z1) < (j.rover ? 2.4 : 1.35) && j.y - y1 < 1) {
        blesse(S, n, q.b);
        if (!q.feu && j.mort <= 0 && !j.rover) j.poison = B.poisonT;
      }
      for (const b of S.bats) if (hypot(b.x - q.x1, b.z - q.z1) < (b.r || 1) + 0.8) abime(S, b, n, q.b);
    }
    S.acide = S.acide.filter(q => !q.fini);
  }
  function abime(S, b, n, e) {
    b.vie -= n;
    b.flash = 0.15;
    S.evt.push({ e: 'mord', b, de: e });
    if (b.vie > 0) return;
    S.bats = S.bats.filter(o => o !== b);
    // un coffre ou un établi cassé laisse par terre ce qu'il avait dedans
    tombeLa(S, b.x, b.z, [...(b.L || []), ...(b.pret || [])], 'mort');
    S.evt.push({ e: 'casse', b });
    if (b === S.abri) fin(S, false);
  }

  // ---- les bêtes
  // le dragon : il tourne autour de sa proie (ou de l'abri, la nuit), monte, descend, et crache une boule de feu qu'on voit venir
  function ronde(S, e, T, dt, voit) {
    const j = S.j,
      A = S.abri,
      c = voit ? { x: j.x, z: j.z } : e.nuit ? { x: A.x, z: A.z } : null,
      o = c || { x: e.x0, z: e.z0 },
      R = T.orbite + (c && !voit ? A.r : 0),
      la = hypot(e.x - o.x, e.z - o.z);
    // il vise un point plus loin sur le cercle : il rejoint la ronde en douceur, d'où qu'il vienne
    const a = atan2(e.x - o.x, e.z - o.z) + e.cote * (la > R * 1.6 ? 0.25 : 0.7),
      dx = o.x + sin(a) * R - e.x,
      dz = o.z + cos(a) * R - e.z,
      q = atan2(dx, dz) - e.cap;
    e.cap += atan2(sin(q), cos(q)) * min(1, dt * 3);
    e.v = T.s * (c ? 1 : 0.6);
    e.x += sin(e.cap) * e.v * dt;
    e.z += cos(e.cap) * e.v * dt;
    e.y += (sol(S, e.x, e.z) + 3 + 1.3 * sin(S.t * 0.8 + e.id) - e.y) * min(1, dt * 2.5);
    if (e.arme > 0) {
      e.arme -= dt;
      if (e.arme <= 0) {
        e.cd = T.cd;
        crache(S, e, e.vis === 'moi' ? { x: j.x, z: j.z } : e.vis);
      }
    } else if (e.cd <= 0 && c && la < T.a) {
      e.arme = T.elan;
      e.vis = voit ? 'moi' : A;
      S.evt.push({ e: 'elan', b: e });
    }
  }
  function meute(S, dt) {
    const j = S.j;
    for (const e of S.betes) {
      // le labo et le dehors ne se mêlent pas : là où le héros n'est pas, les bêtes du jour dorment
      if (e.mort || (!e.nuit && dedans(e.x) !== dedans(j.x))) continue;
      const T = BETES[e.k];
      e.flash = max(0, (e.flash || 0) - dt);
      e.cd -= dt;
      e.colere = max(0, e.colere - dt);
      if (e.fige > 0) {
        e.fige -= dt;
        e.arme = 0;
        e.v = 0;
        continue;
      }
      const dj = hypot(j.x - e.x, j.z - e.z),
        voit = j.mort <= 0 && dj < (e.nuit ? 9 : e.colere > 0 ? 34 : B.aveugle) && (!dedans(e.x) || seVoient(S, e, j));
      if (T.orbite) {
        ronde(S, e, T, dt, voit);
        continue;
      }
      let c = null, // la cible : { x, z, r, b (bâtiment) | moi }
        bat = null;
      if (voit) c = { x: j.x, z: j.z, r: 0.4, moi: true };
      else if (e.nuit) {
        const A = S.abri;
        c = { x: A.x, z: A.z, r: A.r, b: A };
        // par le trou le plus proche, s'il y en a un et qu'on est encore dehors
        if (!T.vole && !T.creuse && !surDalle(e.x, e.z)) {
          const L = trous(S);
          let m = 1e9;
          for (const p of L) {
            const d = hypot(p.x - e.x, p.z - e.z);
            if (d < m) {
              m = d;
              c = {
                x: p.x - Math.sign(p.x) * (p.a ? 1.5 : 0),
                z: p.z - Math.sign(p.z) * (p.a ? 0 : 1.5),
                r: 0
              };
            }
          }
        }
      } else if (hypot(e.x0 - e.x, e.z0 - e.z) > 4 || S.rnd() < dt * 0.25) {
        e.but =
          e.but && hypot(e.but.x - e.x, e.but.z - e.z) > 1
            ? e.but
            : { x: e.x0 + (S.rnd() - 0.5) * 9, z: e.z0 + (S.rnd() - 0.5) * 9 };
      }
      const vers = c || e.but;
      e.v = 0;
      if (vers) {
        const dx = vers.x - e.x,
          dz = vers.z - e.z,
          d = hypot(dx, dz) || 1e-6,
          cap = atan2(dx, dz);
        let q = cap - e.cap;
        q = atan2(sin(q), cos(q));
        e.cap += q * min(1, dt * 8);
        const loin = c ? d - c.r - T.r > T.a * 0.75 : d > 0.7;
        if (loin && e.arme <= 0) {
          const v = T.s * (c ? 1 : 0.4) * (e.nuit ? 1.1 : 1);
          e.v = v;
          e.bute = false;
          let px = dx / d,
            pz = dz / d;
          // un rocher devant : on le contourne
          if (e.tourne > 0) {
            e.tourne -= dt;
            const a = 1.1 * e.cote;
            [px, pz] = [px * cos(a) - pz * sin(a), px * sin(a) + pz * cos(a)];
          }
          e.x += px * v * dt;
          e.z += pz * v * dt;
          // coincée dans les rochers depuis 3 s (le boss est large) : elle passe au travers un instant
          e.passe = max(0, (e.passe || 0) - dt);
          e.sur = (e.sur || 0) + dt;
          if (e.sur > 3) {
            if (
              !dedans(e.x) &&
              hypot(e.x - (e.sx || 0), e.z - (e.sz || 0)) < 2.5 &&
              !bat &&
              !S.bats.some(b => hypot(b.x - e.x, b.z - e.z) < 7)
            )
              e.passe = 1.6;
            Object.assign(e, { sur: 0, sx: e.x, sz: e.z });
          }
          if (!T.vole) {
            const w = T.creuse ? null : bouge(S, e, T.r * 0.7, false);
            if (T.creuse) for (const s of S.map.solides) if (horsRond(e, T.r * 0.6, s[0], s[1], s[2])) e.bute = true;
            if (e.bute && !(e.tourne > 0)) e.tourne = 0.7;
            if (w) bat = w;
          }
        } else if (!c) e.but = null;
        if (c && (c.moi || c.b) && d - c.r - T.r <= T.a) bat = c.moi ? null : c.b;
        // sous terre près des murs, dehors pour attaquer
        const presMur = T.creuse && S.bats.some(b => estMur(b) && hypot(b.x - e.x, b.z - e.z) < 3);
        e.ter += ((c && d - c.r - T.r < T.a ? 0 : presMur ? 1 : T.nage || 0) - e.ter) * min(1, dt * 5);
        // frapper : un élan de 0,35 s qu'on voit venir
        const aPortee =
          c &&
          c.moi &&
          d - (j.rover ? 1.7 : 0.4) - T.r <= T.a &&
          (T.vole || Math.abs(j.y - sol(S, e.x, e.z)) < 1.6 + T.r);
        if (e.arme > 0) {
          e.arme -= dt;
          if (e.arme <= 0) {
            e.cd = T.cd;
            if (T.eclate) {
              eclate(S, e, 1);
              continue;
            }
            if (T.crache) crache(S, e, e.vis === 'moi' ? { x: j.x, z: j.z } : e.vis);
            else if (e.vis === 'moi') {
              if (hypot(j.x - e.x, j.z - e.z) - (j.rover ? 1.7 : 0.4) - T.r <= T.a * 1.25)
                blesse(S, T.d * S.kD * (1 + 0.08 * (S.jour - 1)), e);
            } else if (e.vis && e.vis.vie > 0) abime(S, e.vis, T.d * S.kD * (1 + 0.08 * (S.jour - 1)), e);
          }
        } else if (e.cd <= 0 && (aPortee || bat)) {
          e.arme = T.elan || (T.boss ? 0.7 : 0.35);
          e.vis = aPortee ? 'moi' : bat;
          S.evt.push({ e: 'elan', b: e });
        }
      }
      // on s'écarte des autres
      for (const o of S.betes)
        if (o !== e && !o.mort && hypot(o.x - e.x, o.z - e.z) < T.r + BETES[o.k].r)
          horsRond(e, T.r * 0.5, o.x, o.z, BETES[o.k].r * 0.5);
      const h = sol(S, e.x, e.z),
        haut = T.vole ? (c && hypot(vers.x - e.x, vers.z - e.z) - c.r < 4.5 ? 0.7 : 4) : 0;
      e.y += (h + haut - e.y) * min(1, dt * (T.vole ? 3.5 : 14));
    }
    S.betes = S.betes.filter(e => !e.mort);
  }
  function tourelles(S, dt) {
    for (const b of S.bats) {
      if (b.flash > 0) b.flash -= dt;
      if (b.type !== 'tourelle' && b.type !== 'mortier') continue;
      const gros = b.type === 'mortier';
      b.cd -= dt;
      let m = null,
        dm = gros ? 38 : 24;
      for (const e of S.betes) {
        const d = hypot(e.x - b.x, e.z - b.z);
        if (d < dm && !(gros && d < 7) && e.ter < 0.5 && (e.nuit || e.colere > 0 || d < 16)) {
          dm = d;
          m = e;
        }
      }
      if (!m) continue;
      const q = atan2(m.x - b.x, m.z - b.z) - b.cap;
      b.cap += atan2(sin(q), cos(q)) * min(1, dt * 7);
      if (b.cd > 0 || Math.abs(atan2(sin(q), cos(q))) > 0.3) continue;
      if (gros) {
        // l'obus monte et retombe là où la bête sera
        b.cd = 3.4;
        const q = {
          x: m.x + sin(m.cap) * (m.v || 0) * 0.9,
          z: m.z + cos(m.cap) * (m.v || 0) * 0.9,
          t: 1.1,
          b
        };
        S.obus.push(q);
        S.evt.push({ e: 'obus', b, q });
        continue;
      }
      b.cd = 0.95;
      const n = 24;
      m.vie -= n;
      m.flash = 0.12;
      S.evt.push({ e: 'canon', b, m });
      if (m.vie <= 0) tombe(S, m, false);
    }
  }

  function obus(S, dt) {
    for (const q of S.obus) {
      q.t -= dt;
      if (q.t > 0) continue;
      for (const e of S.betes.slice()) {
        const d = hypot(e.x - q.x, e.z - q.z);
        if (e.mort || d > 4.6 + BETES[e.k].r) continue;
        e.vie -= 95 * (1 - (d / 9) * 0.8);
        e.flash = 0.12;
        if (e.vie <= 0) tombe(S, e, false);
      }
      S.evt.push({ e: 'boum', q });
    }
    S.obus = S.obus.filter(q => q.t > 0);
  }
  // le ravitaillement du jour : une caisse tombe loin de la base, dans un coin dégagé
  function largage(S) {
    S.lache = true;
    for (let i = 0; i < 60; i++) {
      const a = S.rnd() * 6.28,
        r = 30 + S.rnd() * 16,
        x = sin(a) * r,
        z = cos(a) * r;
      if (S.map.solides.some(s => hypot(s[0] - x, s[1] - z) < s[2] + 2.6)) continue;
      if (S.filons.some(f => hypot(f.x - x, f.z - z) < 3)) continue;
      const c = {
        id: S.id++,
        x,
        z,
        a,
        c: 'orange',
        L: [
          ['lingot', 4],
          ['clou', 6],
          ['fibre', 6],
          ['bandage', 2]
        ],
        largage: true,
        chute: 5
      };
      S.caisses.push(c);
      S.evt.push({ e: 'largage', c });
      return;
    }
  }

  // ---- le jour, la nuit
  function nuit(S) {
    if (S.phase !== 'jour') return;
    S.phase = 'nuit';
    S.vt = 0;
    S.attente = 6;
    S.num = 0;
    S.evt.push({ e: 'nuit' });
  }
  // des rôdeurs passent : la nuit ils vont vers la base, le jour ils rôdent autour du héros ; jamais plus d'une poignée à la fois
  function rodeurs(S) {
    const j = S.j,
      nuit = S.phase === 'nuit',
      la = S.betes.filter(e => e.passant).length;
    if (dedans(j.x) && !nuit) return;
    if (la >= (nuit ? 6 + min(6, S.jour) : 3)) return;
    const L = RODEURS.filter(
        g =>
          g[1] <= S.jour &&
          (nuit || g[0].length < 3) &&
          !(/req|dra/.test(g[0][0]) && S.betes.some(e => e.k === g[0][0]))
      ), // un seul requin et un seul dragon à la fois
      G = L[floor(S.rnd() * L.length)][0],
      a = S.rnd() * 6.28,
      r = 34 + S.rnd() * 10,
      x = (nuit ? 0 : j.x) + sin(a) * r,
      z = (nuit ? 0 : j.z) + cos(a) * r,
      h = hypot(x, z) || 1,
      k = min(1, 46 / h);
    S.num++;
    for (const b of G) {
      const e = bete(S, b, x * k + (S.rnd() - 0.5) * 5, z * k + (S.rnd() - 0.5) * 5, nuit);
      e.passant = true;
      if (!nuit) Object.assign(e, { x0: j.x + (S.rnd() - 0.5) * 24, z0: j.z + (S.rnd() - 0.5) * 24 });
    }
    S.evt.push({ e: 'rodeurs', n: G.length });
  }
  function geant(S) {
    const k = BOSS[(S.jour - 1) % 3],
      a = S.rnd() * 6.28;
    S.geant = true;
    bete(S, k, sin(a) * 42, cos(a) * 42, true);
    S.evt.push({ e: 'geant', nom: BETES[k].nom });
  }
  function aube(S) {
    // ce qui rôdait s'en va avec la lumière ; le géant, s'il vit encore, perd sa carte en fuyant
    S.betes = S.betes.filter(e => !e.nuit);
    S.vague = 5;
    if (!S.carte && S.labo) {
      S.carte = true;
      S.evt.push({ e: 'carte' });
    }
    fin(S, true);
  }
  function fin(S, gagne) {
    if (S.phase === 'fin') return;
    S.phase = 'fin';
    S.gagne = gagne;
    S.evt.push({ e: 'fin', gagne });
  }
  function pas(S, dt, cmd) {
    if (S.phase === 'fin') return;
    S.t += dt;
    heros(S, dt, cmd);
    meute(S, dt);
    if (S.phase === 'fin') return;
    tourelles(S, dt);
    obus(S, dt);
    acide(S, dt);
    for (const b of S.bats) if (b.file) avanceFile(S, b, dt);
    for (const c of S.caisses) if (c.chute > 0 && (c.chute -= dt) <= 0) S.evt.push({ e: 'atterrit', c });
    for (const f of S.filons)
      if (!f.n && (f.t -= dt) <= 0) {
        f.n = B.coups;
        S.evt.push({ e: 'repousse', f });
      }
    while (S.but < S.buts.length - 1 && S.buts[S.but].ok(S)) {
      S.but++;
      S.evt.push({ e: 'but', id: S.buts[S.but - 1].id });
    }
    if (S.phase === 'jour') {
      S.heure += dt;
      if (S.jour > 1 && !S.lache && S.heure > B.largage) largage(S);
      if ((S.attente -= dt) <= 0) {
        if (S.heure > 60) rodeurs(S);
        S.attente = B.rodeursJour * (0.7 + S.rnd() * 0.6);
      }
      if (S.heure >= S.duree) nuit(S);
      return;
    }
    S.vt += dt;
    S.vague = min(5, floor((S.vt / B.nuit) * 5)); // les cinq heures de la nuit
    if ((S.attente -= dt) <= 0) {
      rodeurs(S);
      S.attente = B.rodeursNuit * (0.7 + S.rnd() * 0.6) * max(0.5, 1 - 0.09 * (S.jour - 1)) * (S.kD > 1 ? 0.75 : 1);
    }
    if (!S.geant && S.vt > B.nuit * 0.5) geant(S);
    if (S.vt >= B.nuit) aube(S);
  }
  return {
    B,
    ARMES,
    KITS,
    BATS,
    BETES,
    ELB,
    RODEURS,
    rodeurs,
    geant,
    PLACES,
    BUTS,
    creer,
    pas,
    tire,
    comp,
    ult,
    vise,
    pose,
    batVise,
    repare,
    marteau,
    combien,
    reserves,
    casesDe,
    donne,
    outilDe,
    utilise,
    retire,
    jette,
    presPoste,
    deplace,
    toutRanger,
    fabrique,
    arrete,
    prend,
    nuit,
    trous,
    filonVise,
    trouVise,
    rayon,
    direction,
    sol,
    vieMax,
    bete,
    blesse,
    estMur,
    demain,
    garde,
    reprend,
    ouAller,
    dedans,
    presRover,
    repareRover,
    monte,
    descend,
    presPorte,
    presSortie,
    presCoeur,
    entre,
    sort,
    prendCoeur
  };
})();
if (typeof module !== 'undefined') module.exports = REGLES;
