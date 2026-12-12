// [sons/sound.js] Les sons du lobby : un fond sonore et quelques bruitages, tous fabriqués à la volée par le navigateur (aucun fichier son).

const SND = (() => {
  let ac = null,
    out = null,
    nb = null,
    on = save.snd !== false,
    busy = 0,
    held = false;
  const last = {};
  const ok = (k, ms) => {
    const t = performance.now();
    if (t - (last[k] || 0) < ms) return false;
    last[k] = t;
    return true;
  };
  function boot() {
    if (ac || !on) return;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try {
      ac = new A();
    } catch (_) {
      ac = null;
      return;
    }
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {} // iPhone : joue aussi quand le bouton « silencieux » est mis, si le navigateur le permet
    out = ac.createGain();
    out.gain.value = 0.55;
    const cp = ac.createDynamicsCompressor();
    out.connect(cp);
    cp.connect(ac.destination);
    nb = ac.createBuffer(1, Math.floor(ac.sampleRate * 1.5), ac.sampleRate);
    const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // fond sonore : le ressac (bruit grave qui enfle et retombe) et un filet de vent
    for (const q of [
      ['lowpass', 420, 0.05, 0.03, 0.11],
      ['bandpass', 800, 0.012, 0.008, 0.07]
    ]) {
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        g = ac.createGain(),
        l = ac.createOscillator(),
        lg = ac.createGain();
      s.buffer = nb;
      s.loop = true;
      f.type = q[0];
      f.frequency.value = q[1];
      g.gain.value = q[2];
      l.frequency.value = q[4];
      lg.gain.value = q[3];
      l.connect(lg);
      lg.connect(g.gain);
      s.connect(f);
      f.connect(g);
      g.connect(out);
      s.start();
      l.start();
    }
  }
  function resume() {
    if (held) return;
    boot();
    if (ac && on && ac.state !== 'running') ac.resume().catch(() => {});
  }
  function hold(v) {
    held = !!v;
    if (!ac) return;
    if (held) ac.suspend();
    else if (on && !document.hidden) ac.resume().catch(() => {});
  }
  const env = (g, t, vol, a, dur) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };
  // une note : la hauteur glisse de f0 à f1. o : {d: retard, a: attaque, lp: filtre passe-bas}
  function tone(type, f0, f1, dur, vol, o) {
    o = o || {};
    const t = ac.currentTime + (o.d || 0),
      os = ac.createOscillator(),
      g = ac.createGain();
    os.type = type;
    os.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) os.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, vol, o.a || 0.006, dur);
    let n = os;
    if (o.lp) {
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = o.lp;
      os.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(out);
    busy++;
    os.onended = () => busy--;
    os.start(t);
    os.stop(t + dur + 0.05);
  }
  // un souffle : bruit filtré dont le filtre glisse de f0 à f1
  function noise(dur, vol, type, f0, f1, o) {
    o = o || {};
    const t = ac.currentTime + (o.d || 0),
      s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    s.buffer = nb;
    f.type = type;
    f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, vol, o.a || 0.004, dur);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    busy++;
    s.onended = () => busy--;
    s.start(t, Math.random() * 0.6, dur + 0.05);
  }
  const arp = (fs, gap, dur, vol, type) =>
    fs.forEach((f, i) => tone(type || 'triangle', f, f, dur, vol, { d: i * gap }));
  const S = {
    coin() {
      if (ok('coin', 80)) {
        tone('sine', 1320, 1320, 0.07, 0.07);
        tone('sine', 1980, 1980, 0.14, 0.06, { d: 0.05 });
      }
    },
    place() {
      tone('sine', 200, 120, 0.13, 0.35);
      noise(0.09, 0.2, 'lowpass', 1500, 500);
      tone('triangle', 660, 660, 0.14, 0.1, { d: 0.08 });
    },
    pure() {
      arp([523, 659, 784, 1047, 1319], 0.07, 0.4, 0.15);
      noise(0.6, 0.08, 'highpass', 5000, 9000);
    },
    clear() {
      arp([523, 659, 784, 1047], 0.09, 0.3, 0.14);
    },
    // V15.4 : le tir et les compétences au lobby (les sons de L'Île des Cinq, un peu moins forts) ; w : l'arme
    shot(w) {
      const k = 0.55;
      if (w === 'pistolet') {
        noise(0.05, 0.3 * k, 'lowpass', 5200, 1400);
        tone('square', 260, 90, 0.06, 0.14 * k, { lp: 1800 });
        noise(0.02, 0.12 * k, 'highpass', 6000);
      } else if (w === 'assaut') {
        noise(0.045, 0.24 * k, 'lowpass', 3800, 1100);
        tone('square', 150, 70, 0.05, 0.11 * k, { lp: 1300 });
      } else if (w === 'sniper') {
        noise(0.32, 0.42 * k, 'lowpass', 2600, 160);
        tone('sine', 90, 32, 0.4, 0.42 * k);
        noise(0.04, 0.16 * k, 'highpass', 4200);
      } else if (w === 'pompe') {
        noise(0.16, 0.44 * k, 'lowpass', 3200, 320);
        tone('sine', 78, 30, 0.32, 0.48 * k);
        noise(0.035, 0.15 * k, 'highpass', 3800);
      } else if (w === 'lance') {
        if (ok('flm', 70)) noise(0.12, 0.16, 'bandpass', 520, 900, { q: 0.55, a: 0.02 });
      } else {
        noise(0.07, 0.32 * k, 'lowpass', 4200, 900);
        tone('square', 180, 60, 0.08, 0.16 * k, { lp: 1400 });
        noise(0.025, 0.12 * k, 'highpass', 5000);
      }
    },
    // (le livre, lot 1) le sifflet d'un garde de nuit (lobby/vie-coups.js)
    sifflet() {
      if (!ok('sifflet', 500)) return;
      tone('sine', 2300, 2700, 0.14, 0.2);
      tone('sine', 2700, 2500, 0.34, 0.2, { d: 0.16 });
    },
    hit() {
      if (ok('hit', 45)) noise(0.035, 0.1, 'bandpass', 2600, 0, { q: 1.5 });
    },
    crit() {
      tone('triangle', 1400, 2200, 0.11, 0.16);
      tone('sine', 2640, 2640, 0.2, 0.09, { d: 0.04 });
    },
    boom(r) {
      if (!ok('boom', 70)) return;
      const k = Math.min(1, 0.4 + (+r || 2) * 0.12);
      noise(0.32, 0.36 * k, 'lowpass', 1300, 200);
      tone('sine', 95, 40, 0.25, 0.3 * k);
    },
    quake() {
      noise(1.3, 0.6, 'lowpass', 220, 50);
      tone('sine', 62, 28, 1, 0.6);
    },
    fire() {
      noise(0.5, 0.4, 'lowpass', 1600, 200);
      tone('sine', 120, 40, 0.4, 0.4);
      noise(0.3, 0.12, 'bandpass', 900, 3000, { q: 0.6 });
    },
    water() {
      noise(0.8, 0.35, 'bandpass', 300, 2200, { q: 0.7, a: 0.08 });
      noise(0.5, 0.2, 'lowpass', 900, 300, { d: 0.25 });
    },
    thunder() {
      if (!ok('th', 90)) return;
      noise(0.08, 0.5, 'highpass', 2500);
      noise(0.7, 0.45, 'lowpass', 2500, 120, { d: 0.03 });
    },
    zap() {
      if (ok('zap', 60)) tone('sawtooth', 1900, 320, 0.13, 0.13, { lp: 3500 });
    },
    wood() {
      tone('triangle', 170, 330, 0.26, 0.22);
      noise(0.2, 0.12, 'bandpass', 600, 1400, { q: 1.2 });
    },
    shift() {
      tone('sine', 180, 760, 0.7, 0.25, { a: 0.1 });
      tone('sine', 270, 1140, 0.7, 0.14, { a: 0.1 });
    },
    pierce() {
      noise(0.5, 0.4, 'bandpass', 4000, 800, { q: 0.9 });
      tone('sawtooth', 2400, 300, 0.45, 0.14, { lp: 4000 });
    },
    stone() {
      if (!ok('st', 60)) return;
      tone('sine', 140, 60, 0.16, 0.4);
      noise(0.14, 0.3, 'lowpass', 700, 200);
    },
    win() {
      arp([523, 659, 784, 1047, 1319, 1568], 0.12, 0.6, 0.18);
    },
    tick() {
      tone('sine', 880, 660, 0.04, 0.05);
    },
    // V16.7 : JOUER, plus fort que le « tic » des choix : deux notes qui montent et un petit souffle
    go() {
      tone('triangle', 330, 330, 0.12, 0.2);
      tone('triangle', 495, 660, 0.2, 0.22, { d: 0.07 });
      noise(0.14, 0.12, 'bandpass', 900, 2400, { d: 0.05 });
    },
    // (nouveau rendu, étape 8) un oiseau : deux à quatre petits cris aigus ; une chouette, la nuit : deux notes graves
    oiseau() {
      // (retour du 12/12 : « le son est bugué ») un gazouillis doux et lointain, pas des bips : plus grave, plus long, deux fois moins fort
      const f = 1500 + Math.random() * 700,
        n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) tone('sine', f * (1 + 0.06 * i), f * (1.12 + 0.06 * i), 0.14, 0.012, { d: i * 0.19 });
    },
    chouette() {
      tone('sine', 420, 380, 0.3, 0.016);
      tone('sine', 400, 330, 0.55, 0.016, { d: 0.42 });
    },
    // un pas, discret : un souffle sourd et un petit coup grave
    step() {
      if (!ok('step', 90)) return;
      noise(0.06, 0.07, 'lowpass', 900, 300);
      tone('sine', 110, 60, 0.07, 0.07);
    }
  };
  // (nouveau rendu, étape 8) l'ambiance du lieu, sur l'île d'essai : quatre couches continues (l'eau qui coule, les feuilles, le vent des hauteurs,
  // les grillons la nuit) dont le volume suit l'endroit où l'on est. lieu({ eau, feuilles, vent, grillons }) ; lieu(null) : plus rien.
  let LIEU = null;
  function lieu(a) {
    if (!ac || !on) return;
    if (!LIEU) {
      if (!a) return;
      LIEU = {};
      for (const [k, type, f] of [
        ['eau', 'bandpass', 1500],
        ['feuilles', 'highpass', 2600],
        ['vent', 'lowpass', 300]
      ]) {
        const src = ac.createBufferSource(),
          fl = ac.createBiquadFilter(),
          g = ac.createGain();
        src.buffer = nb;
        src.loop = true;
        fl.type = type;
        fl.frequency.value = f;
        g.gain.value = 0;
        src.connect(fl);
        fl.connect(g);
        g.connect(out);
        src.start();
        LIEU[k] = g;
      }
      const o = ac.createOscillator(),
        m = ac.createGain(),
        l = ac.createOscillator(),
        lg = ac.createGain(),
        g = ac.createGain();
      // les grillons : un chant qui ondule (onde ronde : une onde carrée claquait 17 fois par seconde)
      o.frequency.value = 3600;
      l.frequency.value = 11;
      m.gain.value = 0.5;
      lg.gain.value = 0.5;
      g.gain.value = 0;
      l.connect(lg);
      lg.connect(m.gain);
      o.connect(m);
      m.connect(g);
      g.connect(out);
      o.start();
      l.start();
      LIEU.grillons = g;
    }
    for (const k in LIEU) LIEU[k].gain.setTargetAtTime(a ? a[k] || 0 : 0, ac.currentTime, 0.8);
  }
  const can = () => ac && on && ac.state === 'running' && busy < 34;
  function play(n, a) {
    if (!can() || !S[n]) return;
    try {
      S[n](a);
    } catch (_) {}
  } // un bruitage raté ne doit jamais arrêter le jeu
  function set(v) {
    on = v;
    if (on) resume();
    else if (ac) ac.suspend();
  }
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click'])
    window.addEventListener(k, resume, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend();
    else if (on && !held) ac.resume().catch(() => {});
  });
  return { play, set, resume, hold, lieu };
})();
