// [lobby/ile-zero.js] (V25.6, commande ROULETTE_ILE de Grand Dieu tout-puissant : « vider l'île et la mettre à plat depuis la roulette ») Ce que fait la part « L'île » de
// LA ROUE (lobby/roue.js), sur son île d'essai seulement : Sans bâtiments, Île à plat, Île à zéro, Vider l'eau, Relief de base ; et Annuler, qui rend tout en une fois.
// L'île à plat tient dans la sauvegarde : save.sol0 (clé nouvelle, facultative) = { s : la signature du village, p : la place de chaque bâtiment des places } ; solPlat()
// (lobby/portails.js) la lit : le relief de l'île (terraBase) vaut alors zéro, sans montagne ni cascade (ipVoulu) ni lac (eauLac). « Relief de base » l'efface.
// Les places vidées ne montrent plus leur chantier (save.l3.cache, l3Cache dans lobby/bientot.js) : on y bâtit toujours, à l'Atelier des bâtisseurs.
// (V26.1) Un pote en visite voit la même île, à plat ou non : lobby/ile-vue.js.
const ILEZ = {
    annul: [], // les photos de l'île d'avant (4 au plus, oubliées au rechargement)
    n: 0 // le compteur commun des actions à défaire (Marteau, Pelle, L'île) : Annuler défait toujours la plus récente
  },
  ILEZ_VU = 120000, // ms : combien de temps Annuler reste à l'écran sans le Marteau ni la Pelle en main (avec eux : toujours)
  ILEZ_DIT = {
    sans: 'Bâtiments rangés',
    plat: 'L’île est à plat',
    zero: 'L’île est à zéro : plate et vide',
    eau: 'Toute l’eau est partie',
    base: 'Le relief de base est revenu'
  };
const ilezPlaces = () =>
  typeof l3On === 'function' && l3On() ? L3_OUV.concat(l6Ids()).concat(l3Port('port') ? ['port'] : []) : [];
