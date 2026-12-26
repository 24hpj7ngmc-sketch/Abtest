// [lobby/paliers.js] (V19.20, « les niveaux de l'île », commande du master créa du 8/12, étape 1 ; choix de Grand Dieu tout-puissant : 1a, 2a, 3a)
// Les 6 paliers de l'île (le niveau = l'évolution, 1 à 6), sur la grande île (ILG : son île d'essai « au maximum », ou celle qu'on visite) ; les vraies îles ne changent pas (palN() = 0).
// Chaque palier ajoute un paysage et change le ciel :
//   1 une prairie et des bosquets, l'aube claire ; 2 la grande forêt, un matin bleu ; 3 les collines et la rivière, le grand jour doré ;
//   4 le lac et les cascades, l'après-midi et l'astre à anneau ; 5 la montagne enneigée, le crépuscule céleste (celui d'avant) ; 6 des îlots qui flottent autour de l'île, une nuit d'aurores.
// L'île grandit de 225 m (1) à 450 m (6) (ilR, lobby/terrain.js) ; la montagne : une colline au 1 et au 2, des rochers au 3 et au 4, la neige à partir du 5.
// Branché dans : ilR (lobby/terrain.js), TERRA (lobby/portails.js : montagne, lac), terrDraw (la neige), payRivers (lobby/paysage-chemins.js), pksCollines et packsDans
// (lobby/packs.js : collines, forêt), envSet (lobby/taverne.js : le ciel), paySky (l'astre).
// Menu DEV « Niveau 1 à 6 » (V26.3, ses îles d'essai) : palMettre change vraiment l'île. palVoir, l'aperçu d'avant (rien n'est sauvegardé : window.__palApercu, persist), ne sert plus qu'aux tests et aux captures.
var PALI = { n: 0, ilots: null };
// le palier du paysage de l'île affichée : 0 = le paysage d'avant (vraies îles)
function palN() {
  return ILG ? Math.max(1, Math.min(6, save.evo || 1)) : 0;
}
// ce que chaque palier ajoute (vrai pour les vraies îles : tout comme avant)
function palA(k) {
  const n = palN();
  return !n || n >= k;
}
// la montagne : une colline (1, 2), des rochers (3, 4), la grande montagne (5, 6)
function palMont() {
  return [1, 0.32, 0.36, 0.62, 0.7, 1, 1][palN()];
}
// les ciels (même forme que ENV[1] : sky = [haut, milieu, horizon, aurore, soleil, étoiles], cld, fog, hemi, sun, rim ; aur : la force des aurores)
var PALCIEL = [
  null,
  // 1 l'aube claire
  {
    sky: [0x3c5aa6, 0x93b0e6, 0xffd2b4, 0x33bf9e, 0xffd9b0, 0.2],
    cld: [0x9a96cc, 0xfff2ea, 0xffd2bc],
    fog: 0xd9cbe2,
    hemi: [0xeef0ff, 0x8a8aa8, 0.92],
    sun: [0xffe0c4, 0.85],
    rim: [0xffb49c, 0.3],
    aur: 0
  },
  // 2 le matin bleu
  {
    sky: [0x2468d2, 0x6eb0f0, 0xd2ecff, 0x33bf9e, 0xfff4dc, 0],
    cld: [0xa6c4e8, 0xffffff, 0xeaf4ff],
    fog: 0xc0daf0,
    hemi: [0xf2f8ff, 0x80987e, 0.96],
    sun: [0xfff6e8, 0.9],
    rim: [0xc4e2ff, 0.25],
    aur: 0
  },
  // 3 le grand jour doré
  {
    sky: [0x2c68c2, 0x86bce8, 0xffe4a2, 0x33bf9e, 0xffd27a, 0],
    cld: [0xcdbd96, 0xfffaea, 0xffe2a4],
    fog: 0xe4d8b4,
    hemi: [0xfff4dc, 0x8a8a62, 0.96],
    sun: [0xffe2a0, 1],
    rim: [0xffc472, 0.35],
    aur: 0
  },
  // 4 l'après-midi, l'astre à anneau
  {
    sky: [0x34509e, 0x8c98dc, 0xffc6a0, 0x33bf9e, 0xffc890, 0.25],
    cld: [0x8c82c2, 0xffece4, 0xffd0b0],
    fog: 0xd6b9cc,
    hemi: [0xeee4ff, 0x80709a, 0.88],
    sun: [0xffdcb8, 0.85],
    rim: [0xffa892, 0.32],
    aur: 0.5
  },
  // 5 le crépuscule céleste (celui d'avant) : rempli au chargement avec ENV[1]
  null,
  // 6 la nuit d'aurores et d'étoiles (l'île reste bien éclairée)
  {
    sky: [0x040a26, 0x15235e, 0x3a4290, 0x3dffb4, 0xa8bcff, 1.7],
    cld: [0x1c2458, 0x55609e, 0x58d8bc],
    fog: 0x2c3168,
    hemi: [0xb4c0ff, 0x48507e, 0.95],
    sun: [0xd2dcff, 0.72],
    rim: [0x6effd0, 0.42],
    aur: 5
  }
];
// le ciel du palier (ou null : le ciel d'avant)
function palCiel(n0) {
  const n = n0 || palN();
  if (!n) return null;
  if (!PALCIEL[5]) {
    const E = ENV[1];
    PALCIEL[5] = { sky: E.sky, cld: E.cld, fog: E.fog, hemi: E.hemi, sun: E.sun, rim: E.rim, aur: 1 };
  }
  return Object.assign({}, ENV[1], PALCIEL[n]);
}
// ---- l'aperçu (DEV, son île d'essai) : l'île refaite au palier n, comme une île neuve de ce niveau (le village au niveau, le relief de base) ; rien n'est sauvegardé
function palOk() {
  return !!(ILG && consOn() && PKS && PKS.on);
}
function palVoir(n, anime) {
  if (!palOk()) {
    toast("L'aperçu des paliers se fait sur ton île d'essai au maximum (packs allumés)");
    return false;
  }
  n = Math.max(1, Math.min(6, n | 0));
  PALI.n = n;
  window.__palApercu = n; // persist() n'écrit plus rien
  const d0 = save.dev,
    avant = anime ? palAvant() : null;
  save.dev = true;
  try {
    if (CONS.B) consLacher();
    save.evo = n;
    MHc = mountH();
    terrSetR(ilR(n));
    mountSet(MHc);
    vilDemo(null, false, true); // le village au niveau du palier (le Hall à n)
    save.evo = n;
    citNiveau(n);
    if (typeof citVue === 'function') citVue();
    terrLocks();
    packsRelief('base'); // les collines du palier
    LB.envP = ''; // le ciel est refait
    envSet(1);
    payMark();
    PKS.sig = '';
    PKS.refaire = 0.5;
  } catch (e) {
    console.error(e);
  }
  save.dev = d0;
  lobSpawn();
  lobSync();
  if (avant) palGrandir(avant, n);
  else toast('Aperçu : palier ' + n + ' (rien n’est sauvegardé)');
  return true;
}
// ---- (V26.3, « Niveau 1 à 5, c'est bloqué ») les boutons « Niveau 1 à 6 » du menu DEV : l'île d'essai passe VRAIMENT à ce niveau (sauvegardé, vu par un pote).
// Monter : le Hall au niveau n, puis ilCheck comme « Évolution +1 » (le village s'écarte, l'île grandit). Descendre : le village se resserre, un bâtiment garde au plus le niveau de l'île,
// les décors hors de l'île rentrent dans l'inventaire, les collines de base sont refaites. Avant de descendre, une copie de l'île (PAL_CLE) : « Mon île d'avant » la rend.
const PAL_CLE = 'ile5-retour-niveau';
function palCopieLire() {
  try {
    const C = JSON.parse(localStorage.getItem(PAL_CLE) || 'null'),
      e = ESSAI.essai();
    return C && e && C.id === e.id && typeof C.s === 'string' ? C : null;
  } catch (_) {
    return null;
  }
}
// la copie de l'île la plus haute est gardée tant qu'on n'est pas remonté jusqu'à elle : descendre deux fois de suite ne la perd pas
function palCopier() {
  const e = Math.max(1, Math.min(6, save.evo || 1)),
    C = palCopieLire();
  if (C && C.e > e) return true;
  persist();
  try {
    const s = localStorage.getItem('ile5-save');
    if (!s) return false;
    localStorage.setItem(PAL_CLE, JSON.stringify({ id: ESSAI.essai().id, e, t: Date.now(), s }));
    return true;
  } catch (_) {
    return false;
  }
}
function palMettre(n) {
  if (!consOn() || window.__bascule) return (toast('Seulement chez toi, sur une île d’essai'), false);
  n = Math.max(1, Math.min(6, n | 0));
  const e0 = Math.max(1, Math.min(6, save.evo || 1)),
    H = save.vil.find(B => B.t === 'hall' && !B.o);
  if (n === e0 && (!H || lvOf(H) === n)) return (toast('Ton île est déjà au niveau ' + n), false);
  if (n < e0 && !palCopier()) return (toast('Pas de place pour garder une copie de ton île : rien n’a changé'), false);
  if (CONS.B) consLacher();
  if (PALM.on) palMonteeFin();
  if (H) {
    H.l = n;
    delete H.ch;
  }
  if (n >= e0) {
    if (H) vilRe(H);
    else save.evo = n;
    ilCheck();
    toast('Ton île est au niveau ' + n);
    return true;
  }
  // le lac part avec sa montagne ; l'eau versée ailleurs reste
  if (n < 4 && save.eauLac) {
    for (let q = 0; q < NV; q++) if (MH0[q] < -0.5) EAU.W[q] = 0;
    delete save.eauLac;
  }
  save.evo = n;
  for (const B of save.vil)
    if (CAT[B.t].up && !B.o && lvOf(B) > n) {
      B.l = n;
      delete B.ch;
    }
  MHc = mountH();
  terrSetR(ilR(n));
  citInit(); // la Citadelle au niveau de l'île, sa place ramenée sur l'île s'il le faut
  if (typeof citVue === 'function') citVue();
  for (const B of save.vil.slice())
    if (!CAT[B.t].up && !CAT[B.t].place && !B.o && Math.hypot(B.x, B.z) > RI - 6) {
      invAjoute(B.t);
      vilDel(B);
    }
  vilEcarte(e0, n);
  for (const B of save.vil) if (CAT[B.t].up) vilRe(B);
  if (!solPlat()) packsRelief('base');
  mountSet(MHc);
  ilezSuite(); // le relief, la nature, l'eau, le joueur et la sauvegarde suivent (lobby/ile-zero.js)
  LB.envP = '';
  envSet(1);
  terrSave();
  lobSpawn();
  persist();
  lobSync();
  toast('Ton île est au niveau ' + n + ' · « Mon île d’avant » la rend comme elle était');
  toastT = 5;
  return true;
}
// l'île d'avant la descente revient (la page se recharge) ; celle qu'on quitte devient le point de retour du menu DEV, pour changer d'avis
function palRendre() {
  const C = palCopieLire();
  if (!C || !consOn() || window.__bascule) return (toast('Pas d’île d’avant à rendre'), false);
  if (!ldvRetourPrendre(true)) return false;
  ldvRemettre(C.s);
  if (!window.__sansRecharger) location.reload();
  return true;
}
// les boutons du menu DEV (lobby/dev.js)
function palDevHtml(B) {
  if (!consOn()) return '';
  const C = palCopieLire();
  return C ? B('palR', 'Mon île d’avant (niveau ' + C.e + ')') : '';
}
function palDev(a) {
  if (a === 'palR') {
    palRendre();
    return true;
  }
  if (!/^pal[1-6]$/.test(a)) return false;
  palMettre(+a[3]);
  return true;
}
// ---- les îlots qui flottent autour de l'île (palier 6) : un dessus d'herbe, un dessous de roche en pointe, quelques sapins ; ils montent et descendent doucement
function palIlots() {
  const on = palN() >= 6;
  if (!on) {
    if (PALI.ilots) PALI.ilots.visible = false;
    return;
  }
  if (!PALI.ilots || PALI.ilots.userData.R !== RI) {
    if (PALI.ilots) lob.remove(PALI.ilots);
    const G = new THREE.Group(),
      herbe = new THREE.MeshLambertMaterial({ color: 0x6fae5e }),
      roche = new THREE.MeshLambertMaterial({ color: 0x8d88a6 }),
      or = new THREE.MeshLambertMaterial({ color: 0xffd36a, emissive: 0x7a5410 }),
      sapin = new THREE.MeshLambertMaterial({ color: 0x2f6b4a }),
      tronc = new THREE.MeshLambertMaterial({ color: 0x6b4a32 }),
      L = [
        [0.35, 55, 22, 24],
        [1.25, 80, 38, 16],
        [2.1, 50, 14, 28],
        [2.85, 95, 46, 14],
        [3.7, 62, 28, 21],
        [4.55, 48, 10, 26],
        [5.4, 85, 34, 18],
        [6.0, 70, 52, 12]
      ];
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const [a, d, y, r] of L) {
      const g = new THREE.Group(),
        top = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 2.2, 10), herbe),
        bas = new THREE.Mesh(new THREE.ConeGeometry(r * 0.9, r * 1.7, 10), roche);
      bas.rotation.x = Math.PI;
      bas.position.y = -1.1 - r * 0.85;
      g.add(top, bas);
      // une veine d'or sous la roche
      const v = new THREE.Mesh(new THREE.ConeGeometry(r * 0.25, r * 0.7, 6), or);
      v.rotation.x = Math.PI;
      v.position.set(r * 0.3, -1.1 - r * 1.35, 0);
      g.add(v);
      const nt = Math.max(1, Math.round(r / 5));
      for (let i = 0; i < nt; i++) {
        const t = new THREE.Group(),
          h = 5 + rnd() * 5,
          b = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, h * 0.35, 6), tronc),
          f = new THREE.Mesh(new THREE.ConeGeometry(h * 0.28, h * 0.8, 7), sapin);
        b.position.y = h * 0.17;
        f.position.y = h * 0.35 + h * 0.4;
        t.add(b, f);
        const aa = rnd() * 6.28,
          q = rnd() * r * 0.65;
        t.position.set(Math.cos(aa) * q, 1.1, Math.sin(aa) * q);
        g.add(t);
      }
      const R = RI + d;
      g.position.set(Math.sin(a) * R, y, -Math.cos(a) * R);
      g.userData.y0 = y;
      g.userData.ph = a * 1.7;
      G.add(g);
    }
    G.userData.R = RI;
    PALI.ilots = G;
    lob.add(G);
  }
  PALI.ilots.visible = true;
}
// à chaque image (lobby/boucle.js) : les îlots flottent
function palTick() {
  if (palN() >= 6 || PALI.ilots) palIlots();
  if (!PALI.ilots || !PALI.ilots.visible) return;
  const t = performance.now() / 1000;
  for (const g of PALI.ilots.children) g.position.y = g.userData.y0 + Math.sin(t * 0.35 + g.userData.ph) * 1.6;
}
// la neige du palier 5 et 6 : la montagne au-dessus de 16 m (lobby/packs.js : rien n'y pousse, ni arbre ni touffe)
function palNeige(x, z) {
  if (palN() < 5) return false;
  const i = Math.max(0, Math.min(VN, Math.round((x + VH) / VC))),
    j = Math.max(0, Math.min(VN, Math.round((z + VH) / VC)));
  return MH[i + j * VW] > 16;
}

