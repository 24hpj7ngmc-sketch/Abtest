// La sphère : elle vit au milieu de l'écran, dessinée par 6-lumiere.js, bouge avec les chantiers et lit les nouvelles à voix haute.
// La voix est celle du téléphone (speechSynthesis) ; elle lit, elle n'écoute pas et ne répond pas.
const SPH = {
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
  attend: false,
  tPrec: 0,
  tNouvelles: 0
};
const SIGNES = '01<>{}[]()=+-*/;:#&%$?!abcdefxyz';
function construireSphere(tete) {
  const b = btnAcc('', null, cree('canvas')),
    d = cree('p');
  b.id = 'sphere';
  d.id = 'dit';
  d.setAttribute('aria-live', 'polite');
  d.append(cree('b', '', 'Touche-moi pour m’entendre'), cree('span', '', ''));
  // ce qu'elle dit est au-dessus d'elle : rien en bas
  tete.append(d);
  b.prepend(tete);
  gestesSphere(b);
  return b;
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
// un autre pack : les points quittent leur forme et vont prendre la nouvelle (6-lumiere.js)
function changerForme(i) {
  LUM.de = LUM.k < 0.5 ? LUM.de : LUM.vers;
  LUM.vers = i;
  LUM.k = 0;
  LUM.onde = 0;
  SPH.energie = 1;
}
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function boucleSphere(now) {
  // 30 images par seconde suffisent et chauffent deux fois moins ; 60 le temps d'un doigt, de l'arrivée ou d'un changement de pack
  const vif = LUM.k < 1 || LUM.intro < 1 || Math.abs(SPH.va) > 0.3,
    ecart = now - SPH.tPrec;
  if (ecart < (vif ? 14 : 30)) return;
  const dt = Math.min(0.05, ecart / 1000);
  SPH.tPrec = now;
  if (now - SPH.tNouvelles > 400) {
    SPH.tNouvelles = now;
    nouvelles();
  }
  // un téléphone qui peine (images à plus de 45 ms) reçoit une image plus légère
  if (ecart < 400) LUM.lent = LUM.lent * 0.96 + (ecart > 45 ? 0.04 : 0);
  if (!LUM.dpr) LUM.dpr = Math.min(2, devicePixelRatio || 1);
  if (LUM.lent > 0.6 && LUM.dpr > 0.8) {
    LUM.dpr *= 0.75;
    LUM.lent = 0;
  }
  const c = $('#sphere canvas'),
    dpr = LUM.dpr;
  mesureToile(c, dpr);
  const w = c.width,
    h = c.height;
  if (!w || !h) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches,
    but = SPH.parle ? 0.55 : 0.12;
  SPH.energie += (but - SPH.energie) * Math.min(1, dt * 1.4);
  SPH.syllabe *= Math.exp(-dt * 7);
  const vie = calme ? 0 : dt * (0.14 + SPH.energie * 0.4);
  SPH.t += calme ? 0 : dt * (0.6 + SPH.energie * 0.5);
  // l'élan du doigt s'éteint, elle reprend sa rotation à elle
  SPH.a += vie + SPH.va * dt;
  SPH.e += SPH.ve * dt + (0.42 - SPH.e) * dt * 0.25;
  SPH.va *= Math.exp(-dt * 2.2);
  SPH.ve *= Math.exp(-dt * 4);
  LUM.k = calme ? 1 : Math.min(1, LUM.k + dt / 1.5);
  LUM.intro = calme ? 1 : Math.min(1, LUM.intro + dt / 2.2);
  LUM.onde += dt;
  // la couleur du pack ; ambre quand un chantier attend sa réponse
  const cible = SPH.attend && !CC.pack ? [0.98, 0.75, 0.14] : rvb(PACKS[CC.pack].ac);
  LUM.coul = LUM.coul.map((v, i) => v + (cible[i] - v) * Math.min(1, dt * 3.5));
  const t = $('.diccht'),
    haut = (t.offsetTop + t.offsetHeight) * dpr,
    libre = h - haut - 6 * dpr,
    // debout, elle passe un peu derrière les panneaux
    entre = (innerHeight > innerWidth ? innerWidth * 0.78 : largeurLibre()) * dpr,
    // toujours une vraie boule : elle respire en entier, elle ne se cabosse pas
    R = Math.min(entre * 0.4, libre * 0.4) * (1 + Math.sin(SPH.t * 1.7) * 0.01 + SPH.syllabe * 0.05 + SPH.energie * 0.02),
    maquette = (LUM.de ? 1 - LUM.k : 0) + (LUM.vers ? LUM.k : 0);
  dessinerLumiere(c, {
    cen: [w / 2, h - haut - libre * 0.47],
    R,
    t: SPH.t % 2000,
    en: SPH.energie,
    vo: SPH.syllabe,
    on: LUM.onde,
    dp: dpr,
    ma: Math.min(1, maquette),
    ac: LUM.coul,
    k: LUM.k,
    de: LUM.de,
    vers: LUM.vers,
    ra: SPH.a,
    re: SPH.e,
    intro: LUM.intro,
    pan: courants(dt, h, dpr)
  });
}
// un courant de signes va de chaque chantier qui travaille à la sphère ; il accélère quand son code s'écrit
function courants(dt, h, dpr) {
  const P = (SPH.pan = SPH.pan || new Float32Array(24)),
    L = listeVue();
  for (let i = 0; i < 6; i++) {
    const e = L[i] && CC.tous.get(L[i]),
      el = e && e.tuile.el,
      ecrit = e && e.plume && e.plume.g && e.plume.n < e.plume.g.tx.length,
      va = (b, k) => (P[i * 4 + k] += (b - P[i * 4 + k]) * Math.min(1, dt * 3));
    if (el) {
      P[i * 4] = (el.offsetLeft + (el.dataset.cote === 'g' ? el.offsetWidth - 4 : 4)) * dpr;
      P[i * 4 + 1] = h - (el.offsetTop + el.offsetHeight / 2) * dpr;
    }
    va(el && el.dataset.etat === 'encours' ? (ecrit ? 1 : 0.5) : 0, 2);
    P[i * 4 + 3] = ecrit ? 1 : 0;
    if (ecrit) SPH.energie = Math.min(0.75, SPH.energie + dt * 0.35);
  }
  return P;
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
  LUM.onde = 0;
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
