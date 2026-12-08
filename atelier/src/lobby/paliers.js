// [lobby/paliers.js] (V19.20, « les niveaux de l'île », commande du master créa du 8/12, étape 1 ; choix de Grand Dieu tout-puissant : 1a, 2a, 3a)
// Les 6 paliers de l'île (le niveau = l'évolution, 1 à 6), sur la grande île (ILG : son île d'essai « au maximum », ou celle qu'on visite) ; les vraies îles ne changent pas (palN() = 0).
// Chaque palier ajoute un paysage et change le ciel :
//   1 une prairie et des bosquets, l'aube claire ; 2 la grande forêt, un matin bleu ; 3 les collines et la rivière, le grand jour doré ;
//   4 le lac et les cascades, l'après-midi et l'astre à anneau ; 5 la montagne enneigée, le crépuscule céleste (celui d'avant) ; 6 des îlots qui flottent autour de l'île, une nuit d'aurores.
// L'île grandit de 225 m (1) à 450 m (6) (ilR, lobby/terrain.js) ; la montagne : une colline au 1 et au 2, des rochers au 3 et au 4, la neige à partir du 5.
// Branché dans : ilR (lobby/terrain.js), TERRA (lobby/portails.js : montagne, lac), terrDraw (la neige), payRivers (lobby/paysage-chemins.js), pksCollines et packsDans
// (lobby/packs.js : collines, forêt), envSet (lobby/taverne.js : le ciel), paySky (l'astre).
// Outil DEV « Palier 1 à 6 » (sur son île d'essai) : un aperçu ; pendant l'aperçu rien n'est sauvegardé ni envoyé (window.__palApercu, persist) ; « Revenir à mon île » recharge.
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
function palCiel() {
  const n = palN();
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
function palVoir(n) {
  if (!palOk()) {
    toast("L'aperçu des paliers se fait sur ton île d'essai au maximum (packs allumés)");
    return false;
  }
  n = Math.max(1, Math.min(6, n | 0));
  PALI.n = n;
  window.__palApercu = n; // persist() n'écrit plus rien
  const d0 = save.dev;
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
  toast('Aperçu : palier ' + n + ' (rien n’est sauvegardé)');
  return true;
}
// les boutons du menu DEV (lobby/dev.js)
function palDevHtml(B) {
  if (!palOk() && !PALI.n) return '';
  let h = '';
  for (let n = 1; n <= 6; n++) h += B('pal' + n, 'Palier ' + n, PALI.n === n);
  if (PALI.n) h += B('palR', 'Revenir à mon île');
  return h;
}
function palDev(a) {
  if (a === 'palR') {
    window.__palApercu = 0;
    location.reload();
    return true;
  }
  if (!/^pal[1-6]$/.test(a)) return false;
  palVoir(+a[3]);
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
