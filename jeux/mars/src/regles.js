// [regles.js] Les règles de Premier jour sur Mars, sans écran : survie (oxygène, eau, faim), minerais, bâtiments, bêtes, nuit. Tout est pur : le test les joue dans node.
// REGLES.creer({ map, heros, armes, mode }) rend l'état S ; REGLES.pas(S, dt, cmd) avance ; S.evt reçoit ce que l'écran doit montrer (vidé par l'écran).
// Tous les chiffres à régler sont dans B (équilibre), ARMES, BATS, BETES, VAGUES et KITS.
const REGLES = (() => {
  const { sin, cos, hypot, min, max, floor, atan2, PI } = Math;
  const B = {
    jour: 420, // secondes de jour avant la nuit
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
    pelle: 0.42, // un coup de pelle toutes les … secondes
    coups: 5, // coups pour vider un filon
    repousse: 130,
    zone: 30, // on bâtit à moins de … m du milieu de la base
    calme: 9, // secondes entre deux vagues
    vagueMax: 60, // une vague qui traîne : la suivante arrive quand même
    aveugle: 15 // une bête te voit à moins de … m, le jour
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
  // Ce qu'on bâtit : prix en minerais, vie, rayon (murs et porte : une boîte de 3 m)
  const BATS = {
    oxygene: {
      nom: 'Oxygène',
      prix: 20,
      vie: 220,
      r: 1.6,
      d: 'Tu respires tout autour.'
    },
    mur: {
      nom: 'Mur',
      prix: 6,
      vie: 170,
      mur: true,
      d: 'Il arrête les bêtes tant qu’il tient.'
    },
    porte: {
      nom: 'Porte',
      prix: 10,
      vie: 200,
      mur: true,
      d: 'Tu passes, les bêtes non.'
    },
    serre: {
      nom: 'Serre',
      prix: 25,
      vie: 200,
      r: 3,
      d: 'Elle fait pousser de quoi manger.'
    },
    tourelle: {
      nom: 'Tourelle',
      prix: 30,
      vie: 240,
      r: 1.8,
      d: 'Elle tire toute seule sur les bêtes.'
    }
  };
  // Les bêtes. s : vitesse, a : portée de l'attaque, cd : repos, r : rayon, h : hauteur du corps
  const BETES = {
    b: { vie: 42, d: 7, s: 5.2, a: 1.5, cd: 1.1, r: 0.6, h: 1.5, or: 1 },
    air: {
      vie: 34,
      d: 8,
      s: 6.4,
      a: 1.7,
      cd: 1.7,
      r: 0.7,
      h: 1.2,
      vole: true,
      or: 1
    },
    dig: {
      vie: 70,
      d: 11,
      s: 4.6,
      a: 1.7,
      cd: 1.3,
      r: 0.8,
      h: 1.7,
      creuse: true,
      or: 2
    },
    tank: { vie: 260, d: 24, s: 2.9, a: 2.2, cd: 1.7, r: 1.2, h: 2.5, or: 4 },
    boss: { vie: 1500, d: 38, s: 3, a: 3.8, cd: 2, r: 2.2, h: 5, or: 25 }
  };
  // La nuit : cinq vagues
  const VAGUES = [
    { b: 6 },
    { b: 6, air: 2 },
    { b: 6, dig: 2, air: 2 },
    { b: 7, tank: 2, dig: 2 },
    { b: 6, air: 3, tank: 1, boss: 1 }
  ];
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
      id: 'creuse',
      t: S => 'Prends la Pelle : creuse des filons ' + min(4, S.st.filons) + '/4',
      ok: S => S.st.filons >= 4,
      ou: S =>
        prochain(
          S,
          S.filons.filter(f => f.n > 0)
        )
    },
    {
      id: 'bois',
      t: () => 'Va boire au glacier',
      ok: S => S.st.bu >= 15,
      ou: S => S.eauXZ
    },
    {
      id: 'serre',
      t: () => 'Pose une serre, puis mange',
      ok: S => S.st.mange > 0,
      ou: () => ({ x: 0, z: 0 })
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
      vague: 0, // vagues repoussées
      num: 0, // la vague en cours (1 à 5)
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
        minerai: 0,
        auSol: true,
        airOk: false,
        boit: false
      },
      bats: [],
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
          or: 14
        },
        {
          x: F[0] + 6.4,
          z: F[1] - 4.6,
          a: -0.4,
          c: 'cyan',
          fusee: true,
          or: 12,
          air: 60
        },
        { x: -6.2, z: 5.6, a: 0, c: 'vert', or: 6, faim: 35 }
      ],
      sacs: [],
      orbes: [],
      sansOrbe: 0,
      betes: [],
      eauXZ: { x: G[0] - 3, z: G[1] + 3, r: 4.6 },
      but: 0,
      st: {
        caisses: 0,
        filons: 0,
        bu: 0,
        mange: 0,
        tues: 0,
        boss: 0,
        morts: 0,
        poses: 0,
        minerai: 0
      }
    };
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
    // les bêtes du jour, autour de leurs coins
    const N = map.lieux.nid,
      M = map.lieux.mine;
    [
      ['b', N[0] - 11, N[1] - 6],
      ['b', N[0] - 9, N[1] + 6],
      ['dig', N[0] - 12, N[1]],
      ['b', M[0] + 9, M[1] + 9],
      ['b', M[0] + 12, M[1] + 2],
      ['air', 10, -30],
      ['b', -24, 24],
      ['b', 19, -9],
      ['air', 28, 6],
      ['b', 4, 24],
      ['b', -38, -14]
    ].forEach(q => bete(S, q[0], q[1], q[2]));
    S.j.y = map.haut(S.j.x, S.j.z);
    return S;
  }
  const ELS = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  function bete(S, k, x, z, nuit) {
    const T = BETES[k],
      v = T.vie * S.kV,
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
        el: k === 'boss' ? 'feu' : ELS[floor(S.rnd() * 6)],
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
  const surDalle = (x, z) => Math.abs(x) < 9 && Math.abs(z) < 7;
  const sol = (S, x, z) =>
    S.map.haut(x, z) + (surDalle(x, z) ? 0.12 : hypot(x - S.eauXZ.x - 3, z - S.eauXZ.z + 3) < 10 ? 0.3 : 0);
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
    if (j.garde > 0) n *= 0.35;
    j.vie -= n;
    if (de) {
      j.coup = 0;
      S.evt.push({ e: 'touche-moi', n, x: de.x, z: de.z });
    }
    if (j.vie <= 0) {
      j.vie = 0;
      j.mort = B.retour;
      S.st.morts++;
      const p = floor(j.minerai / 2);
      if (p > 0) {
        S.sacs.push({ id: S.id++, x: j.x, z: j.z, n: p });
        j.minerai -= p;
      }
      S.evt.push({ e: 'mort', perdu: p });
    }
  }
  function gagneOr(S, n) {
    n = Math.round(n * (1 + S.mods.mineur));
    S.j.minerai += n;
    S.st.minerai += n;
    return n;
  }
  // cmd : { x, z (vitesse voulue, m/s), sprint, saut, accroupi, creuse }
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
        Object.assign(j, {
          mort: 0,
          vie: vieMax(S),
          x: -5,
          z: 1.6,
          y: 0.12,
          vy: 0,
          air: 100,
          eau: max(45, j.eau),
          faim: max(45, j.faim)
        });
        S.evt.push({ e: 'retour' });
      }
      return;
    }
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
    // respirer, boire, manger
    j.airOk = S.bats.some(
      b =>
        (b.type === 'abri' || b.type === 'oxygene') &&
        hypot(b.x - j.x, b.z - j.z) < (b.type === 'abri' ? B.airAbri : B.airMachine)
    );
    j.air = j.airOk
      ? min(100, j.air + B.airRend * dt)
      : max(0, j.air - B.air * (cmd.sprint ? B.airSprint : 1) * (1 - S.mods.air) * dt);
    j.eau = max(0, j.eau - B.eau * dt);
    j.faim = max(0, j.faim - B.faim * dt);
    const E = S.eauXZ;
    if (hypot(j.x - E.x, j.z - E.z) < E.r && j.eau < 100) {
      const q = min(100 - j.eau, 22 * dt);
      j.eau += q;
      S.st.bu += q;
      j.boit = true;
    }
    for (const b of S.bats)
      if (b.type === 'serre') {
        b.mur = min(40, (b.mur || 0) + dt * 0.8);
        if (b.mur >= 20 && j.faim < 88 && hypot(b.x - j.x, b.z - j.z) < 4.6) {
          j.faim = min(100, j.faim + b.mur);
          b.mur = 0;
          S.st.mange++;
          S.evt.push({ e: 'mange' });
        }
      }
    if (!j.air) blesse(S, B.asphyxie * dt);
    if (!j.eau) blesse(S, B.manque * dt);
    if (!j.faim) blesse(S, B.manque * dt);
    if (j.mort > 0) return;
    if (j.air && j.eau && j.faim && j.coup > 6) j.vie = min(vieMax(S), j.vie + B.soin * dt);
    j.vie = min(vieMax(S), j.vie + S.mods.regen * dt);
    // ramasser
    for (const c of S.caisses)
      if (!c.vide && hypot(c.x - j.x, c.z - j.z) < 2.1) {
        c.vide = true;
        if (c.fusee) S.st.caisses++;
        if (c.air) j.air = min(100, j.air + c.air);
        if (c.faim) j.faim = min(100, j.faim + c.faim);
        S.evt.push({
          e: 'caisse',
          n: gagneOr(S, c.or),
          air: c.air,
          faim: c.faim,
          c
        });
      }
    S.sacs = S.sacs.filter(c => {
      if (hypot(c.x - j.x, c.z - j.z) > 1.9) return true;
      j.minerai += c.n;
      S.evt.push({ e: 'sac', n: c.n });
      return false;
    });
    S.orbes = S.orbes.filter(c => {
      c.t -= dt;
      if (hypot(c.x - j.x, c.z - j.z) < 2.6) {
        S.evt.push({ e: 'orbe' });
        return false;
      }
      return c.t > 0;
    });
    if (cmd.creuse && j.cd <= 0) {
      j.cd = B.pelle;
      creuse(S);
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
  function creuse(S) {
    const f = filonVise(S),
      j = S.j;
    if (!f) {
      // la pelle fait aussi mal aux bêtes, de près
      const e = S.betes.find(
        e =>
          !e.ter &&
          hypot(e.x - j.x, e.z - j.z) < 2.6 + BETES[e.k].r &&
          (e.x - j.x) * -sin(j.yaw) + (e.z - j.z) * -cos(j.yaw) > 0
      );
      S.evt.push({ e: 'pelle', vide: !e });
      if (e) tape(S, e, 16, {});
      return;
    }
    f.n--;
    const T = { cyan: [1, 9], or: [3, 0], violet: [5, 0] }[f.c],
      n = gagneOr(S, T[0] + (f.n === 0 ? T[0] : 0));
    j.air = min(100, j.air + T[1]);
    S.evt.push({ e: 'creuse', f, n, air: T[1] });
    if (!f.n) {
      f.t = B.repousse;
      S.st.filons++;
      S.evt.push({ e: 'vide', f });
    }
  }

  // ---- les coups
  function tape(S, e, n, o) {
    const j = S.j,
      boss = e.k === 'boss';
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
    if (e.k === 'boss') S.st.boss++;
    S.j.minerai += BETES[e.k].or;
    S.st.minerai += BETES[e.k].or;
    S.sansOrbe++;
    if (e.k === 'boss' || S.rnd() < S.sansOrbe * 0.045) {
      S.sansOrbe = 0;
      S.orbes.push({ id: S.id++, x: e.x, z: e.z, t: 28 });
    }
    S.evt.push({ e: 'tue', b: e, moi });
  }
  // la première bête (ou le premier rocher) sur un rayon ; rend { b, d, tete } ou { d }
  function rayon(S, x, y, z, dx, dy, dz, portee, marge) {
    let best = { d: portee, b: null, tete: false };
    for (const s of S.map.solides) {
      const px = s[0] - x,
        pz = s[1] - z,
        h = hypot(dx, dz) || 1e-6,
        t = (px * dx + pz * dz) / h,
        q = s[2] * 0.85,
        l2 = px * px + pz * pz - t * t;
      if (t <= 0 || l2 > q * q) continue;
      const d = (t - Math.sqrt(q * q - l2)) / h;
      if (d > 0 && d < best.d && y + dy * d < S.map.haut(s[0], s[1]) + s[2] * 1.3) best = { d, b: null, tete: false };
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
    if (j.cd > 0 || j.mort > 0 || S.phase === 'fin') return false;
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
      if (K.fige) e.fige = max(e.fige, K.fige * (e.k === 'boss' ? 0.35 : 1));
      if (K.pousse && e.k !== 'boss') {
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
    if (S.j.minerai < T.prix) non('Il manque ' + (T.prix - S.j.minerai) + ' minerais');
    if (hypot(r.x, r.z) > B.zone) non('Trop loin de la base');
    if (!r.place) {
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
    S.j.minerai -= T.prix;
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
      cap: 0,
      mur: 20
    };
    S.bats.push(b);
    S.evt.push({ e: 'pose', b });
    r.b = b;
    return r;
  }
  // réparer ce qu'on regarde : 1 minerai rend 30 points de vie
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
  function repare(S) {
    const b = batVise(S);
    if (!b || b.vie >= b.max || S.j.minerai < 1 || S.j.cd > 0) return false;
    S.j.cd = 0.35;
    S.j.minerai--;
    b.vie = min(b.max, b.vie + 30);
    S.evt.push({ e: 'repare', b });
    return true;
  }
  function abime(S, b, n, e) {
    b.vie -= n;
    b.flash = 0.15;
    S.evt.push({ e: 'mord', b, de: e });
    if (b.vie > 0) return;
    S.bats = S.bats.filter(o => o !== b);
    S.evt.push({ e: 'casse', b });
    if (b === S.abri) fin(S, false);
  }

  // ---- les bêtes
  function meute(S, dt) {
    const j = S.j;
    for (const e of S.betes) {
      if (e.mort) continue;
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
        voit = j.mort <= 0 && dj < (e.nuit ? 9 : e.colere > 0 ? 34 : B.aveugle);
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
        e.ter += ((presMur && !(c && d - c.r - T.r < T.a) ? 1 : 0) - e.ter) * min(1, dt * 5);
        // frapper : un élan de 0,35 s qu'on voit venir
        const aPortee = c && c.moi && d - 0.4 - T.r <= T.a && (T.vole || Math.abs(j.y - sol(S, e.x, e.z)) < 1.6 + T.r);
        if (e.arme > 0) {
          e.arme -= dt;
          if (e.arme <= 0) {
            e.cd = T.cd;
            if (e.vis === 'moi') {
              if (hypot(j.x - e.x, j.z - e.z) - 0.4 - T.r <= T.a * 1.25) blesse(S, T.d * S.kD, e);
            } else if (e.vis && e.vis.vie > 0) abime(S, e.vis, T.d * S.kD, e);
          }
        } else if (e.cd <= 0 && (aPortee || bat)) {
          e.arme = e.k === 'boss' ? 0.7 : 0.35;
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
      if (b.type !== 'tourelle') continue;
      b.cd -= dt;
      let m = null,
        dm = 24;
      for (const e of S.betes) {
        const d = hypot(e.x - b.x, e.z - b.z);
        if (d < dm && e.ter < 0.5 && (e.nuit || e.colere > 0 || d < 16)) {
          dm = d;
          m = e;
        }
      }
      if (!m) continue;
      const q = atan2(m.x - b.x, m.z - b.z) - b.cap;
      b.cap += atan2(sin(q), cos(q)) * min(1, dt * 7);
      if (b.cd > 0 || Math.abs(atan2(sin(q), cos(q))) > 0.3) continue;
      b.cd = 0.95;
      const n = 24;
      m.vie -= n;
      m.flash = 0.12;
      S.evt.push({ e: 'canon', b, m });
      if (m.vie <= 0) tombe(S, m, false);
    }
  }

  // ---- le jour, la nuit
  function nuit(S) {
    if (S.phase !== 'jour') return;
    S.phase = 'nuit';
    S.attente = 4;
    S.evt.push({ e: 'nuit' });
  }
  function vague(S) {
    S.num++;
    S.vt = 0;
    const V = VAGUES[S.num - 1],
      a0 = S.rnd() * 6.28;
    let i = 0;
    for (const k in V)
      for (let n = 0; n < V[k]; n++) {
        // deux côtés à la fois, le boss au milieu du premier
        const a = a0 + (i % 2 ? 2.2 : 0) + (k === 'boss' ? 0 : (S.rnd() - 0.5) * 0.9),
          r = 38 + S.rnd() * 8;
        bete(S, k, sin(a) * r, cos(a) * r, true);
        i++;
      }
    S.evt.push({ e: 'vague', n: S.num, boss: !!V.boss, a: a0 });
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
    for (const f of S.filons)
      if (!f.n && (f.t -= dt) <= 0) {
        f.n = B.coups;
        S.evt.push({ e: 'repousse', f });
      }
    while (S.but < BUTS.length - 1 && BUTS[S.but].ok(S)) {
      S.but++;
      S.evt.push({ e: 'but', n: S.but });
    }
    if (S.phase === 'jour') {
      S.heure += dt;
      if (S.heure >= B.jour) nuit(S);
      return;
    }
    S.vt += dt;
    const reste = S.betes.filter(e => e.nuit).length;
    if (S.attente > 0) {
      S.attente -= dt;
      if (S.attente <= 0) vague(S);
    } else if (!reste || (S.vt > B.vagueMax && S.num < VAGUES.length)) {
      S.vague = S.num;
      S.evt.push({ e: 'repoussee', n: S.num });
      if (S.num >= VAGUES.length) fin(S, true);
      else S.attente = reste ? 0.1 : B.calme;
    }
  }
  return {
    B,
    ARMES,
    KITS,
    BATS,
    BETES,
    VAGUES,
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
    nuit,
    trous,
    filonVise,
    rayon,
    direction,
    sol,
    vieMax,
    bete,
    blesse,
    estMur
  };
})();
if (typeof module !== 'undefined') module.exports = REGLES;
