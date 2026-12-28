// Le cerveau (« sphère » dans le code, il a pris sa place) : il vit au milieu de l'écran, dessiné par 6-lumiere.js, bouge avec les chantiers et lit les nouvelles à voix haute.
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
  e: 0,
  va: 0,
  ve: 0,
  attend: false,
  tPrec: 0,
  tNouvelles: 0
};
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
// un doigt fait tourner le cerveau ou la maquette (ils gardent leur élan) ; deux doigts : 6-vue.js ; toucher une bulle ouvre le direct de son chantier, toucher ailleurs le fait parler
function gestesSphere(b) {
  let g = null;
  b.addEventListener('pointerdown', e => {
    b.dataset.glisse = 0;
    // un doigt perdu ne compte plus
    if (e.isPrimary) VUE.doigts.clear();
    VUE.doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    VUE.vx = VUE.vy = 0;
    VUE.tDoigt = e.timeStamp;
    if (!e.isPrimary) return void (g && (g.loin = 99));
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, loin: 0 };
    SPH.energie = Math.min(1, SPH.energie + 0.25);
  });
  b.addEventListener('pointermove', e => {
    if (!VUE.doigts.has(e.pointerId)) return;
    if (!g || e.pointerId !== g.id) return;
    // de près, le même doigt tourne moins
    const k = 1 / Math.sqrt(Math.max(1, VUE.z)),
      dx = (e.clientX - g.x) * k,
      dy = (e.clientY - g.y) * k;
    g.loin += Math.hypot(dx, dy);
    g.x = e.clientX;
    g.y = e.clientY;
    SPH.va = dx * 0.5;
    SPH.ve = dy * 0.5;
    SPH.a += dx * 0.009;
    SPH.e = Math.max(-1.2, Math.min(1.2, SPH.e + dy * 0.009));
  });
  const fin = e => {
    VUE.doigts.delete(e.pointerId);
    // le doigt s'est arrêté avant de partir : pas d'élan
    if (e.timeStamp - VUE.tDoigt > 90) VUE.vx = VUE.vy = 0;
    if (g && e.pointerId === g.id) b.dataset.glisse = g.loin > 10 ? 1 : 0;
    g = null;
  };
  b.addEventListener('pointerup', fin);
  b.addEventListener('pointercancel', fin);
  b.addEventListener('wheel', e => {
    if (CC.pack) return;
    e.preventDefault();
    VUE.retour = 0;
    zoomer(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
  }, { passive: false });
  b.addEventListener('click', e => {
    if (+b.dataset.glisse) b.dataset.glisse = 0;
    else {
      const p = bulleSous(e.clientX, e.clientY),
        s = p && p.g.s;
      if (p && p.mem) ouvrirFeuille({ m: p.mem });
      else if (s) ouvrirDemande(s) || allerChantier(s);
      else toucherSphere();
    }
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
// un autre pack : les grappes changent de place, une onde part du milieu (6-lumiere.js)
function changerForme() {
  LUM.bouge = 1.6;
  LUM.onde = 0;
  SPH.energie = 1;
  majGrappes();
}
function boucleSphere(now) {
  // 30 images par seconde suffisent et chauffent deux fois moins ; 60 le temps d'un doigt, de l'arrivée ou d'un changement de pack
  const vif = LUM.bouge > 0 || LUM.intro < 2.5 || Math.abs(SPH.va) > 0.3 || VUE.doigts.size > 0 || VUE.retour || Math.hypot(VUE.vx, VUE.vy) > 8,
    ecart = now - SPH.tPrec;
  if (ecart < (vif ? 14 : 30)) return;
  const dt = Math.min(0.05, ecart / 1000);
  SPH.tPrec = now;
  if (now - SPH.tNouvelles > 400) {
    SPH.tNouvelles = now;
    nouvelles();
    majGrappes();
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
  SPH.t += calme ? 0 : dt * (0.6 + SPH.energie * 0.5);
  // l'élan du doigt s'éteint, puis il revient doucement de face
  // (de près, il reste comme on l'a tourné ; il rentre par le plus court)
  const face = VUE.retour ? 6 : VUE.doigts.size || (VUE.z > 1.3 && !CC.pack) ? 0 : 0.3;
  SPH.a += SPH.va * dt - SPH.a * dt * face;
  if (!VUE.doigts.size) SPH.a = Math.atan2(Math.sin(SPH.a), Math.cos(SPH.a));
  SPH.e += SPH.ve * dt - SPH.e * dt * face;
  SPH.va *= Math.exp(-dt * 2.2);
  SPH.ve *= Math.exp(-dt * 4);
  LUM.bouge -= dt;
  LUM.intro += dt;
  LUM.onde += dt;
  // la couleur du pack ; ambre quand un chantier attend sa réponse
  const cible = SPH.attend && !CC.pack ? [0.98, 0.75, 0.14] : rvb(PACKS[CC.pack].ac);
  LUM.coul = LUM.coul.map((v, i) => v + (cible[i] - v) * Math.min(1, dt * 3.5));
  const t = $('.diccht'),
    haut = (t.offsetTop + t.offsetHeight) * dpr,
    libre = h - haut - 6 * dpr,
    // debout, elle passe un peu derrière les panneaux
    entre = (innerHeight > innerWidth ? innerWidth * 0.78 : largeurLibre()) * dpr,
    rx = Math.min(entre * 0.45, libre * 0.95),
    ry = Math.min(libre * 0.46, rx * 1.15),
    R = Math.sqrt(rx * ry);
  for (const g of LUM.groupes.values()) if (!CC.pack && LUM.intro > 2) voyager(g, dt);
  for (const g of LUM.groupes.values()) {
    const e = g.actif && CC.tous.get(g.s);
    if (!e || !g.el || calme || !e.plume || !e.plume.g || e.plume.n >= e.plume.g.tx.length) continue;
    SPH.energie = Math.min(0.75, SPH.energie + dt * 0.35);
    if ((g.tEnvoi = (g.tEnvoi || 0) - dt) < 0) {
      g.tEnvoi = 0.35;
      envoyer(g, dpr, h);
    }
  }
  // le cerveau s'éteint et la maquette du pack se forme, ou l'inverse
  const doux = (v, b) => (calme ? b : v + (b - v) * Math.min(1, dt * 3)),
    cen = [w / 2, h - haut - libre * 0.5];
  LUM.vu = doux(LUM.vu, CC.pack ? 0 : 1);
  LUM.maq = calme ? +!!CC.pack : Math.max(0, Math.min(1, LUM.maq + (CC.pack ? dt : -dt) / 1.4));
  // d'une maquette à l'autre, les points volent ; depuis « En direct », c'est tout de suite la bonne
  if (CC.pack) LUM.forme = LUM.maq < 0.05 || calme ? CC.pack - 1 : Math.max(0, Math.min(1, LUM.forme + (CC.pack === 2 ? dt : -dt) / 1.5));
  LUM.centre = { px: cen[0], py: cen[1], f: 1, a: 1 };
  VUE.base = [cen[0] / dpr, (h - cen[1]) / dpr];
  VUE.large = rx / dpr;
  VUE.haute = ry / dpr;
  suivreVue(dt);
  cen[0] += VUE.x * dpr;
  cen[1] -= VUE.y * dpr;
  // les bulles grossissent moins vite que l'espace entre elles : de près, tout s'écarte et se lit
  const gros = Math.pow(VUE.z, 0.55),
    calmeVue = 1 / Math.max(1, VUE.z * VUE.z);
  LUM.rayon = R * gros;
  dessinerLumiere(
    c,
    {
      cen,
      vu: LUM.vu,
      ma: LUM.maq,
      k: LUM.forme,
      tour: SPH.t * 0.28 + SPH.a,
      R: R * gros,
      rx: rx * VUE.z,
      ry: ry * VUE.z,
      t: SPH.t % 5000,
      t0: calme ? 99 : LUM.intro,
      en: SPH.energie,
      vo: entendre(dt, SPH.t),
      on: LUM.onde,
      dp: dpr,
      ra: SPH.a + (calme ? 0 : Math.sin(SPH.t * 0.23) * 0.42 * calmeVue),
      re: SPH.e + (calme ? 0 : Math.sin(SPH.t * 0.17 + 1) * 0.16 * calmeVue)
    },
    dt
  );
  suivreNoms(c, dpr);
  if (LUM.noyaux[0]) suivreSynapse(c, dpr);
  poserNoms(c, dpr, now);
}
// la place entre les panneaux de gauche et de droite
function largeurLibre() {
  const l = $('#dicc');
  // ceux qu'on a déplacés ne poussent pas le cerveau
  const P = l ? [...l.children].filter(e => !e.classList.contains('libre')) : [];
  if (!P.length) return innerWidth;
  if (!SPH.large || performance.now() - SPH.large.t > 500) {
    const Q = P.map(e => e.offsetLeft + (e.dataset.cote === 'g' ? e.offsetWidth : 0)),
      g = P[0].offsetLeft + P[0].offsetWidth;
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
