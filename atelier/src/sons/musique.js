// [sons/musique.js] La musique (île vivante, déc. 2026), composée en code comme les bruitages : aucun fichier à télécharger. MUSIQUE.
// Le style choisi par Frédéric après écoute (claude/prompt-ile-vivante.md, extraits A et B) : PAISIBLE sur l'île (harpe en arpèges, nappe douce, ≈ 72 bpm) ;
// AVENTURE dans les jeux (batterie, basse, luth et mélodie, ≈ 110 bpm), un thème par jeu avec son caractère : L'Île des Cinq héroïque (la mineur, 112 bpm), Dernier Toit tendu (ré mineur, 100 bpm, cuivres).
// Elle MONTE pendant les combats (MUSIQUE.combat(vrai) : vagues de L'Île, jour de horde de Dernier Toit) : batterie pleine, basse en croches, cuivres, mélodie à chaque tour ; elle redescend entre deux.
// Un morceau = 8 mesures qui bouclent sans coupure (l'horloge du son place chaque mesure juste après la précédente) ; d'un morceau à l'autre, fondu de 1,6 s (île → partie → île).
// Les jeux tournent dans un cadre : c'est le lobby qui joue leur musique (lobby/ile.js, lobby/toit.js déclarent leur thème ; le jeu dit seulement « combat » ou non, message `musique`).
// Son propre AudioContext (le son des bruitages est suspendu pendant une partie, la musique non). Sur iPhone il ne démarre qu'après un premier toucher, comme SND.
// Réglage « Musique : oui / non » (save.mus : faux = non, absent = oui), séparé du Son : couper la musique garde les bruitages, et l'inverse.
// window.__nomus : pas de musique (les pages de test la coupent par défaut). MUSIQUE.rendre(id, combat, secondes) : le morceau rendu hors ligne (tests, écoute).
const MUSIQUE = (() => {
  const Ctx = () => window.AudioContext || window.webkitAudioContext;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  // ---- les morceaux : 8 mesures de 4 temps. acc = [basse, [accord]] par mesure ; mel = [note, temps, durée] sur les 32 temps
  const M = {
    // l'île : paisible, ré majeur (D, Bm, G, A, D, Bm, Em, A)
    ile: {
      bpm: 72,
      style: 'paisible',
      acc: [
        [50, [62, 66, 69]],
        [47, [59, 62, 66]],
        [43, [55, 59, 62]],
        [45, [57, 61, 64]],
        [50, [62, 66, 69]],
        [47, [59, 62, 66]],
        [52, [55, 59, 64]],
        [45, [57, 61, 64]]
      ],
      mel: [
        [74, 0, 1.5],
        [76, 1.5, 0.5],
        [78, 2, 2],
        [76, 4, 1],
        [74, 5, 1],
        [73, 6, 2],
        [71, 8, 1.5],
        [74, 9.5, 0.5],
        [79, 10, 2],
        [78, 12, 1],
        [76, 13, 1],
        [73, 14, 2],
        [78, 16, 1],
        [81, 17, 1],
        [78, 18, 1],
        [76, 19, 1],
        [74, 20, 2],
        [71, 22, 2],
        [67, 24, 1],
        [71, 25, 1],
        [76, 26, 2],
        [73, 28, 1],
        [76, 29, 0.5],
        [74, 29.5, 0.5],
        [73, 30, 2]
      ]
    },
    // (nouveau rendu, étape 8) la nuit sur l'île d'essai : plus lente, ré mineur (Dm, Bb, F, C, Dm, Gm, Bb, A), peu de notes
    ilenuit: {
      bpm: 54,
      style: 'paisible',
      acc: [
        [50, [62, 65, 69]],
        [46, [58, 62, 65]],
        [41, [53, 57, 60]],
        [48, [55, 60, 64]],
        [50, [62, 65, 69]],
        [43, [55, 58, 62]],
        [46, [58, 62, 65]],
        [45, [57, 61, 64]]
      ],
      mel: [
        [69, 0, 2],
        [72, 2, 2],
        [74, 4, 3],
        [72, 8, 2],
        [69, 10, 2],
        [65, 12, 3],
        [67, 16, 2],
        [69, 18, 2],
        [70, 20, 3],
        [69, 24, 2],
        [65, 26, 2],
        [64, 28, 4]
      ]
    },
    // (le livre, lot 1) la fête du village : une gigue vive en sol majeur (G, C, G, D, Em, C, D, G), luth en tête (lobby/vie-fete.js)
    fete: {
      bpm: 132,
      style: 'aventure',
      lead: 'luth',
      acc: [
        [43, [55, 59, 62]],
        [48, [55, 60, 64]],
        [43, [55, 59, 62]],
        [50, [57, 62, 66]],
        [40, [55, 59, 64]],
        [48, [55, 60, 64]],
        [50, [57, 62, 66]],
        [43, [55, 59, 62]]
      ],
      mel: [
        [79, 0, 0.5],
        [83, 0.5, 0.5],
        [86, 1, 1],
        [83, 2, 0.5],
        [79, 2.5, 0.5],
        [83, 3, 1],
        [84, 4, 0.5],
        [88, 4.5, 0.5],
        [91, 5, 1],
        [88, 6, 0.5],
        [84, 6.5, 0.5],
        [86, 7, 1],
        [83, 8, 0.5],
        [86, 8.5, 0.5],
        [91, 9, 1],
        [86, 10, 0.5],
        [83, 10.5, 0.5],
        [79, 11, 1],
        [81, 12, 0.5],
        [86, 12.5, 0.5],
        [90, 13, 1],
        [86, 14, 1],
        [81, 15, 1],
        [79, 16, 0.5],
        [83, 16.5, 0.5],
        [88, 17, 1],
        [91, 18, 0.5],
        [88, 18.5, 0.5],
        [83, 19, 1],
        [84, 20, 0.5],
        [88, 20.5, 0.5],
        [91, 21, 1],
        [88, 22, 0.5],
        [86, 22.5, 0.5],
        [84, 23, 1],
        [86, 24, 0.5],
        [90, 24.5, 0.5],
        [93, 25, 1],
        [90, 26, 0.5],
        [86, 26.5, 0.5],
        [81, 27, 1],
        [79, 28, 0.5],
        [83, 28.5, 0.5],
        [86, 29, 0.5],
        [83, 29.5, 0.5],
        [79, 30, 2]
      ]
    },
    // L'Île des Cinq : héroïque, la mineur (Am, F, C, G, Am, F, G, E), luth en tête
    ile5: {
      bpm: 112,
      style: 'aventure',
      lead: 'luth',
      acc: [
        [45, [57, 60, 64]],
        [41, [57, 60, 65]],
        [48, [55, 60, 64]],
        [43, [55, 59, 62]],
        [45, [57, 60, 64]],
        [41, [57, 60, 65]],
        [43, [55, 59, 62]],
        [40, [56, 59, 64]]
      ],
      mel: [
        [76, 0, 1],
        [72, 1, 0.5],
        [76, 1.5, 0.5],
        [81, 2, 1.5],
        [79, 3.5, 0.5],
        [77, 4, 1],
        [76, 5, 0.5],
        [74, 5.5, 0.5],
        [72, 6, 2],
        [72, 8, 0.5],
        [74, 8.5, 0.5],
        [76, 9, 1],
        [79, 10, 1],
        [84, 11, 1],
        [83, 12, 1.5],
        [81, 13.5, 0.5],
        [79, 14, 2],
        [81, 16, 1],
        [76, 17, 1],
        [81, 18, 0.5],
        [83, 18.5, 0.5],
        [84, 19, 1],
        [84, 20, 1],
        [83, 21, 0.5],
        [81, 21.5, 0.5],
        [77, 22, 2],
        [79, 24, 1],
        [83, 25, 1],
        [86, 26, 1],
        [83, 27, 1],
        [80, 28, 1],
        [83, 29, 1],
        [88, 30, 1.5],
        [86, 31.5, 0.5]
      ]
    },
    // (V19.21) l'île grandit : une fanfare, ré majeur (D, G, A, D, Bm, G, A, D), cuivres, tout le monde joue (MUSIQUE.combat(vrai))
    montee: {
      bpm: 96,
      style: 'aventure',
      lead: 'cuivre',
      acc: [
        [50, [62, 66, 69]],
        [43, [59, 62, 67]],
        [45, [61, 64, 69]],
        [50, [62, 66, 69]],
        [47, [59, 62, 66]],
        [43, [59, 62, 67]],
        [45, [61, 64, 67]],
        [50, [62, 66, 69]]
      ],
      mel: [
        [74, 0, 1],
        [78, 1, 1],
        [81, 2, 2],
        [79, 4, 1],
        [78, 5, 0.5],
        [79, 5.5, 0.5],
        [83, 6, 2],
        [81, 8, 1],
        [76, 9, 1],
        [81, 10, 1],
        [85, 11, 1],
        [86, 12, 3],
        [81, 15, 1],
        [83, 16, 1.5],
        [81, 17.5, 0.5],
        [78, 18, 2],
        [79, 20, 1],
        [83, 21, 1],
        [86, 22, 2],
        [85, 24, 1],
        [83, 25, 0.5],
        [81, 25.5, 0.5],
        [85, 26, 1],
        [88, 27, 1],
        [86, 28, 4]
      ]
    },
    // Dernier Toit : tendu, ré mineur (Dm, Dm, B♭, A, Dm, Gm, B♭, A), un pouls grave qui ne s'arrête pas, cuivres en tête
    toit: {
      bpm: 100,
      style: 'aventure',
      lead: 'cuivre',
      pouls: true,
      acc: [
        [38, [57, 62, 65]],
        [38, [57, 62, 65]],
        [46, [58, 62, 65]],
        [45, [57, 61, 64]],
        [38, [57, 62, 65]],
        [43, [58, 62, 67]],
        [46, [58, 62, 65]],
        [45, [57, 61, 64]]
      ],
      mel: [
        [74, 0, 1.5],
        [77, 1.5, 0.5],
        [76, 2, 1],
        [74, 3, 1],
        [73, 4, 2],
        [69, 6, 2],
        [74, 8, 1],
        [77, 9, 1],
        [82, 10, 1.5],
        [81, 11.5, 0.5],
        [79, 12, 1],
        [76, 13, 1],
        [73, 14, 2],
        [81, 16, 1],
        [77, 17, 0.5],
        [81, 17.5, 0.5],
        [86, 18, 2],
        [82, 20, 1.5],
        [81, 21.5, 0.5],
        [79, 22, 2],
        [77, 24, 1],
        [74, 25, 1],
        [70, 26, 1],
        [74, 27, 1],
        [73, 28, 1.5],
        [76, 29.5, 0.5],
        [81, 30, 1],
        [73, 31, 1]
      ]
    }
  };
  // ---- l'état
  let R = null, // la chaîne de sortie du contexte en direct : { ac, out, echo, bruit }
    on = typeof save === 'object' && save.mus !== false,
    voulu = 'ile',
    fort = false,
    tm = 0,
    nNotes = 0;
  // (15/12) le volume choisi, 0 à 100 (save.musV ; absent = 70 : la musique d'avant était trop forte)
  const volP = () => (typeof save === 'object' && Number.isFinite(save.musV) ? save.musV : 70),
    volK = () => volP() / 100;
  const V = []; // les morceaux qui jouent : { id, S, g (fondu), gc (couche du combat), w (envoi vers l'écho), bar, t (début de la mesure suivante), stop }
  // la sortie d'un contexte (en direct ou hors ligne) : volume général, compresseur, écho filtré (la « salle »), un bruit pour la batterie
  function monter(ac, k) {
    const out = ac.createGain(),
      cp = ac.createDynamicsCompressor(),
      d = ac.createDelay(1),
      fb = ac.createGain(),
      lp = ac.createBiquadFilter(),
      wet = ac.createGain(),
      echo = ac.createGain(),
      bruit = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate),
      b = bruit.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    out.gain.value = 0.32 * (k === undefined ? volK() : k); // (15/12) × le volume choisi (barre « Musique » de la carte) ; hors ligne (mesures) : 1
    out.connect(cp);
    cp.connect(ac.destination);
    d.delayTime.value = 0.29;
    fb.gain.value = 0.3;
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    wet.gain.value = 0.55;
    echo.connect(d);
    d.connect(lp);
    lp.connect(fb);
    fb.connect(d);
    lp.connect(wet);
    wet.connect(out);
    return { ac, out, echo, bruit };
  }
  // ---- les instruments (X : la sortie ; v : le morceau, pour l'écho)
  const env = (g, t, vol, a, fin) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, fin);
  };
  // corde pincée (harpe, luth, basse de harpe) : triangle + octave, filtre qui se ferme ; clair = ouverture du filtre
  function pince(X, v, t, n, dur, vol, dest, wet, clair) {
    const ac = X.ac,
      o = ac.createOscillator(),
      o2 = ac.createOscillator(),
      fl = ac.createBiquadFilter(),
      g = ac.createGain(),
      f = hz(n);
    o.type = 'triangle';
    o.frequency.value = f;
    o2.type = 'sine';
    o2.frequency.value = f * 2;
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(Math.min(9000, f * (clair || 6)), t);
    fl.frequency.exponentialRampToValueAtTime(Math.max(180, f * 1.4), t + dur * 0.7);
    env(g, t, vol, 0.005, t + dur);
    o.connect(fl);
    o2.connect(fl);
    fl.connect(g);
    g.connect(dest);
    if (wet) g.connect(v.w);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.05);
    o2.stop(t + dur + 0.05);
    nNotes++;
  }
  // nappe : scies désaccordées, filtre doux, attaque lente
  function nappe(X, v, t, ns, dur, vol, dest) {
    const ac = X.ac,
      fl = ac.createBiquadFilter(),
      g = ac.createGain();
    fl.type = 'lowpass';
    fl.frequency.value = 850;
    fl.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.9, dur * 0.35));
    g.gain.setValueAtTime(vol, t + dur - 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.7);
    fl.connect(g);
    g.connect(dest);
    for (const n of ns)
      for (const dt of [-7, 7]) {
        const o = ac.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz(n);
        o.detune.value = dt;
        o.connect(fl);
        o.start(t);
        o.stop(t + dur + 0.8);
      }
    nNotes++;
  }
  function basse(X, t, n, dur, vol, dest) {
    const ac = X.ac,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'triangle';
    o.frequency.value = hz(n);
    env(g, t, vol, 0.01, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.05);
    nNotes++;
  }
  // cuivres : deux scies, le filtre s'ouvre puis se referme (Dernier Toit en tête, et les accords « stab » du combat)
  function cuivre(X, t, ns, dur, vol, dest) {
    const ac = X.ac,
      fl = ac.createBiquadFilter(),
      g = ac.createGain();
    fl.type = 'lowpass';
    fl.Q.value = 1.2;
    fl.frequency.setValueAtTime(380, t);
    fl.frequency.exponentialRampToValueAtTime(2300, t + 0.06);
    fl.frequency.exponentialRampToValueAtTime(700, t + dur);
    env(g, t, vol, 0.03, t + dur + 0.08);
    fl.connect(g);
    g.connect(dest);
    for (const n of ns)
      for (const dt of [-8, 8]) {
        const o = ac.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = hz(n);
        o.detune.value = dt;
        o.connect(fl);
        o.start(t);
        o.stop(t + dur + 0.15);
      }
    nNotes++;
  }
  function grosse(X, t, vol, dest, f0, f1) {
    const ac = X.ac,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0 || 140, t);
    o.frequency.exponentialRampToValueAtTime(f1 || 44, t + 0.13);
    env(g, t, vol, 0.004, t + 0.32);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + 0.36);
    nNotes++;
  }
  function souffle(X, t, vol, dest, type, f, dur, q) {
    const ac = X.ac,
      s = ac.createBufferSource(),
      fl = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = X.bruit;
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q || 0.7;
    env(g, t, vol, 0.002, t + dur);
    s.connect(fl);
    fl.connect(g);
    g.connect(dest);
    s.start(t, Math.random() * 0.3, dur + 0.05);
    nNotes++;
  }
  const charley = (X, t, vol, dest) => souffle(X, t, vol, dest, 'highpass', 7000, 0.05);
  function caisse(X, t, vol, dest) {
    souffle(X, t, vol, dest, 'bandpass', 1900, 0.17, 0.8);
    basse(X, t, 55, 0.09, vol * 0.6, dest);
  }
  // ---- une mesure du morceau v, qui commence à l'heure t
  function mesure(X, v, bar, t) {
    const S = v.S,
      b = bar % 8,
      tour = Math.floor(bar / 8),
      bt = 60 / S.bpm,
      [rac, ch] = S.acc[b],
      combat = fort || v.gc.gain.value > 0.02,
      mel = S.mel.filter(m => m[1] >= b * 4 && m[1] < b * 4 + 4);
    if (S.style === 'paisible') {
      nappe(X, v, t, ch, 4 * bt, 0.045, v.g);
      pince(X, v, t, rac, 3.2, 0.2, v.g, true, 4);
      const arp = [ch[0], ch[2], ch[1] + 12, ch[2], ch[0] + 12, ch[2], ch[1] + 12, ch[2]];
      arp.forEach((n, i) => pince(X, v, t + (i * bt) / 2, n + 12, 1.5, 0.05, v.g, true, 3)); // (15/12) adoucie : 0,075 et clarté 5 avant
      // la mélodie un tour sur deux ; l'autre tour, ses notes longues une octave plus bas (la harpe « répond »)
      for (const [n, at, d] of mel)
        if (tour % 2 === 0) pince(X, v, t + (at - b * 4) * bt, n, d * bt + 0.9, 0.11, v.g, true, 6);
        else if (d >= 2) pince(X, v, t + (at - b * 4) * bt, n - 12, d * bt + 1.2, 0.09, v.g, true, 5);
      return;
    }
    // AVENTURE — ce qui joue toujours : nappe, basse, luth (ou pouls grave), grosse caisse légère, charleston doux
    nappe(X, v, t, ch, 4 * bt, 0.035, v.g);
    for (const k of [0, 2]) basse(X, t + k * bt, rac + 12, bt * 1.6, 0.15, v.g);
    if (S.pouls) for (let i = 0; i < 8; i++) pince(X, v, t + (i * bt) / 2, rac + 12, 0.14, 0.11, v.g, false, 3);
    else [ch[0], ch[2], ch[1] + 12, ch[2]].forEach((n, i) => pince(X, v, t + i * bt, n + 12, 0.9, 0.075, v.g, true, 8));
    grosse(X, t, 0.26, v.g);
    for (let i = 0; i < 4; i++) charley(X, t + (i + 0.5) * bt, S.pouls ? 0.05 : 0.03, v.g);
    const lead = (n, at, d, vol, dest) =>
      S.lead === 'cuivre'
        ? cuivre(X, t + (at - b * 4) * bt, [n], d * bt * 0.92, vol * 0.55, dest)
        : pince(X, v, t + (at - b * 4) * bt, n, d * bt + 0.4, vol, dest, true, 9);
    if (tour % 2 === 0) for (const [n, at, d] of mel) lead(n, at, d, 0.1, v.g);
    if (!combat) return;
    // LE COMBAT (dans la couche gc, qui monte et descend en fondu) : batterie pleine, basse en croches, accords de cuivres, la mélodie à chaque tour (doublée plus bas)
    const C = v.gc;
    for (const k of [0, 1.5, 2, 2.75]) grosse(X, t + k * bt, 0.42, C);
    for (const k of [1, 3]) caisse(X, t + k * bt, 0.22, C);
    for (let i = 0; i < 8; i++) charley(X, t + (i * bt) / 2, i % 2 ? 0.07 : 0.045, C);
    for (let i = 0; i < 8; i++) basse(X, t + (i * bt) / 2, rac + (i % 4 === 3 ? 19 : 12), bt * 0.42, 0.13, C);
    cuivre(X, t, ch, bt * 0.45, 0.05, C);
    cuivre(X, t + 2.5 * bt, ch, bt * 0.3, 0.04, C);
    if (b === 7) for (const k of [3, 3.25, 3.5, 3.75]) grosse(X, t + k * bt, 0.3, C, 200 - k * 25, 90);
    if (tour % 2 === 1) for (const [n, at, d] of mel) lead(n, at, d, 0.1, C);
    for (const [n, at, d] of mel) cuivre(X, t + (at - b * 4) * bt, [n - 12], d * bt * 0.9, 0.028, C);
  }
  // un morceau qui démarre (fondu d'entrée)
  function voix(X, id, t0, fondu) {
    const ac = X.ac,
      g = ac.createGain(),
      gc = ac.createGain(),
      w = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(1, t0 + (fondu || 1.6));
    gc.gain.value = fort ? 1 : 0;
    w.gain.value = 1;
    gc.connect(g);
    g.connect(X.out);
    w.connect(X.echo);
    return { id, S: M[id], g, gc, w, bar: 0, t: t0 + 0.05, stop: 0 };
  }
  function arreter(v, now) {
    if (v.stop) return;
    v.stop = now + 1.7;
    for (const n of [v.g, v.w]) {
      n.gain.cancelScheduledValues(now);
      n.gain.setValueAtTime(Math.max(0.0001, n.gain.value), now);
      n.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
    }
  }
  // ---- l'horloge : toutes les 110 ms, les mesures qui commencent dans moins d'une demi-seconde sont placées (en un bloc, juste après la précédente : la boucle ne s'entend pas)
  function tick() {
    if (!R || R.ac.state !== 'running') return;
    const now = R.ac.currentTime;
    for (const v of V.slice()) {
      if (v.stop && now > v.stop) {
        try {
          v.g.disconnect();
          v.w.disconnect();
        } catch (_) {}
        V.splice(V.indexOf(v), 1);
        continue;
      }
      if (v.stop) continue;
      if (v.t < now) v.t = now + 0.05; // après une pause : on repart, sans rattraper
      while (v.t < now + 0.5) {
        mesure(R, v, v.bar, v.t);
        v.t += (4 * 60) / v.S.bpm;
        v.bar++;
      }
    }
  }
  // le morceau voulu joue (et lui seul) : appelée à chaque changement
  function regle() {
    if (!R) return;
    const now = R.ac.currentTime,
      id = on ? voulu : null;
    for (const v of V) if (!v.stop && v.id !== id) arreter(v, now);
    if (id && M[id] && !V.some(v => !v.stop && v.id === id)) V.push(voix(R, id, now));
    for (const v of V)
      if (!v.stop) {
        v.gc.gain.cancelScheduledValues(now);
        v.gc.gain.setValueAtTime(v.gc.gain.value, now);
        v.gc.gain.linearRampToValueAtTime(fort ? 1 : 0, now + (fort ? 2.2 : 3.5));
      }
  }
  function boot() {
    if (R || !on || window.__nomus) return;
    const C = Ctx();
    if (!C) return;
    let ac;
    try {
      ac = new C();
    } catch (_) {
      return;
    }
    R = monter(ac);
    tm = setInterval(tick, 110);
    regle();
  }
  function resume() {
    boot();
    if (R && on && !document.hidden && R.ac.state !== 'running') R.ac.resume().catch(() => {});
  }
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click'])
    window.addEventListener(k, resume, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!R) return;
    if (document.hidden) R.ac.suspend();
    else if (on) R.ac.resume().catch(() => {});
  });
  return {
    // (15/12) vol() : le volume (0 à 100) ; vol(v) : le change tout de suite
    vol(v) {
      if (v === undefined) return volP();
      if (R && R.out) R.out.gain.setTargetAtTime(0.32 * volK(), R.ac.currentTime, 0.05);
      return volP();
    },
    // le morceau : 'ile' (l'île), 'ile5' (L'Île des Cinq), 'toit' (Dernier Toit), ou null (rien)
    jouer(id) {
      voulu = id && M[id] ? id : null;
      if (voulu !== 'ile5' && voulu !== 'toit' && voulu !== 'montee') fort = false;
      regle();
    },
    // le combat : la musique monte (vrai) ou redescend (faux)
    combat(v) {
      v = !!v;
      if (v === fort) return;
      fort = v;
      regle();
    },
    // le réglage « Musique » (oui / non) : non = plus rien (les bruitages ne changent pas)
    set(v) {
      on = !!v;
      if (!on) {
        if (R) {
          for (const x of V) arreter(x, R.ac.currentTime);
          setTimeout(() => {
            if (!on && R && !V.length) R.ac.suspend();
          }, 1900);
        }
      } else {
        resume();
        regle();
      }
    },
    resume,
    morceaux: Object.keys(M),
    // pour les tests : ce qui joue
    etat: () => ({
      on,
      voulu,
      combat: fort,
      ctx: R ? R.ac.state : 'aucun',
      joue: V.filter(v => !v.stop).map(v => v.id),
      fondus: V.filter(v => v.stop).map(v => v.id),
      couche: V.length ? Math.round(V[V.length - 1].gc.gain.value * 100) / 100 : 0,
      notes: nNotes
    }),
    // le morceau rendu hors ligne (tests, écoute) : rend une promesse d'AudioBuffer (mono, 22 050 Hz)
    rendre(id, combat, sec) {
      const O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!O || !M[id]) return Promise.resolve(null);
      const ac = new O(1, Math.ceil(22050 * (sec || 10)), 22050),
        X = monter(ac, 1),
        f0 = fort;
      fort = !!combat;
      const v = voix(X, id, 0, 0.05);
      for (let t = v.t; t < (sec || 10); t += (4 * 60) / v.S.bpm) mesure(X, v, v.bar++, t);
      fort = f0;
      return ac.startRendering();
    }
  };
})();
