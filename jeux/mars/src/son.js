// [son.js] Les bruits de Mars, fabriqués à la volée (aucun fichier) : le vent, le souffle dans le casque, les armes, la pioche, les bêtes.
const SON = (() => {
  let ac = null,
    out = null,
    bruit = null,
    vent = null,
    on = true;
  const der = {};
  function lance() {
    if (ac || !on) return;
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    try {
      ac = new A();
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {}
    if (!ac) return;
    out = ac.createGain();
    out.gain.value = 0.5;
    const c = ac.createDynamicsCompressor();
    out.connect(c);
    c.connect(ac.destination);
    bruit = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate);
    const d = bruit.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // le vent : un bruit grave qui enfle et retombe
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      l = ac.createOscillator(),
      lg = ac.createGain();
    vent = ac.createGain();
    s.buffer = bruit;
    s.loop = true;
    f.type = 'bandpass';
    f.frequency.value = 330;
    f.Q.value = 0.7;
    vent.gain.value = 0.05;
    l.frequency.value = 0.09;
    lg.gain.value = 0.025;
    l.connect(lg);
    lg.connect(vent.gain);
    s.connect(f);
    f.connect(vent);
    vent.connect(out);
    s.start();
    l.start();
  }
  function reveille() {
    lance();
    if (ac && on && ac.state !== 'running') ac.resume().catch(() => {});
  }
  // n : bruit (durée, volume, filtre de f0 à f1) ; t : note (de f0 à f1)
  function n(du, v, f0, f1, type, q) {
    const s = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain(),
      t = ac.currentTime;
    s.buffer = bruit;
    f.type = type || 'lowpass';
    f.Q.value = q || 0.8;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + du);
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + du);
    s.connect(f);
    f.connect(g);
    g.connect(out);
    s.start(t, Math.random());
    s.stop(t + du);
  }
  function o(du, v, f0, f1, type, ret) {
    const s = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + (ret || 0);
    s.type = type || 'sine';
    s.frequency.setValueAtTime(f0, t);
    s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + du);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + du);
    s.connect(g);
    g.connect(out);
    s.start(t);
    s.stop(t + du);
  }
  const L = {
    pistolet: () => (n(0.16, 0.5, 2600, 300), o(0.1, 0.35, 240, 70)),
    fusil: () => (n(0.24, 0.6, 2200, 180), o(0.16, 0.45, 190, 50)),
    assaut: () => (n(0.09, 0.34, 3000, 500), o(0.06, 0.24, 260, 90)),
    sniper: () => (n(0.55, 0.75, 3400, 90), o(0.3, 0.5, 170, 34)),
    pompe: () => (n(0.32, 0.8, 1700, 110), o(0.2, 0.5, 140, 40)),
    lance: () => n(0.13, 0.2, 900, 500, 'bandpass', 0.6),
    canon: () => (n(0.3, 0.3, 900, 80), o(0.22, 0.35, 120, 36)),
    terre: () => (n(0.16, 0.4, 1500, 260, 'lowpass'), n(0.1, 0.16, 5200, 2600, 'highpass')),
    creuse: () => (
      n(0.12, 0.5, 4200, 700, 'highpass'),
      o(0.05, 0.35, 420, 130, 'square'),
      o(0.22, 0.14, 2350, 2280, 'triangle')
    ),
    cristal: () => [1180, 1560, 2090].forEach((f, i) => o(0.35, 0.16, f, f * 0.98, 'sine', i * 0.06)),
    vide: () => n(0.1, 0.12, 900, 300),
    pose: () => (n(0.18, 0.5, 700, 90), o(0.14, 0.4, 150, 60), o(0.25, 0.12, 620, 940, 'triangle', 0.08)),
    repare: () => o(0.09, 0.2, 760, 1100, 'triangle'),
    non: () => o(0.14, 0.2, 210, 150, 'square'),
    mal: () => (n(0.18, 0.5, 800, 140), o(0.2, 0.3, 200, 80, 'sawtooth')),
    elan: () => o(0.28, 0.12, 130, 260, 'sawtooth'),
    tue: () => (n(0.22, 0.32, 1500, 200), o(0.24, 0.24, 320, 70, 'sawtooth')),
    mord: () => (n(0.14, 0.34, 1100, 200), o(0.1, 0.2, 110, 60, 'square')),
    casse: () => (n(0.7, 0.8, 1400, 60), o(0.5, 0.4, 90, 28)),
    caisse: () => [440, 660, 880].forEach((f, i) => o(0.2, 0.2, f, f, 'triangle', i * 0.08)),
    mange: () => [520, 660].forEach((f, i) => o(0.16, 0.18, f, f, 'triangle', i * 0.1)),
    boit: () => o(0.12, 0.08, 500, 900),
    comp: () => (n(0.5, 0.5, 300, 2600), o(0.45, 0.4, 90, 420)),
    ult: () => (n(1.3, 0.8, 200, 3200), o(1.1, 0.55, 50, 620, 'sawtooth')),
    but: () => [660, 880, 1320].forEach((f, i) => o(0.3, 0.2, f, f, 'triangle', i * 0.1)),
    nuit: () => [196, 147, 110].forEach((f, i) => o(1.4, 0.32, f, f * 0.98, 'sawtooth', i * 0.5)),
    vague: () => [165, 165].forEach((f, i) => o(0.6, 0.3, f, f * 0.94, 'sawtooth', i * 0.35)),
    choix: () => o(0.3, 0.2, 700, 1050, 'triangle'),
    pris: () => [784, 1175].forEach((f, i) => o(0.35, 0.2, f, f, 'triangle', i * 0.08)),
    air: () => o(0.12, 0.18, 980, 980, 'square'),
    // une bouffée dans le casque
    souffle: () => n(0.75, 0.16, 420, 900, 'bandpass', 0.9),
    moteur: () => (n(0.3, 0.1, 260, 180), o(0.32, 0.13, 62, 78, 'sawtooth')),
    choc: () => (n(0.3, 0.6, 700, 90), o(0.2, 0.4, 110, 40, 'square')),
    porte: () => (n(0.9, 0.3, 300, 1400, 'bandpass', 0.7), o(0.7, 0.2, 70, 130, 'sawtooth')),
    boum: () => (n(0.8, 0.7, 900, 50), o(0.5, 0.5, 90, 26)),
    crache: () => (n(0.16, 0.3, 1400, 500, 'bandpass'), o(0.14, 0.25, 260, 520, 'triangle')),
    acide: () => n(0.4, 0.25, 5200, 2400, 'highpass'),
    obus: () => (n(0.2, 0.4, 500, 90), o(0.3, 0.3, 90, 40)),
    coeur: () => [220, 330, 440, 660, 880].forEach((f, i) => o(0.7, 0.2, f, f * 1.01, 'triangle', i * 0.12)),
    pas: () => n(0.07, 0.09, 420, 160)
  };
  return {
    reveille,
    regle(v) {
      on = !!v;
      if (ac) on ? ac.resume().catch(() => {}) : ac.suspend().catch(() => {});
    },
    joue(k, ms) {
      if (!on || !ac || ac.state !== 'running' || !L[k]) return;
      const t = performance.now();
      if (t - (der[k] || 0) < (ms || 40)) return;
      der[k] = t;
      L[k]();
    }
  };
})();