// ---- la photo de l'île d'avant ; bat : les bâtiments changent aussi
function ilezPhoto(k, bat) {
  const f = JSON.stringify,
    A = {
      k,
      n: ++ILEZ.n,
      quand: performance.now(),
      evo: save.evo,
      TH: TH.slice(),
      P: PEINT.slice(),
      W: EAU.W.slice(),
      src: EAU.src.map(p => p.slice()),
      casc: Array.isArray(save.cascP) ? save.cascP.slice() : undefined,
      sol0: save.sol0,
      relief: save.relief,
      reliefR: save.reliefR,
      eauLac: save.eauLac,
      plan: L3.plan, // les places : l3Plan les recalcule d'après le sol, elles doivent revenir au même endroit
      sig: L3.sig,
      pgc: Object.assign({}, PGC) // le tracé des chemins (gardé par pgRoutes) : refait, il passerait un peu ailleurs
    };
  if (bat) {
    A.vil = save.vil.filter(B => !B.o).map(B => [B, f(B)]);
    A.or = save.gold || 0;
    A.az = save.az || 0;
    A.pl = ilezPlaces().map(id => [id, f(l3B(id))]);
    A.cache = save.l3 && save.l3.cache;
    A.bio = BIO.L.slice();
  }
  ILEZ.annul.push(A);
  if (ILEZ.annul.length > 4) ILEZ.annul.shift();
  return A;
}
// ---- les cinq actions
function ileFaire(k) {
  if (!roueOn() || !ILEZ_DIT[k]) return false;
  if (CONS.B) consLacher();
  const bat = k === 'sans' || k === 'zero',
    A = ilezPhoto(k, bat);
  if (bat) {
    vilClear();
    // l'or et l'Alzium rendus par le rangement : Annuler les reprend
    A.or = (save.gold || 0) - A.or;
    A.az = (save.az || 0) - A.az;
    const P = ilezPlaces();
    for (const id of P) {
      const b = l3B(id);
      b.l = b.fin = 0;
    }
    if (P.length) l3S().cache = 1;
    BIO.L = [];
    BIO.n++;
    bioGarder();
  }
  if (k === 'plat' || k === 'zero') ilezPlat();
  if (k === 'eau' || k === 'zero') {
    eauVider(true);
    ipCascVider();
  }
  if (k === 'base') {
    // après une île à plat, le lac de la montagne se remplit à nouveau (eauLac) ; sinon l'eau ne bouge pas
    if (save.sol0) delete save.eauLac;
    delete save.sol0;
    terrLocks();
    mountSet(MHc);
    if (!packsRelief('base')) TH.fill(0); // (packs éteints : pas de collines, seulement le relief de l'île)
  }
  ilezSuite();
  toast(ILEZ_DIT[k]);
  toastT = 3.5;
  return true;
}
// tout le sol à zéro ; l'eau du lac part avec lui, celle qu'on a versée ailleurs reste
function ilezPlat() {
  const W = EAU.W,
    file = [];
  for (let q = 0; q < NV; q++) if (W[q] > 0 && MH0[q] < -0.5) file.push(q);
  while (file.length) {
    const q = file.pop();
    if (!W[q]) continue;
    W[q] = 0;
    for (const o of [-1, 1, -VW, VW]) if (W[q + o] > 0 && HTT[q + o] + W[q + o] < -0.3) file.push(q + o);
  }
  // les bâtiments des places gardent leur place, aussi au prochain chargement
  const p = {};
  if (L3.plan && L3.sig === l3PlanSig())
    for (const S of L3.plan) if (!S.cercle && l3Etat(S.id) !== 'abatir') p[S.id] = [S.x, S.z];
  save.sol0 = { s: l3PlanSig(), p };
  save.cascP = [];
  TH.fill(0);
}
// après un changement : le relief, les bâtiments, la nature, l'eau, le joueur, la sauvegarde
function ilezSuite() {
  if (typeof PGC === 'object') PGC.cle = ''; // (V26.1) les chemins retracés sur le sol final, comme chez un pote en visite
  mountSet(MHc);
  terrDraw();
  terrLocks();
  vilGround();
  payMark();
  EAU.vu = false; // la zone mouillée est relue (eauTick)
  eauReveil();
  L3.sale = 1;
  if (typeof L5 === 'object') L5.sale = 1;
  if (typeof L6 === 'object') L6.sale = 1;
  if (PKS.on) {
    PKS.sig = '';
    PKS.refaire = 0.8;
  }
  if (typeof IPS === 'object') IPS.peintN = (IPS.peintN || 0) + 1;
  if (window.__rn) window.__rn.sol = (window.__rn.sol || 0) + 1;
  LB.near = LB.takeB = null;
  LB.sig = '';
  if (LB.on && !flying()) LB.y = walkAt(LB.x, LB.z, 1e9);
  lobBar();
  terrSave();
  eauSauve(); // (sauvegarde le tout)
  lobSync();
  SND.play('place');
}
// ---- Annuler : l'île d'avant, d'un coup
function ileAnnuler() {
  const A = ILEZ.annul.pop();
  if (!A || !roueOn()) return false;
  if (A.evo !== save.evo) {
    ILEZ.annul.length = 0;
    toast('L’île a grandi depuis : on ne peut plus annuler');
    return false;
  }
  if (CONS.B) consLacher();
  if (A.vil) {
    for (const B of save.vil.slice()) if (!B.o) vilDel(B);
    const L = A.vil.map(([B, t]) => {
      for (const c in B) delete B[c]; // le même objet : ce que le Marteau peut encore défaire le connaît
      return Object.assign(B, JSON.parse(t));
    });
    save.vil = L.concat(save.vil);
    for (const B of L) vilAdd(B);
    save.gold = Math.max(0, (save.gold || 0) - A.or);
    if (A.az) save.az = Math.max(0, (save.az || 0) - A.az);
    for (const [id, t] of A.pl) Object.assign(l3B(id), JSON.parse(t));
    if (save.l3) {
      if (A.cache) save.l3.cache = A.cache;
      else delete save.l3.cache;
    }
    BIO.L = A.bio;
    BIO.n++;
    bioGarder();
  }
  TH.set(A.TH);
  PEINT.set(A.P);
  save.peint = peintTexte();
  EAU.W.set(A.W);
  EAU.src = A.src;
  for (const [c, v] of [
    ['cascP', A.casc],
    ['sol0', A.sol0],
    ['relief', A.relief],
    ['reliefR', A.reliefR],
    ['eauLac', A.eauLac]
  ])
    if (v === undefined) delete save[c];
    else save[c] = v;
  L3.plan = A.plan;
  L3.sig = A.sig;
  Object.assign(PGC, A.pgc);
  ilezSuite();
  toast('Annulé : l’île est comme avant');
  return true;
}
// ---- ce que défait le bouton Annuler (lobby/roue.js) : toujours la dernière action. 'pelle' et 'cons' avec leur outil en main ; 'ile' avec n'importe lequel ; '' : rien
const ilezN = L => (L.length && L[L.length - 1].n) || 0;
// la dernière action de toutes est-elle une action de L'île ? (aussi le bouton Annuler du menu DEV, lobby/dev.js)
const ilezDer = () => {
  const i = ilezN(ILEZ.annul);
  return i > 0 && i > ilezN(PELLE.annul) && i > ilezN(CONS.annul);
};
function ilezQuoi() {
  const i = ilezN(ILEZ.annul);
  if (LB.tool === 'pelle' && ilezN(PELLE.annul) > i) return 'pelle';
  if (LB.tool === 'marteau' && ilezN(CONS.annul) > i) return 'cons';
  if (!ilezDer()) return '';
  return LB.tool === 'pelle' ||
    LB.tool === 'marteau' ||
    performance.now() - ILEZ.annul[ILEZ.annul.length - 1].quand < ILEZ_VU
    ? 'ile'
    : '';
}
