// [lobby/gainsvol.js] Les gains qui volent (V17.0, pastilles, chantier G) : les compteurs d'or et d'éclats du bandeau montrent GV.aff (l'affiché), qui rattrape le vrai total
// (save) en comptant ; quand un gain arrive (bulle touchée, retour d'une partie), des pièces (cristaux pour les éclats) partent du bâtiment, en arc, jusqu'au compteur ; le total
// est retenu (GV.retenu) tant qu'elles volent, puis rendu à l'arrivée de la première : le compteur s'allume et monte. Une dépense : l'affiché descend, rouge, « −600 », sans pièces.
// Rien ne bloque (la couche #volC ignore le toucher) ; l'affiché finit toujours sur le vrai total (garde-fou : rien n'est retenu plus de 2,5 s).
const GV = {
  aff: { or: save.gold, ecl: save.sh[tHero] || 0 }, // ce que montre le bandeau (entiers)
  f: { or: save.gold, ecl: save.sh[tHero] || 0 }, // la même chose, en flottant (le comptage)
  retenu: { or: 0, ecl: 0 }, // ce qui est déjà dans save mais qu'une pièce en vol n'a pas encore apporté
  vols: [], // { t0, or, ecl, rendu, ps: [{ el, d, dur, p0, p1, p2, ecl }] }
  d: {}, // le delta montré par compteur : { base, sens, fin, v }
  h: tHero, // le héros dont on montre les éclats
  jeu: null, // 'ile' | 'toit' : un jeu a été ouvert depuis le dernier retour au lobby
  max: 2500, // ms : durée maxi d'une retenue
  duree: 600, // ms d'une pièce
  brille: 1000 // ms : le compteur reste allumé après son dernier mouvement
};
const gvVrai = k => (k === 'or' ? save.gold : save.sh[tHero]) || 0;
// la couche des pièces : dernier enfant de la racine de l'ATH, ne prend aucun toucher
const gvC = document.createElement('div');
gvC.id = 'volC';
ath.racine.appendChild(gvC);
// le jeu ouvert se voit à ses drapeaux (la boucle du lobby ne tourne pas pendant une partie : c'est le retour qui compte)
setInterval(() => {
  const j = jeuOuvert();
  if (j) GV.jeu = j;
}, 100);
// un autre héros : ses éclats sautent à la bonne valeur, sans animation
function gvHeros() {
  if (GV.h === tHero) return;
  GV.h = tHero;
  GV.retenu.ecl = 0;
  GV.f.ecl = GV.aff.ecl = save.sh[tHero] || 0;
  delete GV.d.ecl;
}
// un point du monde → l'écran de l'ATH, ramené dans l'écran (hors champ ou derrière : le bord le plus proche)
function gvDepart(de, T) {
  let x = T.w / 2,
    y = T.h * 0.9;
  if (de) {
    const wy = de.y !== undefined ? de.y : hAt(de.x, de.z) + 3.5,
      p = lobProj(de.x, wy, de.z, T.w, T.h);
    x = Math.max(12, Math.min(T.w - 12, p.sx));
    y = Math.max(12, Math.min(T.h - 12, p.sy));
  }
  return [x, y];
}
// le centre d'un compteur du bandeau dans le repère de l'ATH (décalages de mise en page : justes aussi page tournée)
function gvCible(k, T) {
  let e = null;
  if (k === 'az' || k === 'mb') {
    // la ligne de l'encart de l'île dont la petite étiquette est « Alzium » / « Marbrufle »
    const nom = k === 'az' ? 'Alzium' : 'Marbrufle';
    for (const s of ath.el.encart.querySelectorAll('.s small')) if (s.textContent === nom) e = s.parentNode;
    if (e && !e.offsetParent) e = null;
  } else e = ath.el.band.querySelector('[data-k="' + k + '"]');
  if (!e || !e.offsetParent) return [T.w / 2, 20];
  let x = e.offsetWidth / 2,
    y = e.offsetHeight / 2;
  for (let n = e; n && n !== ath.racine; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return [x, y];
}
// le gain est déjà dans save : on le retient, on lance les pièces ; de = un bâtiment, un point { x, y, z } du monde, ou null (bas du milieu)
function gainsVol(o) {
  o = o || {};
  const or = Math.max(0, Math.round(o.or || 0)),
    ecl = Math.max(0, Math.round(o.ecl || 0)),
    // (ressources) l'Alzium et le Marbrufle : de petits cristaux bleus et des blocs blancs qui volent jusqu'aux lignes « Alzium » et « Marbrufle » de l'encart (sans compteur retenu : ces lignes se redessinent seules)
    az = Math.max(0, Math.round(o.az || 0)),
    mb = Math.max(0, Math.round(o.mb || 0));
  if (!or && !ecl && !az && !mb) return;
  if (document.hidden) return; // rien à voir : le compteur comptera seul
  const T = ath.taille(),
    now = performance.now(),
    v = { t0: now, or, ecl, az, mb, rendu: false, ps: [] },
    p0 = gvDepart(o.de, T);
  GV.retenu.or += or;
  GV.retenu.ecl += ecl;
  for (const k of ['or', 'ecl', 'az', 'mb']) {
    const q = { or, ecl, az, mb }[k];
    if (!q) continue;
    const p2 = gvCible(k, T),
      n = 5 + Math.min(3, Math.floor(q / 100));
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.className = k === 'or' ? 'gv-p' : k === 'ecl' ? 'gv-p gv-e' : 'gv-p gv-' + k;
      el.style.visibility = 'hidden';
      gvC.appendChild(el);
      const sx = p0[0] + (Math.random() - 0.5) * 24,
        sy = p0[1] + (Math.random() - 0.5) * 16;
      v.ps.push({
        el,
        k,
        d: i * 45 + Math.random() * 40,
        dur: GV.duree + (Math.random() - 0.5) * 120,
        p0: [sx, sy],
        // le point de contrôle : un arc qui monte d'abord, puis tombe sur le compteur
        p1: [sx + (p2[0] - sx) * 0.3 + (Math.random() - 0.5) * 70, Math.min(sy, p2[1]) - 40 - Math.random() * 60],
        p2: [p2[0] + (Math.random() - 0.5) * 8, p2[1] + (Math.random() - 0.5) * 6]
      });
    }
  }
  GV.vols.push(v);
}
function gvRendre(v) {
  if (v.rendu) return;
  v.rendu = true;
  GV.retenu.or = Math.max(0, GV.retenu.or - v.or);
  GV.retenu.ecl = Math.max(0, GV.retenu.ecl - v.ecl);
}
// les pièces : position sur la courbe de Bézier à chaque image (transform seulement)
function gvVole(now) {
  for (let j = GV.vols.length - 1; j >= 0; j--) {
    const v = GV.vols[j];
    let vivantes = 0;
    for (let i = v.ps.length - 1; i >= 0; i--) {
      const p = v.ps[i],
        u = (now - v.t0 - p.d) / p.dur;
      if (u >= 1) {
        p.el.remove();
        v.ps.splice(i, 1);
        gvRendre(v); // la première arrivée rend la part retenue : le compteur compte
        continue;
      }
      vivantes++;
      if (u < 0) continue;
      const e = u * u * 0.65 + u * 0.35,
        a = (1 - e) * (1 - e),
        b = 2 * e * (1 - e),
        c = e * e,
        x = a * p.p0[0] + b * p.p1[0] + c * p.p2[0],
        y = a * p.p0[1] + b * p.p1[1] + c * p.p2[1];
      p.el.style.visibility = 'visible';
      p.el.style.transform =
        'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + (1 - u * 0.3).toFixed(2) + ')';
    }
    // garde-fou : rien de retenu plus de 2,5 s
    if (now - v.t0 > GV.max) gvRendre(v);
    if (!vivantes) GV.vols.splice(j, 1);
  }
  if (!GV.vols.length) GV.retenu.or = GV.retenu.ecl = 0;
}
// retour d'une partie : l'affiché n'a pas bougé ; quand le lobby est visible, sans panneau, sans jeu, sans écran de chargement, l'écart part du portail du jeu
function gvRetour() {
  if (!GV.jeu) return;
  if (lobOv() || PORTAILMENU.charge()) return;
  if (jeuOuvert()) return;
  const G = LGAMES.find(g => g.id === GV.jeu);
  GV.jeu = null;
  const or = save.gold - Math.round(GV.f.or) - GV.retenu.or,
    ecl = gvVrai('ecl') - Math.round(GV.f.ecl) - GV.retenu.ecl;
  if (or > 0 || ecl > 0) gainsVol({ de: G ? { x: G.x, z: G.z } : null, or: Math.max(0, or), ecl: Math.max(0, ecl) });
}
// à chaque image du lobby (lobby/boucle.js) : les pièces, la retenue, le comptage
function gvTic(dt) {
  const now = performance.now();
  gvHeros();
  if (document.hidden) {
    for (const v of GV.vols) {
      for (const p of v.ps) p.el.remove();
      gvRendre(v);
    }
    GV.vols.length = 0;
  }
  gvRetour();
  gvVole(now);
  // un retour de partie attend son moment (panneau, chargement) : l'affiché ne bouge pas encore
  if (GV.jeu) return;
  for (const k of ['or', 'ecl']) {
    const cible = gvVrai(k) - GV.retenu[k],
      diff = cible - GV.f[k];
    if (Math.abs(diff) >= 0.5) {
      const avant = Math.round(GV.f[k]),
        sens = diff > 0 ? 1 : -1;
      GV.f[k] += diff * (1 - Math.exp(-Math.max(dt, 0.001) * 9));
      if (Math.abs(cible - GV.f[k]) < 0.5) GV.f[k] = cible;
      let d = GV.d[k];
      if (!d || now > d.fin || d.sens !== sens) d = GV.d[k] = { base: avant, sens, fin: 0, v: 0 };
      d.fin = now + GV.brille;
      d.v = Math.abs(cible - d.base);
    } else GV.f[k] = cible;
    GV.aff[k] = Math.round(GV.f[k]);
  }
}
// ce que lobBandeau() met sur un compteur : { cle, valeur, brille, delta }
function gvStat(k) {
  gvHeros();
  const d = GV.d[k],
    on = d && performance.now() < d.fin;
  return Object.assign(
    { cle: k, valeur: GV.aff[k] },
    on ? { brille: d.sens > 0 ? 'plus' : 'moins', delta: (d.sens > 0 ? '+' : '−') + d.v } : {}
  );
}