// ================= (V19.21, étape 2) « L'ÎLE GRANDIT SOUS TES YEUX » =================
// Quand une île passe au niveau suivant (ilCheck, lobby/evolution.js ; ou « Voir l'île grandir » dans le menu DEV), environ 12 s. Depuis la V26.0, sur toutes les îles, et
// chez ceux qui sont dessus (islVisit, lobby/multi.js) ou dont un adjoint a amélioré le Hall (crewHomeApply, lobby/crew.js) ; hors grande île : même ciel, pas de nom de paysage.
// la caméra monte et tourne autour de l'île ; le sol s'étend jusqu'au nouveau bord ; le relief (collines, montagne) et la forêt poussent ; les bâtiments surgissent
// du centre vers le bord ; les îlots montent du vide (palier 6) ; le ciel passe à celui du nouveau palier ; une fanfare (MUSIQUE 'montee') ; « NIVEAU n » à l'écran.
// L'île est déjà dans son nouvel état (sauvegarde, réseau) : seul le dessin est animé (le terrain affiché, l'échelle de la forêt, des bâtiments, des îlots).
const PALNOM = [
  '',
  'La prairie',
  'La grande forêt',
  'Les collines et la rivière',
  'Le lac et les cascades',
  'La montagne enneigée',
  'Les îlots du ciel'
];
var PALM = { on: false };
const palEase = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k)),
  palK = (t, a, b) => palEase((t - a) / (b - a));
