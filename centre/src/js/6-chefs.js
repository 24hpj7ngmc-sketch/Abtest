// Les chefs de projet (29/12, « tous les gros chefs, ce soit aussi des petits synapses ») : la bulle d'un projet est un petit être de vapeur, de la famille de
// Synapse, à la couleur de son onglet, avec son signe et son caractère. Le même calcul que lui (GAZ_F, 6-bonhomme.js), dans un carré à sa taille.
// Son attitude dit la vérité : il travaille si un de ses chantiers tourne, fait signe en ambre s'il attend une réponse, sursaute quand un éclair passe,
// dort si rien n'a bougé depuis un jour ; sinon, il flotte, chacun à sa façon.
// signe : ce que la vapeur dessine sur sa tête (uniforme ty de GAZ_F) ; vit : sa vivacité ; saute, penche, danse : ses manies
const CARACTERES = {
  jeu: { signe: 1, vit: 1.5, saute: 1, penche: 0, danse: 0 },
  livraison: { signe: 2, vit: 1.25, saute: 0, penche: 1, danse: 0 },
  boutique: { signe: 3, vit: 0.7, saute: 0, penche: 0, danse: 1 },
  atelier: { signe: 4, vit: 1, saute: 0, penche: 0, danse: 0 },
  synapse: { signe: 5, vit: 0.85, saute: 0, penche: 0, danse: 0.4 },
  autres: { signe: 6, vit: 0.8, saute: 0, penche: 0, danse: 0 }
};
function attitudeChef(p) {
  if (performance.now() - Math.max(p.senti || -1e9, p.bat ? p.bat.t + 500 : -1e9) < 900) return 'sent';
  const G = [];
  const voir = q => (q.g.s && q.niv === 1 && G.push(q.g), q.enf.forEach(x => (x.niv || x.sc) && voir(x)));
  voir(p);
  if (G.some(g => champChantier(g.s, 'fiche').etat === 'attend')) return 'attend';
  if (G.some(g => g.actif)) return 'travaille';
  const vu = Math.max(0, ...G.map(g => Date.parse(champChantier(g.s, 'fiche').heure) || 0));
  return Date.now() - vu > 864e5 ? 'dort' : 'calme';
}
function poseChef(p, t, S) {
  const C = p.car,
    s = Math.sin,
    q = t * C.vit + p.ph,
    e = p.etat,
    saut = C.saute * Math.pow(Math.max(0, s(q * 1.1)), 3),
    r = s(S.ra) * 0.1,
    // le bras vers ses sujets, quand l'éclair passe
    vers = p.enf.length ? Math.sign(p.enf.reduce((a, b) => a + b.px, 0) / p.enf.length - p.px) || 1 : 1,
    P = {
      d: [0.4 + C.danse * s(q * 1.3) * 0.08, -0.34 + s(q * 1.1) * 0.05 + saut * 0.3],
      g: [-0.4 + C.danse * s(q * 1.3) * 0.08, -0.34 + s(q * 1.1 + 1) * 0.05 + saut * 0.3],
      tete: [r * 0.4 + C.penche * 0.07 + C.danse * s(q * 1.3) * 0.09, 0.42 + saut * 0.05, s(q * 0.55) * 0.07 - C.penche * 0.09 + C.danse * s(q * 1.3) * 0.12],
      // il regarde autour de lui, de temps en temps
      yeux: [r + Math.max(-1, Math.min(1, s(q * 0.41) * 2.5)) * 0.07, 0.02 + s(q * 0.23) * 0.03, 1],
      clavier: 0,
      baton: 0,
      y: s(q * 1.3) * 0.06 + saut * 0.26,
      traine: -C.penche * 0.3 + s(q * 0.9) * 0.08
    };
  if (e === 'dort') {
    P.d = [0.24, -0.34];
    P.g = [-0.24, -0.34];
    P.tete = [0.04, 0.36 + s(t * 0.8 + p.ph) * 0.025, 0.14 * (p.ph > 3 ? 1 : -1)];
    P.yeux = [0.02, -0.06, 0];
    P.y = s(t * 0.8 + p.ph) * 0.04;
    P.traine = s(t * 0.5 + p.ph) * 0.06;
  } else if (e === 'travaille') {
    P.d = [0.24 + s(t * 7 + p.ph) * 0.05, -0.27 + Math.max(0, s(t * 18 + p.ph)) * 0.08];
    P.g = [-0.24 + s(t * 6 + p.ph) * 0.05, -0.27 + Math.max(0, s(t * 16 + 2 + p.ph)) * 0.08];
    P.yeux = [s(t * 0.9 + p.ph) * 0.05, -0.03, 0.9];
    P.clavier = 0.8;
  } else if (e === 'attend') {
    P.d = [0.62 + s(t * 7) * 0.12, 0.5];
    P.yeux = [0, 0.03, 1.15];
  } else if (e === 'sent' && p.bat && performance.now() - p.bat.t < 1400) dirige(P, p, p.px, p.py);
  else if (e === 'sent') {
    P[vers > 0 ? 'd' : 'g'] = [vers * 0.74, 0.12];
    P.yeux = [vers * 0.1, 0.05, 1.25];
    P.tete[1] = 0.47;
    P.y = 0.12;
  }
  // ce qui passe attire l'œil ; puis son geste du moment (6-vie.js)
  if (e === 'calme') suivreEclair(p.px, p.py, P);
  // il parle : la main accompagne ; celui à qui on parle le regarde, et lui aussi (6-paroles.js)
  const avec = PAROLE.qui === p ? PAROLE.aQui : PAROLE.aQui === p ? PAROLE.qui : undefined;
  if (avec !== undefined && e !== 'sent') {
    const cx = avec ? avec.px : BON.cx,
      cy = avec ? avec.py : BON.cy,
      l = Math.hypot(cx - p.px, cy - p.py) || 1;
    P.yeux = [((cx - p.px) / l) * 0.11, ((cy - p.py) / l) * 0.07, 1.15];
    if (PAROLE.qui === p) {
      P[cx > p.px ? 'd' : 'g'] = [(cx > p.px ? 1 : -1) * (0.6 + s(t * 6) * 0.08), 0.12 + s(t * 7.5) * 0.14];
      P.tete[1] += s(t * 9) * 0.02;
    }
  }
  if (e !== 'sent') jouerGeste(p, P);
  if (p.jeu) p.jeu(P);
  return P;
}
function dessinerChefs(gl, p, q, c, S, dt) {
  const L = ARB.projets.filter(x => x.a > 0.03);
  if (!L.length) return;
  const U = p.U;
  gl.useProgram(p.p);
  gl.enable(gl.SCISSOR_TEST);
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // pour les tests : ce que fait chacun
  const dit = L.map(x => x.nom + ':' + x.etat).join();
  if (LUM.chefs !== dit) $('#sphere').dataset.chefs = LUM.chefs = dit;
  for (const x of L) {
    const t = S.t;
    x.car = x.car || CARACTERES[(PACKS[x.rang] || { cle: 'autres' }).cle] || CARACTERES.autres;
    // son attitude se relit quatre fois par seconde
    if (!((x.tEtat = (x.tEtat || 0) - dt) > 0) || (x.etat === 'sent') !== performance.now() - Math.max(x.senti || -1e9, x.bat ? x.bat.t + 500 : -1e9) < 900) (x.etat = attitudeChef(x)), (x.tEtat = 0.25);
    const P = poseChef(x, t, S),
      k = 1 - Math.exp(-dt * (x.jeu ? 13 : x.etat === 'calme' || x.etat === 'dort' ? 5 : 15));
    if (!x.v) x.v = P;
    const vers = (a, b) => (isFinite(b) ? (isFinite(a) ? a + (b - a) * k : b) : isFinite(a) ? a : 0);
    for (const n in P) x.v[n] = Array.isArray(P[n]) ? P[n].map((y, i) => vers(x.v[n][i], y)) : vers(x.v[n], P[n]);
    if (!((x.clin = (x.clin === undefined ? 1 + x.ph / 2 : x.clin) - dt) > 0)) x.clin = 2 + Math.random() * 4;
    const v = x.v,
      // sa hauteur suit la taille de sa bulle ; le milieu du corps est à la place de la bulle
      H = haut1(x),
      // en scène, il quitte sa place (6-scenes.js)
      vol = x.vol || { x: 0, y: 0, ro: 0, w: 0 },
      X = x.px + vol.x,
      Y = x.py + (v.y + 0.1) * H + vol.y,
      r = Math.ceil(H * 1.65);
    if (H < 2) continue;
    // plus haut que large : un tiers de calcul en moins
    const l = Math.ceil(H * (vol.ro ? 1.65 : v.baton > 0.02 ? 1.45 : 1.08));
    gl.scissor(Math.floor(X - l), Math.floor(Y - r), 2 * l, 2 * r);
    gl.uniform2f(U.cen, X, Y);
    gl.uniform1f(U.H, H);
    gl.uniform1f(U.t, (t + x.ph * 7) % 1000);
    gl.uniform1f(U.al, Math.min(1, x.a * 1.25) * S.vu);
    gl.uniform1f(U.cl, v.clavier);
    gl.uniform1f(U.tr, v.traine + BON.traine * 0.6);
    gl.uniform1f(U.vif, x.etat === 'dort' ? 0 : 0.5 + 0.5 * Math.sin(t * 2.4 + x.ph) + x.eclat);
    gl.uniform1f(U.ty, x.car.signe);
    gl.uniform1f(U.ye, 1.3);
    tourner(gl, U, x);
    gl.uniform3f(U.fe, 0, 0, vol.w * 0.13);
    gl.uniform4f(U.go, 0, 0, 0, 0);
    gl.uniform1f(U.bo, 0);
    baguette(gl, U, x, X, Y, H, 2 * S.dp);
    gl.uniform4f(U.te, v.tete[0], v.tete[1], v.tete[2], 0);
    gl.uniform4f(U.ma, v.d[0], v.d[1], v.g[0], v.g[1]);
    gl.uniform4f(U.oe, v.yeux[0], v.yeux[1], v.yeux[2] * (x.clin < 0.13 && x.etat !== 'dort' ? 0.08 : 1), 0);
    const but = x.etat === 'attend' ? [1, 0.72, 0.3] : x.c.map(y => (x.etat === 'dort' ? y * 0.62 : y * 0.95));
    x.co = (x.co || but).map((y, i) => y + (but[i] - y) * 0.08);
    gl.uniform3fv(U.co, x.co);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.disable(gl.SCISSOR_TEST);
}
