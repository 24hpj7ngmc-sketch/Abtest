// [lobby/pelle.js] (V19.18, deuxième étape de « construire en se promenant », demande de Grand Dieu tout-puissant : « go next ») La Pelle, sur son île d'essai à soi (consOn) :
// en bas « Sculpter » (Monter, Creuser, Aplanir, Lisser, et « Tout à plat », « Relief de base ») ou « Peindre » (Herbe, Sable, Terre, Pavés) ; « Pinceau » change la taille
// (petit 3,5 m, moyen 6,4 m, grand 12 m : le cercle au sol la montre) ; doigt maintenu sur Action en marchant : on sculpte ou on peint à la chaîne (un chemin se trace derrière soi) ;
// « Annuler » défait le dernier coup de pelle (un appui et tout ce qui suit tant que le doigt reste posé ; 8 au plus, oubliés au rechargement).
// Le sol peint (PEINT, lobby/terrain.js) est sauvegardé dans save.peint ; sans les packs, une couleur par sommet ; avec three.js r128, pelleShader le dessine (grain du sable,
// terre, pavés bleutés comme le socle des bâtiments, l'or dans une partie des joints). Les vraies îles gardent la Pelle d'avant.
const PELLE = { tab: 'sculpter', taille: 1, peint: 1, annul: [], eau: 'verser', tc: 0 },
  EAUMODES = { verser: 'Verser', eponger: 'Éponger', source: 'Source', cascade: 'Cascade' }, // (V25.3) « Cascade » : sur l'île vue de près seulement (ipCascOk, lobby/ile-pres.js)
  // (V21.2) et les géants : 4, 5, 6, 10, 15, 16 et 32 fois le moyen (« laisse toutes les tailles disponibles », « ×6 ×32 ×16 »)
  PELLE_R = [3.5, 6.4, 12, 25.6, 32, 38.4, 64, 96, 102.4, 204.8],
  PELLE_T = ['petit', 'moyen', 'grand', '×4', '×5', '×6', '×10', '×15', '×16', '×32'],
  PEINTS = ['Herbe', 'Sable', 'Terre', 'Pavés'],
  PEINTC = [0x7cf07a, 0xf0d898, 0xb98a5c, 0xbfd0ff, 0x9fc28a],
  // (V25.3) sur l'île vue de près : les trois chemins (lobby/ile-pres-sol.js) ; « Dalles moussues » (4) n'existe que là
  PEINTS_PRES = ['Herbe', 'Sable', 'Terre battue', 'Pavés de lune', 'Dalles moussues'];
