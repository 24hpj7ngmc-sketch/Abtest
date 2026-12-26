// La sphère : elle vit au milieu de l'écran, faite de signes, bouge avec les chantiers et lit les nouvelles à voix haute.
// La voix est celle du téléphone (speechSynthesis) ; elle lit, elle n'écoute pas et ne répond pas.
const SPH = {
  points: [],
  // de 0 (calme) à 1 : ce qui vient d'arriver la réveille, la voix la fait onduler
  energie: 0.6,
  voix: false,
  parle: false,
  syllabe: 0,
  dits: new Map(),
  file: [],
  frappe: 0,
  t: 0,
  // sa rotation (a, e), l'élan donné par le doigt (va, ve)
  a: 0,
  e: 0.42,
  va: 0,
  ve: 0,
  flux: [],
  tFlux: 0,
  attend: false,
  tPrec: 0,
  tNouvelles: 0,
  signes: null,
  pluie: null
};
const SIGNES = '01<>{}[]()=+-*/;:#&%$?!abcdefxyz';
function construireSphere(tete) {
  const b = btnAcc('', null, cree('canvas')),
    f = document.createDocumentFragment(),
    p = cree('canvas'),
    d = cree('p');
  b.id = 'sphere';
  p.id = 'pluie';
  d.id = 'dit';
  d.setAttribute('aria-live', 'polite');
  d.append(cree('b', '', 'Touche-moi pour m’entendre'), cree('span', '', ''));
  // ce qu'elle dit est au-dessus d'elle : rien en bas
  tete.append(d);
  b.prepend(tete);
  // des points répartis régulièrement sur la boule ; un sur six est un signe de code
  const n = 1080;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996;
    SPH.points.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, s: i % 6 ? -1 : (i / 6) % SIGNES.length | 0, h: Math.random() * 6.28 });
  }
  gestesSphere(b);
  f.append(p, b);
  return f;
}
// un doigt la fait tourner (elle garde son élan) ; un simple toucher la fait parler
function gestesSphere(b) {
  let g = null;
  b.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, loin: 0 };
    SPH.energie = Math.min(1, SPH.energie + 0.25);
  });
  b.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    g.loin += Math.hypot(dx, dy);
    g.x = e.clientX;
    g.y = e.clientY;
    SPH.va = dx * 0.5;
    SPH.ve = dy * 0.5;
    SPH.a += dx * 0.009;
    SPH.e = Math.max(-1.2, Math.min(1.2, SPH.e + dy * 0.009));
  });
  const fin = e => {
    if (g && e.pointerId === g.id) b.dataset.glisse = g.loin > 10 ? 1 : 0;
    g = null;
  };
  b.addEventListener('pointerup', fin);
  b.addEventListener('pointercancel', fin);
  b.addEventListener('click', () => {
    if (+b.dataset.glisse) b.dataset.glisse = 0;
    else toucherSphere();
  });
}
// chaque signe dessiné une fois ; l'image est ensuite recopiée, bien moins chère que du texte
function planchesSignes() {
  const T = 28,
    c = cree('canvas'),
    x = c.getContext('2d');
  c.width = T * (SIGNES.length + 1);
  c.height = T * 2;
  x.font = '600 20px ui-monospace,Menlo,monospace';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  ['#34e07f', '#eafff2'].forEach((coul, l) => {
    x.fillStyle = coul;
    [...SIGNES].forEach((s, i) => x.fillText(s, T * (i + 0.5), T * (l + 0.5)));
    // et un point de lumière
    x.beginPath();
    x.arc(T * (SIGNES.length + 0.5), T * (l + 0.5), T * 0.36, 0, 7);
    x.fill();
  });
  SPH.signes = { c, T };
}
const mesureToile = (c, dpr) => {
  const w = Math.round(c.clientWidth * dpr),
    h = Math.round(c.clientHeight * dpr);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    return true;
  }
  return false;
};
function boucleSphere(now) {
  const dt = Math.min(0.05, (now - SPH.tPrec) / 1000);
  // 30 images par seconde suffisent, et le téléphone chauffe deux fois moins
  if (now - SPH.tPrec < 30) return;
  SPH.tPrec = now;
  if (!SPH.signes) planchesSignes();
  if (now - SPH.tNouvelles > 400) {
    SPH.tNouvelles = now;
    nouvelles();
  }
  pluieSphere(now);
  const c = $('#sphere canvas'),
    dpr = Math.min(1.5, devicePixelRatio || 1);
  mesureToile(c, dpr);
  const w = c.width,
    h = c.height,
    x = c.getContext('2d');
  if (!w || !h) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches,
    but = SPH.parle ? 0.55 : 0.12;
  SPH.energie += (but - SPH.energie) * Math.min(1, dt * 1.4);
  SPH.syllabe *= Math.exp(-dt * 7);
  const vie = calme ? 0 : dt * (0.16 + SPH.energie * 0.5);
  SPH.t += calme ? 0 : dt * (0.5 + SPH.energie);
  // l'élan du doigt s'éteint, elle reprend sa rotation à elle
  SPH.a += vie + SPH.va * dt;
  SPH.e += SPH.ve * dt + (0.42 - SPH.e) * dt * 0.25;
  SPH.va *= Math.exp(-dt * 2.2);
  SPH.ve *= Math.exp(-dt * 4);
  const t = SPH.t,
    haut = ($('.diccht').offsetTop + $('.diccht').offsetHeight + 4) * dpr,
    libre = h - haut - 10 * dpr,
    // debout, elle passe un peu derrière les panneaux
    entre = (innerHeight > innerWidth ? innerWidth * 0.78 : largeurLibre()) * dpr,
    // toujours une vraie boule : elle respire en entier, elle ne se cabosse pas
    R = Math.min(entre * 0.4, libre * 0.41) * (1 + Math.sin(t * 1.7) * 0.012 + SPH.syllabe * 0.06 + SPH.energie * 0.03),
    cx = w / 2,
    cy = haut + libre / 2,
    // ambre quand un chantier attend sa réponse
    attend = SPH.attend,
    rvb = attend ? '251,191,36' : '52,224,127';
  x.clearRect(0, 0, w, h);
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.55);
  g.addColorStop(0, `rgba(190,255,216,${0.3 + SPH.energie * 0.25 + SPH.syllabe * 0.3})`);
  g.addColorStop(0.22, `rgba(52,224,127,${0.2 + SPH.energie * 0.14})`);
  g.addColorStop(0.62, 'rgba(8,60,36,.34)');
  g.addColorStop(0.68, `rgba(52,224,127,${0.16 + SPH.energie * 0.16})`);
  g.addColorStop(1, 'rgba(3,8,6,0)');
  x.fillStyle = g;
  x.fillRect(cx - R * 1.55, cy - R * 1.55, R * 3.1, R * 3.1);
  fluxSphere(x, dt, cx, cy, R, dpr);
  const ca = Math.cos(SPH.a),
    sa = Math.sin(SPH.a),
    ci = Math.cos(SPH.e),
    si = Math.sin(SPH.e),
    { c: planche, T } = SPH.signes,
    balai = Math.sin(t * 0.9);
  for (const p of SPH.points) {
    const X = p.x * ca + p.z * sa,
      Z0 = p.z * ca - p.x * sa,
      Y = p.y * ci - Z0 * si,
      Z = Z0 * ci + p.y * si,
      a = (Z + 1) / 2,
      // une bande de lumière qui la parcourt, et l'éclat de ce qui arrive des chantiers
      bande = Math.max(0, 1 - Math.abs(p.y - balai) * 5) * 0.7,
      vif = Math.min(1, bande + Math.max(0, Math.sin(t * 5 + p.h) - 0.94) * 14 * (0.3 + SPH.energie)),
      signe = p.s >= 0,
      l = R * (signe ? 0.07 + a * 0.075 : 0.022 + a * 0.03 + vif * 0.018);
    x.globalAlpha = Math.min(1, 0.07 + a * a * (signe ? 0.95 : 0.6) + vif * a * 0.5);
    if (signe && vif > 0.8 && Math.random() < 0.1) p.s = (Math.random() * SIGNES.length) | 0;
    x.drawImage(planche, (signe ? p.s : SIGNES.length) * T, vif > 0.55 ? T : 0, T, T, cx + X * R - l / 2, cy + Y * R - l / 2, l, l);
  }
  // deux anneaux penchés, et un point qui court sur chacun
  x.lineWidth = 1.4 * dpr;
  for (let i = 0; i < 2; i++) {
    const de = t * (i ? -1.1 : 0.8) + i * 2,
      rx = R * (1.2 + i * 0.13),
      ry = R * (0.3 + i * 0.12),
      pe = i ? 0.5 : -0.35;
    x.strokeStyle = x.fillStyle = `rgb(${rvb})`;
    x.globalAlpha = 0.35 + SPH.energie * 0.4;
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, pe, de, de + 3.9);
    x.stroke();
    x.globalAlpha = 1;
    const u = de + 3.9;
    x.beginPath();
    x.arc(cx + Math.cos(u) * rx * Math.cos(pe) - Math.sin(u) * ry * Math.sin(pe), cy + Math.cos(u) * rx * Math.sin(pe) + Math.sin(u) * ry * Math.cos(pe), 2.6 * dpr, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
}
// le code qui s'écrit dans un panneau coule vers la sphère, signe par signe
function fluxSphere(x, dt, cx, cy, R, dpr) {
  const { c: planche, T } = SPH.signes;
  SPH.tFlux += dt;
  if (SPH.tFlux > 0.055) {
    SPH.tFlux = 0;
    for (const s of listeVue()) {
      const e = CC.tous.get(s);
      if (!e.plume || !e.plume.g || e.plume.n >= e.plume.g.tx.length || SPH.flux.length > 90) continue;
      const el = e.tuile.el,
        g = el.dataset.cote === 'g';
      SPH.flux.push({ x: (el.offsetLeft + (g ? el.offsetWidth : 0)) * dpr, y: (el.offsetTop + el.offsetHeight * (0.25 + Math.random() * 0.5)) * dpr, k: 0, s: (Math.random() * SIGNES.length) | 0, c: Math.random() - 0.5 });
      SPH.energie = Math.min(0.75, SPH.energie + 0.02);
    }
  }
  SPH.flux = SPH.flux.filter(f => (f.k += dt * 0.95) < 1);
  for (const f of SPH.flux) {
    const k = f.k * f.k * (3 - 2 * f.k),
      l = R * 0.15 * (1 - k * 0.5);
    x.globalAlpha = Math.min(1, f.k * 6) * (1 - k * 0.6);
    x.drawImage(planche, f.s * T, f.k > 0.7 ? T : 0, T, T, f.x + (cx - f.x) * k - l / 2, f.y + (cy - f.y) * k + Math.sin(k * 3.14) * f.c * R - l / 2, l, l);
  }
  x.globalAlpha = 1;
}
// la place entre les panneaux de gauche et de droite
function largeurLibre() {
  const l = $('#dicc');
  if (!l || !l.children.length) return innerWidth;
  if (!SPH.large || performance.now() - SPH.large.t > 500) {
    const Q = [...l.children].map(e => e.offsetLeft + (e.dataset.cote === 'g' ? e.offsetWidth : 0)),
      g = l.children[0].offsetLeft + l.children[0].offsetWidth;
    SPH.large = { t: performance.now(), v: Math.max(120, 2 * (l.clientWidth / 2 - Math.max(g, ...Q.filter(x => x < l.clientWidth / 2)))) };
  }
  return SPH.large.v;
}
// la pluie de signes derrière tout : 14 images par seconde suffisent
function pluieSphere(now) {
  const c = $('#pluie');
  let P = SPH.pluie;
  if (P && now - P.t < 70) return;
  if (mesureToile(c, 1) || !P) P = SPH.pluie = { t: 0, y: Array.from({ length: Math.ceil(c.width / 16) }, () => Math.random() * -40), v: [] };
  if (P.t && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  P.t = now;
  const x = c.getContext('2d'),
    { c: planche, T } = SPH.signes;
  x.fillStyle = 'rgba(3,8,6,.1)';
  x.fillRect(0, 0, c.width, c.height);
  P.y.forEach((y, i) => {
    const n = (Math.random() * SIGNES.length) | 0;
    x.globalAlpha = 0.35 + (i % 5) * 0.12;
    x.drawImage(planche, n * T, 0, T, T, i * 16, y * 16, 16, 16);
    P.y[i] = y * 16 > c.height && Math.random() > 0.96 ? 0 : y + 0.6 + (i % 3) * 0.2;
  });
  x.globalAlpha = 1;
}
// ---------------------------------------------------------------- ce qu'elle dit
const phraseChantier = s => {
  const f = champChantier(s, 'fiche'),
    note = champChantier(s, 'G').filter(g => g.no).pop();
  return f.etat === 'attend' ? 'J’attends ta réponse. ' + f.pense + ' ' + choixDits(demandeDe(s)) : (note && note.no) || f.pense || '';
};
function nouvelles() {
  SPH.attend = listeChantiers().some(s => champChantier(s, 'fiche').etat === 'attend');
  for (const s of listeChantiers()) {
    if (champChantier(s, 'lu') < champChantier(s, 'fiche').n) continue;
    const f = champChantier(s, 'fiche'),
      p = phraseChantier(s),
      cle = f.etat + '|' + p,
      avant = SPH.dits.get(s);
    const lignes = champChantier(s, 'G').length;
    if (avant && avant.lignes !== lignes) SPH.energie = Math.min(1, SPH.energie + 0.45);
    if (avant && avant.cle === cle) {
      avant.lignes = lignes;
      continue;
    }
    SPH.dits.set(s, { cle, lignes });
    // à l'ouverture, seulement le dernier qui a bougé
    if (p && (avant || !SPH.montre || String(f.heure) > SPH.montre)) {
      SPH.montre = String(f.heure);
      montrerPhrase(f.titre, f.etat === 'attend' ? 'J’attends ta réponse. ' + f.pense : p);
      if (avant && SPH.voix) dire(f.titre + '. ' + p);
    }
  }
}
function montrerPhrase(titre, p) {
  const [b, s] = $('#dit').children;
  SPH.titre = titre;
  SPH.energie = 1;
  if (SPH.voix) b.textContent = titre;
  clearInterval(SPH.frappe);
  let n = 0;
  SPH.frappe = setInterval(() => {
    n += 2;
    s.textContent = p.slice(0, n);
    if (n >= p.length) clearInterval(SPH.frappe);
  }, 30);
}
function dire(texte) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(texte),
    V = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
  u.lang = 'fr-FR';
  const v = V.find(v => /premium|enhanced|améliorée/i.test(v.name)) || V.find(v => v.lang === 'fr-FR') || V[0];
  if (v) u.voice = v;
  u.onstart = () => (SPH.parle = true);
  u.onboundary = () => (SPH.syllabe = 1);
  u.onend = u.onerror = () => (SPH.parle = speechSynthesis.pending);
  // gardée le temps de parler : Safari oublie sinon de prévenir de la fin
  SPH.enCours = u;
  speechSynthesis.speak(u);
}
// toucher : elle fait le point, puis lit chaque nouvelle ; retoucher : silence
function toucherSphere() {
  const b = $('#dit').firstChild;
  SPH.voix = !SPH.voix;
  SPH.energie = 1;
  $('#sphere').setAttribute('aria-pressed', SPH.voix);
  if (!window.speechSynthesis) return void (b.textContent = 'Ce navigateur n’a pas de voix');
  speechSynthesis.cancel();
  SPH.parle = false;
  if (!SPH.voix) return void (b.textContent = 'Touche-moi pour m’entendre');
  b.textContent = 'Je te lis les nouvelles. Touche-moi pour couper';
  const L = listeChantiers(),
    F = L.map(s => champChantier(s, 'fiche')),
    A = F.filter(f => f.etat === 'attend').length,
    C = F.filter(f => !FINIS.includes(f.etat) && f.etat !== 'attend' && !ficheVieille(f)),
    der = L.slice().sort((a, b) => (champChantier(a, 'fiche').heure < champChantier(b, 'fiche').heure ? 1 : -1))[0];
  dire(
    'Grand Dieu tout-puissant. ' +
      (L.length ? (C.length ? (C.length > 1 ? C.length + ' chantiers sont en cours. ' : 'Un chantier est en cours : ' + C[0].titre + '. ') : 'Aucun chantier ne tourne en ce moment. ') : 'Je ne vois aucun chantier. ') +
      (A ? (A > 1 ? A + ' chantiers attendent ta réponse. ' : 'Un chantier attend ta réponse. ') : '') +
      (der ? phraseChantier(der) : '')
  );
}
