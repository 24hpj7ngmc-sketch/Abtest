// [lobby/eau.js] (V21.2, demande de Grand Dieu tout-puissant : « l'eau ne doit plus apparaître à une certaine couche. On doit pouvoir la créer, et qu'elle se comporte
// de manière naturelle ») Sur son île d'essai à soi (consOn) : plus de nappe d'eau partout sous -0,75 m (lWater, qui reste sur les vraies îles). L'eau vient de la Pelle,
// onglet « Eau » : Verser (dans le cercle du pinceau), Éponger, Source (une source qui coule sans fin ; un appui sur une source l'enlève).
// Elle coule vers le bas, remplit les creux jusqu'à faire un lac plat, déborde, descend les pentes en ruisseaux et tombe par le bord de l'île.
// Le calcul : une hauteur d'eau par sommet de la grille (W, 4 m), douze pas par seconde ; chaque sommet donne de son eau à ses voisins plus bas (sol + eau),
// en proportion de la pente ; un peu d'eau très mince s'évapore ; au bord de l'île, l'eau s'en va. Quand plus rien ne bouge, le calcul s'endort.
// Sauvegarde : save.eau (des suites « huitièmes de mètre en base 36 (vide : sec), longueur en base 36, virgule »), save.sources ([x, z], 8 au plus).
// Le lac du palier 4 (lobby/portails.js) est rempli une fois (save.eauLac).
var EAU = {
  W: new Float32Array(NV),
  D: new Float32Array(NV),
  src: [],
  t: 0,
  dort: true,
  bb: [VN, 0, VN, 0], // les sommets mouillés : i0, i1, j0, j1
  ch: false,
  sv: 0,
  vu: false
};
const eauOn = () => (consOn() || !!solVu()) && !(typeof PALM !== 'undefined' && PALM.on);
// ---- le dessin : une nappe sur la grille, seulement les carrés mouillés (y : sol + eau ; un sommet sec reste juste sous le sol)
const EAUM = {};
{
  const g = new THREE.BufferGeometry();
  EAUM.P = new Float32Array(NV * 3);
  EAUM.N = new Float32Array(NV * 3);
  for (let i = 0; i < NV; i++) EAUM.N[i * 3 + 1] = 1;
  EAUM.I = new Uint16Array(VN * VN * 6);
  g.setAttribute('position', new THREE.BufferAttribute(EAUM.P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(EAUM.N, 3));
  g.setIndex(new THREE.BufferAttribute(EAUM.I, 1));
  EAUM.mat = new THREE.MeshPhongMaterial({
    color: 0x4fb6e8,
    transparent: true,
    opacity: 0.78,
    shininess: 90,
    specular: 0xffffff,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });
  EAUM.m = new THREE.Mesh(g, EAUM.mat);
  EAUM.m.frustumCulled = false;
  EAUM.m.renderOrder = 2;
  EAUM.m.visible = false;
  lob.add(EAUM.m);
  eauRange(0);
  // les sources : un cristal bleu qui tourne
  EAUM.sg = new THREE.OctahedronGeometry(0.8, 0);
  EAUM.sm = new THREE.MeshBasicMaterial({ color: 0x8fd6ff, transparent: true, opacity: 0.9 });
  EAUM.S = [];
}
// combien d'indices de la nappe sont dessinés (EAUM.n : pour les tests, dont le moteur n'a pas setDrawRange)
function eauRange(n) {
  EAUM.n = n;
  const g = EAUM.m.geometry;
  if (g.setDrawRange) g.setDrawRange(0, n);
}
// ---- la sauvegarde
function eauTexte() {
  let t = '',
    v = '',
    n = 0,
    any = false;
  for (let i = 0; i <= NV; i++) {
    const w = i < NV ? (EAU.W[i] >= 0.0625 ? Math.round(EAU.W[i] * 8).toString(36) : '') : null;
    if (w === v) {
      n++;
      continue;
    }
    if (n) t += v + ':' + n.toString(36) + ',';
    if (w) any = true;
    v = w;
    n = 1;
  }
  return any ? t : '';
}
function eauLire(t) {
  EAU.W.fill(0);
  if (typeof t !== 'string' || !t) return;
  let i = 0;
  for (const s of t.split(',')) {
    if (!s) continue;
    const k = s.indexOf(':'),
      v = k > 0 ? parseInt(s.slice(0, k), 36) / 8 : 0,
      n = parseInt(s.slice(k + 1), 36) || 0;
    if (i + n > NV) return EAU.W.fill(0);
    if (v > 0) EAU.W.fill(Math.min(200, v), i, i + n);
    i += n;
  }
}
function eauSauve() {
  if (VISIT.on) {
    EAU.ch = false; // (V26.1) l'eau du chef, vue en visite : jamais dans ma sauvegarde
    return;
  }
  const t = eauTexte();
  if (t) save.eau = t;
  else save.eau = '';
  save.sources = EAU.src.map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
  EAU.ch = false;
  EAU.sv = performance.now();
  persist();
}
eauLire(save.eau);
if (Array.isArray(save.sources))
  EAU.src = save.sources
    .filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .slice(0, 8)
    .map(p => [p[0], p[1]]);
// le lac du palier 4 : rempli une fois jusqu'au niveau de l'ancienne nappe (-0,75 m), seulement dans le creux de la montagne (MH)
function eauLac() {
  if (VISIT.on || save.eauLac || !palA(4) || solPlat()) return; // (V25.6) pas de lac sur une île à plat
  // (nouveau rendu, étape 4) le lac restait à sec : la zone de l'eau (EAU.bb) n'était pas agrandie quand l'île avait déjà été vue (EAU.vu) ; eauDessin ne dessinait rien
  const b = EAU.bb;
  let plein = false;
  for (let q = 0; q < NV; q++) {
    if (TFIX[q] || MH[q] > -0.5) continue;
    const d = -0.75 - HTT[q];
    if (d > 0) {
      EAU.W[q] = Math.max(EAU.W[q], d);
      const i = q % VW,
        j = (q / VW) | 0;
      b[0] = Math.min(b[0], i);
      b[1] = Math.max(b[1], i);
      b[2] = Math.min(b[2], j);
      b[3] = Math.max(b[3], j);
      plein = true;
    }
  }
  if (plein) eauDessin();
  save.eauLac = 1;
  EAU.dort = false;
  EAU.ch = true;
}
// ---- un pas de calcul
function eauPas() {
  const W = EAU.W,
    D = EAU.D,
    H = HTT,
    b = EAU.bb,
    i0 = Math.max(1, b[0] - 1),
    i1 = Math.min(VN - 1, b[1] + 1),
    j0 = Math.max(1, b[2] - 1),
    j1 = Math.min(VN - 1, b[3] + 1),
    rd = RI - 6,
    rd2 = rd * rd;
  // les sources : chacune verse au sommet le plus proche
  for (const p of EAU.src) {
    const i = Math.round((p[0] + VH) / VC),
      j = Math.round((p[1] + VH) / VC);
    if (i < 1 || j < 1 || i > VN - 1 || j > VN - 1) continue;
    W[i + j * VW] += 0.35;
    b[0] = Math.min(b[0], i);
    b[1] = Math.max(b[1], i);
    b[2] = Math.min(b[2], j);
    b[3] = Math.max(b[3], j);
  }
  const I0 = Math.max(1, Math.min(i0, b[0] - 1)),
    I1 = Math.min(VN - 1, Math.max(i1, b[1] + 1)),
    J0 = Math.max(1, Math.min(j0, b[2] - 1)),
    J1 = Math.min(VN - 1, Math.max(j1, b[3] + 1));
  for (let j = J0 - 1; j <= J1 + 1; j++) D.fill(0, I0 - 1 + j * VW, I1 + 2 + j * VW);
  let bouge = 0;
  for (let j = J0; j <= J1; j++)
    for (let i = I0; i <= I1; i++) {
      const q = i + j * VW,
        w = W[q];
      if (w <= 0) continue;
      const s = H[q] + w,
        a = Math.max(0, s - H[q - 1] - W[q - 1]),
        c = Math.max(0, s - H[q + 1] - W[q + 1]),
        e = Math.max(0, s - H[q - VW] - W[q - VW]),
        f = Math.max(0, s - H[q + VW] - W[q + VW]),
        t = a + c + e + f;
      if (t <= 1e-4) continue;
      const o = Math.min(w * 0.45, t * 0.2),
        k = o / t;
      D[q] -= o;
      D[q - 1] += a * k;
      D[q + 1] += c * k;
      D[q - VW] += e * k;
      D[q + VW] += f * k;
      if (o > bouge) bouge = o;
    }
  let a0 = VN,
    a1 = 0,
    c0 = VN,
    c1 = 0;
  for (let j = J0 - 1; j <= J1 + 1; j++)
    for (let i = I0 - 1; i <= I1 + 1; i++) {
      const q = i + j * VW;
      let w = W[q] + D[q];
      if (w > 0) {
        if (w < 0.02) w -= 0.004; // l'eau très mince s'évapore (ou s'infiltre)
        const x = VPX[q],
          z = VPZ[q];
        if (TFIX[q] && x * x + z * z > rd2) w = 0; // au bord de l'île : elle tombe dans le vide
      }
      if (w <= 0.003) w = 0;
      W[q] = w;
      if (w > 0) {
        if (i < a0) a0 = i;
        if (i > a1) a1 = i;
        if (j < c0) c0 = j;
        if (j > c1) c1 = j;
      }
    }
  EAU.bb = [a0, a1, c0, c1];
  if (bouge > 0.002) EAU.ch = true;
  return bouge > 0.002 || EAU.src.length > 0;
}
// ---- la nappe dessinée d'après W
function eauDessin() {
  const W = EAU.W,
    P = EAUM.P,
    No = EAUM.N,
    I = EAUM.I,
    b = EAU.bb;
  if (b[0] > b[1]) {
    eauRange(0);
    return;
  }
  const i0 = Math.max(0, b[0] - 1),
    i1 = Math.min(VN, b[1] + 1),
    j0 = Math.max(0, b[2] - 1),
    j1 = Math.min(VN, b[3] + 1);
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const q = i + j * VW,
        w = W[q];
      P[q * 3] = VPX[q];
      P[q * 3 + 2] = VPZ[q];
      let y = HTT[q] - 0.25;
      if (w > 0) y = HTT[q] + Math.max(0.12, w);
      else if (i > 0 && j > 0 && i < VN && j < VN) {
        // un sommet sec au bord de l'eau : pas plus haut que l'eau voisine (sinon des pointes sortent des parois raides)
        let s = -1e9;
        for (const o of [-1, 1, -VW, VW, -VW - 1, -VW + 1, VW - 1, VW + 1])
          if (W[q + o] > 0) s = Math.max(s, HTT[q + o] + Math.max(0.12, W[q + o]));
        if (s > -1e9) y = Math.min(y, s);
      }
      P[q * 3 + 1] = y;
    }
  // les normales : la pente de la nappe (un ruisseau qui descend brille autrement qu'un lac)
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const q = i + j * VW;
      if (!W[q]) continue;
      const y = P[q * 3 + 1],
        l = i > i0 && W[q - 1] ? P[(q - 1) * 3 + 1] : y,
        r = i < i1 && W[q + 1] ? P[(q + 1) * 3 + 1] : y,
        u = j > j0 && W[q - VW] ? P[(q - VW) * 3 + 1] : y,
        d = j < j1 && W[q + VW] ? P[(q + VW) * 3 + 1] : y,
        nx = (l - r) / (2 * VC),
        nz = (u - d) / (2 * VC),
        n = 1 / Math.hypot(nx, 1, nz);
      No[q * 3] = nx * n;
      No[q * 3 + 1] = n;
      No[q * 3 + 2] = nz * n;
    }
  let n = 0;
  for (let j = j0; j < j1; j++)
    for (let i = i0; i < i1; i++) {
      const q = i + j * VW;
      if (!(W[q] || W[q + 1] || W[q + VW] || W[q + VW + 1])) continue;
      I[n++] = q;
      I[n++] = q + VW;
      I[n++] = q + 1;
      I[n++] = q + 1;
      I[n++] = q + VW;
      I[n++] = q + VW + 1;
    }
  const g = EAUM.m.geometry,
    pa = g.getAttribute('position'),
    na = g.getAttribute('normal'),
    ia = g.index; // (le moteur des tests n'en a pas)
  // (rnP : la profondeur, EAU.W elle-même, posée par lobby/rendu-eau.js ; avant, renvoyée en entier à chaque image)
  for (const a of [pa, na, g.getAttribute('rnP')]) {
    if (!a) continue;
    a.needsUpdate = true;
    if (a.updateRange) {
      a.updateRange.offset = j0 * VW * a.itemSize;
      a.updateRange.count = (j1 - j0 + 1) * VW * a.itemSize;
    }
  }
  if (ia) ia.needsUpdate = true;
  if (ia && ia.updateRange) {
    ia.updateRange.offset = 0;
    ia.updateRange.count = n;
  }
  eauRange(n);
}
// les cristaux des sources
function eauSources() {
  while (EAUM.S.length < EAU.src.length) {
    const o = new THREE.Mesh(EAUM.sg, EAUM.sm);
    o.scale.set(1, 1.6, 1);
    lob.add(o);
    EAUM.S.push(o);
  }
  const t = performance.now() / 1000;
  EAUM.S.forEach((o, k) => {
    const p = EAU.src[k];
    o.visible = !!p && EAUM.m.visible;
    if (!o.visible) return;
    o.position.set(p[0], hAt(p[0], p[1]) + 2.2 + Math.sin(t * 2 + k) * 0.3, p[1]);
    o.rotation.y = t * 1.5 + k;
  });
}
// à chaque image (lobby/boucle.js)
function eauTick(dt) {
  const on = eauOn();
  lWater.visible = !on; // l'ancienne nappe : seulement hors de son île d'essai
  EAUM.m.visible = on;
  if (!on) {
    for (const o of EAUM.S) o.visible = false;
    return;
  }
  EAUM.mat.color.copy(lWater.material.color); // la couleur de l'eau du paysage (lobby/taverne.js)
  if (!EAU.vu) {
    // la première fois sur l'île : les sommets mouillés de la sauvegarde
    EAU.vu = true;
    let a0 = VN,
      a1 = 0,
      c0 = VN,
      c1 = 0;
    for (let q = 0; q < NV; q++)
      if (EAU.W[q] > 0) {
        const i = q % VW,
          j = (q / VW) | 0;
        a0 = Math.min(a0, i);
        a1 = Math.max(a1, i);
        c0 = Math.min(c0, j);
        c1 = Math.max(c1, j);
      }
    EAU.bb = [a0, a1, c0, c1];
    EAU.dort = false;
  }
  eauLac();
  eauSources();
  if (EAU.dort) return;
  EAU.t += Math.min(0.25, dt);
  let pas = 0;
  while (EAU.t >= 1 / 12 && pas < 2) {
    EAU.t -= 1 / 12;
    pas++;
    if (!eauPas()) EAU.dort = true;
  }
  if (pas) eauDessin();
  if (EAU.dort) EAU.t = 0;
  // la sauvegarde : quand l'eau s'est posée, ou toutes les 10 s tant qu'elle coule
  if (EAU.ch && (EAU.dort || performance.now() - EAU.sv > 10000)) eauSauve();
}
// le sol a changé (Pelle, relief de base, île qui grandit) : l'eau se remet à couler
function eauReveil() {
  EAU.dort = false;
  EAU.ch = true;
}
// ---- la Pelle, onglet « Eau » : verser, éponger (dans le cercle du pinceau), poser ou enlever une source
function eauCoup(x, z, m, R) {
  if (m === 'source') {
    const k = EAU.src.findIndex(p => Math.hypot(p[0] - x, p[1] - z) < Math.max(4, R));
    if (k >= 0) {
      EAU.src.splice(k, 1);
      toast('Source enlevée');
    } else if (EAU.src.length >= 8) {
      toast('8 sources au plus : appuie sur une source pour l’enlever');
      return true;
    } else {
      EAU.src.push([x, z]);
      toast('Une source jaillit');
    }
    eauReveil();
    eauSauve();
    return true;
  }
  const i0 = Math.max(1, Math.floor((x - R + VH) / VC)),
    i1 = Math.min(VN - 1, Math.ceil((x + R + VH) / VC)),
    j0 = Math.max(1, Math.floor((z - R + VH) / VC)),
    j1 = Math.min(VN - 1, Math.ceil((z + R + VH) / VC));
  let ch = false;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const q = i + j * VW,
        d = Math.hypot(VPX[q] - x, VPZ[q] - z);
      if (d >= R || TFIX[q]) continue;
      const w = 0.5 + 0.5 * Math.cos((Math.PI * d) / R);
      if (m === 'verser') {
        EAU.W[q] += 1.2 * w;
        ch = true;
      } else if (EAU.W[q] > 0) {
        EAU.W[q] = Math.max(0, EAU.W[q] - 2 * w);
        if (EAU.W[q] < 0.02) EAU.W[q] = 0;
        ch = true;
      }
    }
  if (!ch) return false;
  const b = EAU.bb;
  EAU.bb = [Math.min(b[0], i0), Math.max(b[1], i1), Math.min(b[2], j0), Math.max(b[3], j1)];
  eauReveil();
  eauDessin();
  SND.play(m === 'verser' ? 'water' : 'tick');
  return true;
}
// tout vider (Pelle, onglet Eau)
function eauVider(muet) {
  EAU.W.fill(0);
  EAU.src.length = 0;
  EAU.bb = [VN, 0, VN, 0];
  eauDessin();
  eauSauve();
  if (!muet) toast("Toute l'eau de l'île a disparu");
}