const pelleCascOk = () => typeof ipCascOk === 'function' && ipCascOk();
const peintNoms = () => (typeof ipSolVoulu === 'function' && ipSolVoulu() ? PEINTS_PRES : PEINTS);
const pelleOn = () => consOn();
// le rayon du pinceau (sur une vraie île : celui d'avant)
const pelleRayon = () => (pelleOn() ? PELLE_R[PELLE.taille] : LBR);
function pelleMenu() {
  const L = [
    { id: 'p:sculpter', nom: 'Sculpter', actif: PELLE.tab === 'sculpter' },
    { id: 'p:peindre', nom: 'Peindre', actif: PELLE.tab === 'peindre' },
    { id: 'p:eau', nom: 'Eau', actif: PELLE.tab === 'eau' } // (V21.2) lobby/eau.js
  ];
  if (PELLE.tab === 'sculpter') {
    for (const k of ['up', 'down', 'flat', 'lisse']) L.push({ id: k, nom: pelleMot(k), actif: k === LB.mode });
    L.push(...packsPelleMenu());
  } else if (PELLE.tab === 'eau') {
    for (const k in EAUMODES)
      if (k !== 'cascade' || pelleCascOk()) L.push({ id: 'p:e' + k, nom: EAUMODES[k], actif: PELLE.eau === k });
    L.push({ id: 'p:vider', nom: 'Tout vider' });
  } else peintNoms().forEach((n, i) => L.push({ id: 'p:c' + i, nom: n, actif: PELLE.peint === i }));
  L.push({ id: 'p:taille', nom: 'Pinceau ' + PELLE_T[PELLE.taille] });
  if (PELLE.annul.length) L.push({ id: 'p:annul', nom: 'Annuler' });
  if (pelleOn()) L.push(archBouton()); // (V19.19) lobby/archi.js
  return L;
}
const pelleMot = k => (k === 'lisse' ? 'Lisser' : LMODES[k]);
function pelleChoix(k) {
  if (typeof k !== 'string' || !k.startsWith('p:')) return false;
  const a = k.slice(2);
  if (a === 'sculpter' || a === 'peindre' || a === 'eau') PELLE.tab = a;
  else if (a === 'vider') {
    eauVider();
    if (typeof ipCascVider === 'function') ipCascVider(); // (V25.3) les cascades posées partent aussi
  } else if (a[0] === 'e' && EAUMODES[a.slice(1)]) PELLE.eau = a.slice(1);
  else if (a === 'taille') PELLE.taille = (PELLE.taille + 1) % PELLE_R.length;
  else if (a === 'annul') pelleAnnuler();
  else if (a[0] === 'c') PELLE.peint = +a[1] || 0;
  return true;
}
// l'étiquette du bouton Action, la Pelle en main
function pelleEtiquette() {
  if (pelleOn() && PELLE.tab === 'peindre') return 'Peindre · ' + (peintNoms()[PELLE.peint] || PEINTS[3]);
  if (pelleOn() && PELLE.tab === 'eau') return 'Eau · ' + EAUMODES[PELLE.eau];
  return pelleMot(LB.mode);
}
// la couleur du cercle au sol
function pelleCouleur(col) {
  if (pelleOn() && PELLE.tab === 'eau' && !LB.why) return PELLE.eau === 'eponger' ? 0xffffff : 0x5fb8ff;
  return pelleOn() && PELLE.tab === 'peindre' && !LB.why ? PEINTC[PELLE.peint] : col;
}
// (V21.2) le cercle du pinceau sur son île d'essai : un ruban posé sur le sol (il suit les bosses et les creux, même quand il fait 38 m de rayon)
const PCER = { N: 120 };
{
  const N = PCER.N,
    g = new THREE.BufferGeometry(),
    I = [];
  PCER.P = new Float32Array((N + 1) * 6);
  for (let k = 0; k < N; k++) {
    const a = k * 2;
    I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(PCER.P, 3));
  g.setIndex(I);
  PCER.m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      color: 0xffcf5a,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      depthTest: false,
      fog: false,
      side: THREE.DoubleSide
    })
  );
  PCER.m.frustumCulled = false;
  PCER.m.renderOrder = 5;
  PCER.m.visible = false;
  lob.add(PCER.m);
}
function pelleCercle(on, x, z, R, col) {
  PCER.m.visible = on;
  if (!on) return;
  PCER.m.material.color.setHex(col);
  const N = PCER.N,
    P = PCER.P,
    w = Math.max(0.3, R * 0.035);
  for (let k = 0; k <= N; k++) {
    const a = (k / N) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a);
    for (let e = 0; e < 2; e++) {
      const r = e ? R : R - w,
        px = x + c * r,
        pz = z + s * r,
        o = (k * 2 + e) * 3;
      P[o] = px;
      P[o + 1] = hAt(px, pz) + 0.3;
      P[o + 2] = pz;
    }
  }
  PCER.m.geometry.getAttribute('position').needsUpdate = true;
}
// ---- un coup de pelle : au premier (le doigt se pose), l'île d'avant est gardée pour Annuler ; puis on sculpte ou on peint au point visé
function pelleCoup(x, z, debut) {
  if (pelleOn() && PELLE.tab === 'eau') {
    // (V21.2) l'eau (lobby/eau.js) : une source se pose ou s'enlève au premier appui seulement ; verser et éponger continuent tant que le doigt reste posé
    if (PELLE.eau === 'source' && !debut) return false;
    if (PELLE.eau === 'cascade') {
      // (V25.3) une petite cascade se pose au premier appui, sur une pente ou au bord d'une falaise (lobby/ile-pres.js) ; « Annuler » l'enlève
      if (!debut || !pelleCascOk()) return false;
      const C0 = Array.isArray(save.cascP) ? save.cascP.slice() : [];
      if (!ipCascPoser(x, z)) return false;
      pelleGarde(C0);
      return true;
    }
    return eauCoup(x, z, PELLE.eau, pelleRayon());
  }
  if (debut && pelleOn()) pelleGarde();
  const ok = pelleOn() && PELLE.tab === 'peindre' ? pellePeindre(x, z) : lobLine(x, z, x, z, LB.mode, LB.flatH);
  // (V19.19) un peu de poussière, de la couleur du sol (lobby/archi.js)
  if (ok && pelleOn()) pelleFx(x, z, pelleRayon(), PELLE.tab === 'peindre' ? PEINTC[PELLE.peint] : 0xb98a5c);
  return ok;
}
// doigt maintenu sur Action, l'onglet Eau : verser ou éponger encore, même sans bouger (toutes les 0,15 s)
function pelleFlot() {
  if (!pelleOn() || PELLE.tab !== 'eau' || PELLE.eau === 'source' || PELLE.eau === 'cascade') return false;
  const t = performance.now();
  if (t - PELLE.tc < 150) return false;
  PELLE.tc = t;
  return true;
}
function pelleGarde(C0) {
  if (!pelleOn()) return;
  PELLE.annul.push({
    n: ++ILEZ.n, // (V25.6) l'ordre commun des actions (lobby/ile-zero.js)
    TH: TH.slice(),
    P: PEINT.slice(),
    C: C0 || (Array.isArray(save.cascP) ? save.cascP.slice() : null)
  });
  if (PELLE.annul.length > 8) PELLE.annul.shift();
  lobBar();
}
function pelleAnnuler() {
  const A = PELLE.annul.pop();
  if (!A) return;
  TH.set(A.TH);
  PEINT.set(A.P);
  if (A.C) save.cascP = A.C; // (V25.3) les cascades posées
  if (typeof IPS !== 'undefined') IPS.peintN = (IPS.peintN || 0) + 1;
  save.peint = peintTexte();
  terrDraw();
  terrSave();
  vilGround();
  persist();
  SND.play('tick');
  toast('Dernier coup de pelle annulé');
}
// peindre le sol autour de (x, z), dans le rayon du pinceau
function pellePeindre(x, z) {
  const R = pelleRayon(),
    v = PELLE.peint === 4 && peintNoms() === PEINTS ? 3 : PELLE.peint, // (les dalles : sur l'île vue de près seulement)
    i0 = Math.max(0, Math.floor((x - R + VH) / VC)),
    i1 = Math.min(VN, Math.ceil((x + R + VH) / VC)),
    j0 = Math.max(0, Math.floor((z - R + VH) / VC)),
    j1 = Math.min(VN, Math.ceil((z + R + VH) / VC));
  let ch = false;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const q = i + j * VW;
      if (Math.hypot(VPX[q] - x, VPZ[q] - z) > R || PEINT[q] === v) continue;
      PEINT[q] = v;
      ch = true;
    }
  if (ch) {
    save.peint = peintTexte();
    terrDraw();
    if (typeof IPS !== 'undefined') IPS.peintN = (IPS.peintN || 0) + 1; // (V25.3) les pierres en 3D du sol peint se refont (lobby/ile-pres-sol.js)
    if (typeof PKS !== 'undefined' && PKS && PKS.herbe) pksHerbePoser();
    persist();
    SND.play('stone');
  }
  return ch;
}
// ---- le dessin du sol peint (three.js r128) : la part de sable, de terre et de pavés arrive par sommet (pkw) ; le bord suit un bruit (pas les triangles de la grille)
function pelleShader(sh) {
  // (V25.3) sur l'île d'essai : le dessin du lot C de « l'île vue de près » (ipSolShader, lobby/ile-pres-sol.js) ; ailleurs, le dessin d'avant
  const ips = ipSolShader(sh);
  sh.uniforms.ipOn = IPS.uOn;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 pkw;\nvarying vec4 vPw;\nvarying vec3 vPp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPw = pkw;\nvPp = position;');
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
${ips.tete}
varying vec4 vPw;
varying vec3 vPp;
uniform float ipOn;
float ppH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ppB(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ppH(i), ppH(i + vec2(1.0, 0.0)), f.x), mix(ppH(i + vec2(0.0, 1.0)), ppH(i + vec2(1.0, 1.0)), f.x), f.y); }
float ppMoel(vec2 p, out float id){ vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), c = i + o;
    vec2 pt = o + vec2(ppH(c), ppH(c + 17.3)) * 0.8 + 0.1 - f; float d = dot(pt, pt);
    if (d < d1) { d2 = d1; d1 = d; id = ppH(c + 5.1); } else if (d < d2) d2 = d; }
  return 1.0 - smoothstep(0.03, 0.12, sqrt(d2) - sqrt(d1)); }`
    )
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
vec3 iW = vPp; float iFl = 0.0;
if (ipOn > 0.5) {
${ips.corps}
} else {
  float s = vPw.x + vPw.y + vPw.z + vPw.w;
  if (s > 0.01) {
    vec2 p = vPp.xz;
    float n = ppB(p * 0.6) * 0.6 + ppB(p * 2.1) * 0.4, g = ppB(p * 9.0);
    vec3 sable = vec3(0.95, 0.86, 0.64) * (0.9 + n * 0.16 + (g - 0.5) * 0.08);
    vec3 terre = vec3(0.56, 0.42, 0.29) * (0.78 + n * 0.36 + (g - 0.5) * 0.12);
    float id = 0.0, j = ppMoel(p * 1.15, id);
    vec3 pave = vec3(0.62, 0.66, 0.78) * (0.86 + (id - 0.5) * 0.34 + (n - 0.5) * 0.14) * (1.0 - j * 0.5);
    vec3 col = (sable * vPw.x + terre * vPw.y + pave * (vPw.z + vPw.w)) / s; // (V25.3 : hors de l'île d'essai, les dalles sont des pavés)
    float k = smoothstep(0.32, 0.62, s + (n - 0.5) * 0.36);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, k);
    totalEmissiveRadiance += vec3(1.0, 0.74, 0.28) * smoothstep(0.55, 1.0, j) * smoothstep(0.5, 0.7, ppB(p * 0.3 + 2.0)) * 0.5 * k * vPw.z / s;
  }
}`
    );
}
