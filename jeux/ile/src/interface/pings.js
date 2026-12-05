// [interface/pings.js] Le multi agréable (V3.5) : pseudos toujours affichés, joueurs démarqués sur les cartes, pings (Ici, J'arrive, Aide, Danger, Attaque, Repli).
// Contrat du ping (le même qu'au lobby, atelier/ath/LISEZMOI.md) : dans l'état multi que la partie envoie déjà (la présence), un champ facultatif `pg` = { n, t, x, y, z } :
// n entier qui monte à chaque ping de ce joueur, t le type, (x, y, z) le point du monde en mètres. Il reste 7 s, puis `pg: null`. Une version plus ancienne ignore le champ.
// Rien de ce qui arrive n'est de confiance : n entier, t connu dans ATH.PINGS, x y z finis de moins de 2000, au plus 12 pings gardés.
const PGDUR = 7000;
const PGCOL = ['#ff6a3d', '#3fa9ff', '#5fd068', '#ffd93b', '#c58aff', '#ff7ac6'];
const PG = { n: 0, cur: null, out: 0, list: [], last: {} };
const nmNet = v =>
  String(v || '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, 16);
// V3.6 : le faux coéquipier du menu DEV (FK.on) : un pair de plus pour l'écran seulement (pseudo, cartes, alliés, pings par pgRecu comme s'ils venaient du réseau) ;
// il n'est pas dans sim.others : jamais sur le réseau, ni dans les règles (dégâts, bourses, vagues)
const FK = { on: false, f: null, o: null, t: 0, n: 0 };
function fauxTick(now) {
  if (!running || !sim || !save.dev) FK.on = false;
  if (!FK.on) {
    if (FK.o) PG.list = PG.list.filter(o => o.auteur !== 'faux');
    FK.f = FK.o = null;
    FK.n = 0;
    delete PG.last.faux;
    return;
  }
  const dt = FK.f ? Math.min(0.1, Math.max(0, (now - FK.t) / 1000)) : 0,
    h = sim.hero;
  FK.t = now;
  if (!FK.f) FK.f = ATH.fauxCoeq(11);
  const q = FK.f.pas(dt, h.x, h.z),
    lim = R_ISLE - 2,
    cl = (x, z) => {
      const r = Math.hypot(x, z);
      return r > lim ? [(x * lim) / r, (z * lim) / r] : [x, z];
    },
    [x, z] = cl(q.x, q.z);
  FK.o = {
    id: 'faux',
    nm: FK.f.nom,
    el: h.el === 'eau' ? 'feu' : 'eau',
    x,
    y: topAt(sim, x, z),
    z,
    yaw: Math.atan2(-q.dx, -q.dz),
    vp: 100
  };
  // (effets) Léa ramasse les orbes qu'elle croise : l'orbe disparaît et TON choix s'ouvre avec son pseudo (comme si un vrai coéquipier l'avait ramassée)
  for (const p of sim.pups)
    if (p.t > 0 && Math.hypot(p.x - x, p.z - z) < BAL.pupR) {
      p.t = 0;
      effetsRamasse(false, 'faux', '');
    }
  const g = FK.f.ping(dt);
  if (g) {
    const [px, pz] = cl(g.x, g.z);
    pgRecu(
      'faux',
      {
        n: ++FK.n,
        t: g.t,
        x: Math.round(px * 10) / 10,
        y: Math.round(topAt(sim, px, pz) * 10) / 10,
        z: Math.round(pz * 10) / 10
      },
      FK.o
    );
  }
}
// les vrais joueurs (pas les bots) qui sont avec moi dans la partie
const autresJoueurs = () => Object.keys(sim.others).filter(k => !sim.others[k].bot);
// le point que vise le viseur : le sol, un mur ou une défense sur 60 m, sinon un point à 40 m devant ; « Aide » : ma position
function pingPoint(type) {
  const h = sim.hero;
  if (type === 'aide') return [h.x, h.y, h.z];
  const c = Math.cos(h.pitch),
    d = [-Math.sin(h.yaw) * c, Math.sin(h.pitch), -Math.cos(h.yaw) * c],
    e = [h.x, h.y + h.eye, h.z];
  for (let t = 0.5; t <= 60; t += 0.5) {
    const x = e[0] + d[0] * t,
      y = e[1] + d[1] * t,
      z = e[2] + d[2] * t;
    if (Math.hypot(x, z) > R_ISLE) break;
    const g = topAt(sim, x, z);
    if (y <= g) return [x, g, z];
    if (y < 3.5 && sim.towers.some(q => Math.hypot(x - q.x, z - q.z) < 1.3)) return [x, y, z];
  }
  const x = e[0] + d[0] * 40,
    z = e[2] + d[2] * 40,
    k = Math.hypot(x, z) > R_ISLE - 1 ? (R_ISLE - 1) / Math.hypot(x, z) : 1;
  return [x * k, topAt(sim, x * k, z * k), z * k];
}
// l'ATH a décidé d'envoyer un ping (toucher : Ici ; roue : les autres)
function pingEnvoi(type) {
  if (!running || !ATH.PINGS[type]) return; // V3.6 : seul aussi, le ping s'affiche chez moi (rien ne part : PG.cur n'est publié qu'à plusieurs)
  const p = pingPoint(type).map(v => Math.round(v * 10) / 10),
    now = performance.now();
  PG.n++;
  PG.out = now;
  PG.cur = { n: PG.n, t: type, x: p[0], y: p[1], z: p[2] };
  PG.list.push({
    id: 'moi:' + PG.n,
    auteur: 'moi',
    nom: nmNet(LOBBY.multi && LOBBY.multi.nom) || 'Moi',
    type,
    x: p[0],
    y: p[1],
    z: p[2],
    t0: now
  });
}
// un ping lu dans l'état d'un autre joueur (appelé par netTick)
function pgRecu(peer, g, o) {
  if (!g || typeof g !== 'object' || !Number.isInteger(g.n) || typeof g.t !== 'string' || !ATH.PINGS[g.t]) return;
  if (![g.x, g.y, g.z].every(v => Number.isFinite(v) && Math.abs(v) < 2000)) return;
  if (PG.last[peer] === g.n) return; // déjà vu (ou déjà expiré)
  PG.last[peer] = g.n;
  PG.list.push({
    id: peer + ':' + g.n,
    auteur: String(peer),
    nom: nmNet(o.nm) || HEROS_NOM[o.el] || o.el,
    type: g.t,
    x: g.x,
    y: g.y,
    z: g.z,
    t0: performance.now()
  });
  while (PG.list.length > 12) PG.list.shift();
}
// les joueurs, avec la couleur de chacun : celle de son héros, ou une couleur à lui quand deux joueurs ont le même héros (comme au lobby)
function joueursListe() {
  const h = sim.hero,
    L = [
      {
        id: 'moi',
        nom: nmNet(LOBBY.multi && LOBBY.multi.nom) || HEROS_NOM[h.el],
        moi: true,
        couleur: elc(elOf(h)),
        x: h.x,
        y: h.y,
        z: h.z,
        yaw: h.yaw
      }
    ];
  for (const k of autresJoueurs().sort()) {
    const o = sim.others[k];
    L.push({
      id: k,
      nom: nmNet(o.nm) || HEROS_NOM[o.el] || o.el,
      couleur: elc(elOf(o)),
      x: o.x,
      y: o.y,
      z: o.z,
      yaw: o.yaw
    });
  }
  if (FK.o)
    L.push({ id: 'faux', nom: FK.o.nm, couleur: elc(elOf(FK.o)), x: FK.o.x, y: FK.o.y, z: FK.o.z, yaw: FK.o.yaw });
  const n = {};
  for (const q of L) n[q.couleur] = (n[q.couleur] || 0) + 1;
  L.forEach((q, i) => {
    if (n[q.couleur] > 1 && !q.moi) q.couleur = PGCOL[i % PGCOL.length];
  });
  return L;
}
// un point du monde sur l'écran du jeu (repère de ath.taille()) : { sx, sy, dist, derriere } ; derrière la caméra, la projection est donnée en miroir (l'ATH la remet à l'endroit)
const PV = new THREE.Vector3();
function projMonde(x, y, z, w, h) {
  PV.set(x, y, z).applyMatrix4(camera.matrixWorldInverse);
  const dist = Math.hypot(x - camera.position.x, y - camera.position.y, z - camera.position.z),
    k = Math.tan((camera.fov * Math.PI) / 360);
  if (PV.z < -0.1)
    return {
      sx: (w / 2) * (1 + PV.x / (-PV.z * k * (w / h))),
      sy: (h / 2) * (1 - PV.y / (-PV.z * k)),
      dist,
      derriere: false
    };
  return { sx: w / 2 - PV.x * 100, sy: h / 2 + PV.y * 100, dist, derriere: true };
}
// la mini-carte et la grande : moi en flèche blanche, les autres à leur couleur avec leur initiale, les pings actifs
function carteJoueurs(mg, X, Z, big) {
  const J = joueursListe().map(
      q => Object.assign({ cap: -q.yaw - Math.PI / 2 }, q, { y: q.z }) // sur le plan : (x, z)
    ),
    P = PG.list.map(o => ({ type: o.type, x: o.x, y: o.z }));
  ATH.dessineJoueurs(mg, J, (x, z) => ({ x: X(x), y: Z(z) }), P, { taille: 208, echelle: big ? 0.6 : 1 });
}
// à chaque image : le bouton Ping (seulement à plusieurs), les pseudos et les pings
function multiAth(now) {
  PG.list = PG.list.filter(o => now - o.t0 < PGDUR + 500);
  if (PG.out && now - PG.out > PGDUR) {
    PG.out = 0;
    PG.cur = null;
  }
  fauxTick(now);
  const on = !!running && !!sim; // V3.6 : le bouton Ping est là même seul
  ath.multi(on);
  if (!on) {
    ath.pseudos([]);
    ath.pings([]);
    return;
  }
  camera.updateMatrixWorld();
  camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); // le moteur ne la refait qu'au rendu : une image de retard sinon
  const T = ath.taille();
  ath.pseudos(
    joueursListe()
      .filter(q => !q.moi)
      .map(q => Object.assign({ id: q.id, nom: q.nom, couleur: q.couleur }, projMonde(q.x, q.y + 2.4, q.z, T.w, T.h)))
  );
  ath.pings(
    PG.list.map(o =>
      Object.assign({ id: o.id, auteur: o.auteur, nom: o.nom, type: o.type }, projMonde(o.x, o.y + 0.6, o.z, T.w, T.h))
    )
  );
}