// l'île d'avant (son rayon, son ciel), gardée juste avant de changer de niveau
function palAvant() {
  return { R: RI, e: Math.max(1, Math.min(6, save.evo || 1)), x: LB.x, z: LB.z, yaw: LB.yaw };
}
function palGrandir(avant, e1) {
  if (!LB.on || !TP || PALM.on) return false;
  const VX = new Float32Array(NV),
    VZ = new Float32Array(NV),
    RG = new Float32Array(NV);
  for (let i = 0; i < NV; i++) {
    VX[i] = -VH + (i % VW) * VC;
    VZ[i] = -VH + Math.floor(i / VW) * VC;
    RG[i] = Math.hypot(VX[i], VZ[i]);
  }
  PALM = {
    on: true,
    t: 0,
    T: 12,
    e0: avant.e,
    e1,
    R0: Math.min(avant.R, RI),
    R1: RI,
    VX,
    VZ,
    RG,
    D: new Float32Array(NV),
    C1: TCo.slice(), // les couleurs et l'éclairage du sol final : ils arrivent avec le relief
    N1: TNo.slice(),
    E0: ILG ? palCiel(avant.e) : null, // (une île de taille normale garde son ciel)
    E1: ILG ? palCiel(e1) : null,
    x: LB.x,
    z: LB.z,
    yaw: LB.yaw,
    pitch: LB.pitch,
    a0: Math.PI - 0.55, // la caméra part du nord (côté Citadelle) : le village devant, la montagne derrière
    loin: PKS_LOIN.loin
  };
  PKS_LOIN.loin = 1200;
  // les bâtiments surgissent du centre vers le bord, entre 5 et 8,5 s (u.pop < 0 : minuscules jusque-là, lobby/boucle.js)
  for (const g of vilV.values()) {
    const d = Math.hypot(g.position.x, g.position.z);
    g.userData.pop = -(5 + (3.5 * d) / RI) * 3.2;
    g.scale.setScalar(0.05);
  }
  if (typeof CITV !== 'undefined' && CITV) CITV.userData.palS = 1;
  try {
    MUSIQUE.jouer('montee');
    MUSIQUE.combat(true);
  } catch (_) {}
  SND.play('win');
  palBanniere(e1);
  palEcran(true);
  return true;
}
// « NIVEAU n » et le nom du paysage, au milieu de l'écran (fondu)
function palBanniere(n) {
  let d = document.getElementById('palBan');
  if (!d) {
    d = document.createElement('div');
    d.id = 'palBan';
    d.style.cssText =
      'position:fixed;left:0;right:0;top:22%;text-align:center;pointer-events:none;z-index:60;color:#fff;font-weight:800;' +
      'text-shadow:0 2px 12px rgba(40,20,90,.85),0 0 30px rgba(255,210,120,.55);opacity:0;transition:opacity 1.2s';
    document.body.appendChild(d);
  }
  d.innerHTML =
    '<div style="font-size:15px;letter-spacing:.3em;color:#ffe39a">L’ÎLE GRANDIT</div>' +
    '<div style="font-size:46px;letter-spacing:.08em">NIVEAU ' +
    n +
    '</div>' +
    '<div style="font-size:19px;margin-top:4px">' +
    (ILG ? PALNOM[n] : '') +
    '</div>';
  setTimeout(() => (d.style.opacity = '1'), 1500);
  setTimeout(() => (d.style.opacity = '0'), 8500);
}
// le ciel entre deux paliers (k de 0 à 1)
function palCielMix(A, B, k) {
  const c = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k),
    v = (a, b) => {
      const q = c(a, b);
      return new THREE.Vector3(q.r, q.g, q.b);
    },
    f = (a, b) => a + (b - a) * k,
    U = lskyU;
  U.cTop.value = v(A.sky[0], B.sky[0]);
  U.cMid.value = v(A.sky[1], B.sky[1]);
  U.cHor.value = v(A.sky[2], B.sky[2]);
  U.cAur.value = v(A.sky[3], B.sky[3]);
  U.cSun.value = v(A.sky[4], B.sky[4]);
  U.kStar.value = f(A.sky[5], B.sky[5]);
  if (U.kAur) U.kAur.value = f(A.aur === undefined ? 1 : A.aur, B.aur === undefined ? 1 : B.aur);
  lcldU.cLo.value = v(A.cld[0], B.cld[0]);
  lcldU.cHi.value = v(A.cld[1], B.cld[1]);
  lcldU.cGl.value = v(A.cld[2], B.cld[2]);
  const fog = c(A.fog, B.fog);
  lcldU.fogCol.value = fog;
  lob.fog.color.copy(fog);
  lob.background.copy(fog);
  lHemi.color.copy(c(A.hemi[0], B.hemi[0]));
  lHemi.groundColor.copy(c(A.hemi[1], B.hemi[1]));
  lHemi.intensity = f(A.hemi[2], B.hemi[2]);
  lSunL.color.copy(c(A.sun[0], B.sun[0]));
  lSunL.intensity = f(A.sun[1], B.sun[1]);
  lRimL.color.copy(c(A.rim[0], B.rim[0]));
  lRimL.intensity = f(A.rim[1], B.rim[1]);
}
// à chaque image (lobby/boucle.js, après la caméra du joueur) : rend vrai pendant la montée (la caméra est alors la sienne)
function palMontee(dt) {
  const M = PALM;
  if (!M.on) return false;
  M.t += Math.min(dt, 0.1);
  const t = M.t,
    fin = t >= M.T,
    rk = palK(t, 1, 5.2),
    Rc = M.R0 + (M.R1 - M.R0) * rk,
    g = fin ? 1 : 0.04 + 0.96 * palK(t, 2.6, 7.6);
  // le joueur attend (la cinématique le montre de haut)
  LB.x = M.x;
  LB.z = M.z;
  // le terrain affiché : le disque jusqu'à Rc, le relief × g (HTT, la vraie hauteur, ne change pas : la forêt, les rivières et le reste sont déjà à leur place)
  const D = M.D;
  for (let i = 0; i < NV; i++) {
    const r = M.RG[i];
    D[i] = fin || r < Rc - 5 ? HTT[i] * g : 0;
  }
  for (let k = 0; k < TIDX.length; k++) {
    const i = TIDX[k],
      r = M.RG[i];
    if (fin || r <= Rc) {
      TP[k * 3] = VPX[i];
      TP[k * 3 + 2] = VPZ[i];
    } else {
      TP[k * 3] = (M.VX[i] * Rc) / r;
      TP[k * 3 + 2] = (M.VZ[i] * Rc) / r;
    }
    TP[k * 3 + 1] = fin ? HTT[i] : D[i];
  }
  // un sol d'herbe à plat qui prend ses couleurs (roche, neige, sable) et ses pentes en montant
  const gc = fin ? 1 : palK(t, 3, 8.2),
    G0 = TC.b;
  if (M.C1.length === TCo.length)
    for (let k = 0; k < TCo.length; k += 3) {
      TCo[k] = G0[0] + (M.C1[k] - G0[0]) * gc;
      TCo[k + 1] = G0[1] + (M.C1[k + 1] - G0[1]) * gc;
      TCo[k + 2] = G0[2] + (M.C1[k + 2] - G0[2]) * gc;
      const nx = M.N1[k] * g,
        ny = 1 + (M.N1[k + 1] - 1) * g,
        nz = M.N1[k + 2] * g,
        l = 1 / Math.hypot(nx, ny, nz);
      TNo[k] = nx * l;
      TNo[k + 1] = ny * l;
      TNo[k + 2] = nz * l;
    }
  for (const n of ['position', 'normal', 'color']) terrM.geometry.getAttribute(n).needsUpdate = true;
  const Rv = fin ? RI : Rc;
  lUnder.scale.setScalar((lUnderK * Rv) / 38);
  lWater.scale.setScalar(Rv - 1.2);
  for (const I of lIsles) {
    const q = (Rv + 40) / 78;
    I.g.position.x = I.p[0] * q;
    I.g.position.z = I.p[2] * q;
  }
  // la forêt, l'herbe et les rivières poussent avec le relief
  if (PKS.foret) PKS.foret.scale.y = g;
  if (PKS.herbe && PKS.herbe.grp) PKS.herbe.grp.scale.y = g;
  if (PAY && !PKS.on) PAY.root.scale.y = g; // (V26.0) sans les packs : les arbres, les rochers et les habitants montent avec le sol
  if (PAY) for (const R of PAY.riv) R.m.visible = fin || g > 0.97;
  if (typeof CITV !== 'undefined' && CITV && CITV.userData.palS)
    CITV.scale.setScalar(fin ? 1 : 0.55 + 0.45 * palK(t, 4, 7.5));
  if (PALI.ilots) {
    PALI.ilots.position.y = fin ? 0 : -90 * (1 - palK(t, 6.5, 10));
    PALI.ilots.visible = palN() >= 6;
  }
  // le ciel
  if (M.E0 && M.E1) palCielMix(M.E0, M.E1, fin ? 1 : palK(t, 2, 9));
  // la caméra : elle monte (0 → 1,6 s), tourne autour de l'île, redescend (10 → 12 s)
  const up = palK(t, 0, 1.6) * (1 - palK(t, 10, M.T)),
    a = M.a0 + t * 0.09,
    Rr = Math.max(Rc, M.R0),
    d = Rr * 0.82 + 30,
    h = Rr * 0.46 + 28,
    cx = Math.sin(a) * d,
    cz = Math.cos(a) * d,
    yaw = a, // le regard vers le centre de l'île
    pitch = -Math.atan2(h - 12, d),
    p = lcam.position;
  let dy = yaw - LB.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  lcam.position.set(p.x + (cx - p.x) * up, p.y + (h - p.y) * up, p.z + (cz - p.z) * up);
  lcam.rotation.y = LB.yaw + dy * up;
  lcam.rotation.x = LB.pitch + (pitch - LB.pitch) * up;
  lcam.rotation.z = 0;
  if (fin) palMonteeFin();
  return true;
}
function palMonteeFin() {
  const M = PALM;
  M.on = false;
  PKS_LOIN.loin = M.loin;
  if (PAY) PAY.root.scale.y = 1;
  if (PKS.foret) PKS.foret.scale.y = 1;
  if (PKS.herbe && PKS.herbe.grp) PKS.herbe.grp.scale.y = 1;
  if (typeof CITV !== 'undefined' && CITV) {
    CITV.scale.setScalar(1);
    delete CITV.userData.palS;
  }
  for (const g of vilV.values())
    if (g.userData.pop !== undefined && g.userData.pop < 0) {
      g.userData.pop = undefined;
      g.scale.setScalar(1);
    }
  LB.envP = '';
  envSet(1);
  terrDraw();
  palEcran(false);
  setTimeout(() => {
    try {
      MUSIQUE.combat(false);
      MUSIQUE.jouer('ile');
    } catch (_) {}
  }, 3000);
}
// pendant la cinématique, les boutons et les cadres s'effacent (seuls l'image et « NIVEAU n » restent)
function palEcran(on) {
  let st = document.getElementById('palCineSt');
  if (!st) {
    st = document.createElement('style');
    st.id = 'palCineSt';
    st.textContent =
      'body.palCine *{visibility:hidden!important}body.palCine [data-pal],body.palCine #palBan,body.palCine #palBan *{visibility:visible!important}';
    document.head.appendChild(st);
  }
  renderer.domElement.setAttribute('data-pal', '1'); // l'image de l'île (pas la mini-carte)
  document.body.classList.toggle('palCine', !!on);
}
