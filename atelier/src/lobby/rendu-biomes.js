// ================= (nouveau rendu, bloc D, 12/12) LES BIOMES, DES PIÈCES À POSER =================
// Sur son île d'essai seulement, toutes offertes (prix et palier : pas décidés, voir la fiche). On les pose avec le Marteau, par la roue
// (arc « Décors », à la suite des décors : bioRoue, bioChoix) : le cercle au sol est vert quand la place est libre, « Tourner », « Poser » ;
// choisir deux fois le même biome change sa taille (petite, moyenne, grande). Marteau en main sans rien tenir, on vise un biome posé :
// « Ranger » l'enlève (il est de nouveau dans la roue). Un biome évite les bâtiments, les chemins, la forêt et les autres biomes ; il suit
// le terrain et il est refait quand le terrain change (RNH.sig). On marche dessus (bioSol, dans walkAt).
// Rien dans la sauvegarde ni sur le réseau : la liste est gardée sur l'appareil (localStorage « ile5-biomes », par île d'essai).
// Dessinés seulement avec le nouveau rendu (bouton DEV « Biomes ») : « Nouveau rendu : non » reste le jeu d'avant.
const BIO = {
    L: [],
    pour: null,
    item: '',
    taille: 1,
    grp: null,
    fait: null,
    enCours: false,
    att: 0,
    why: '',
    x: 0,
    z: 0,
    vise: null,
    n: 0,
    uE: { value: 400 }, // la taille des points à l'écran (pétales, lucioles)
    uL: { value: 1 }, // la lumière du moment sur ce qui tombe
    uN: { value: 0 }, // la nuit (les lucioles)
    uA: { value: 0 } // l'arc-en-ciel de la chute (le jour)
  },
  BIO_CLE = 'ile5-biomes',
  BIO_TAILLES = [
    ['petite', 0.62],
    ['moyenne', 1],
    ['grande', 1.5]
  ],
  BIO_PAS = 1.8, // la hauteur d'une marche de rizière
  // le catalogue : nom, rayon de la taille moyenne, phrase de la fiche, fabrique (bioFaire)
  BIO_T = {
    riziere: {
      n: 'Rizière en terrasses',
      R: 16,
      phrase: 'Elle épouse la pente, en marches de 1,8 m, l’eau en miroir.'
    }
  };
// ---- la liste, gardée sur l'appareil, par île d'essai
// (seulement sur sa propre île d'essai : en visite chez quelqu'un, ses biomes ne le suivent pas)
function bioIle() {
  const e = window.ESSAI && window.ESSAI.essai();
  return solVu() ? 'v:' + solTxt(solVu().bio) : e && consOn() ? String(e.id) : ''; // (V26.1) en visite : ceux du chef (lobby/ile-vue.js)
}
function bioCharger() {
  const id = bioIle();
  if (BIO.pour === id) return;
  BIO.pour = id;
  BIO.L = [];
  BIO.n++;
  if (!id) return;
  try {
    const o = solVu() ? solJson(solVu().bio, []) : JSON.parse(localStorage.getItem(BIO_CLE) || '{}')[id];
    for (const q of Array.isArray(o) ? o : []) {
      const [k, t, x, z, r] = q;
      if (BIO_T[k] && BIO_TAILLES[t] && isFinite(x) && isFinite(z) && BIO.L.length < 40)
        BIO.L.push(bioNeuf(k, t, +x, +z, +r || 0));
    }
  } catch (e) {}
}
function bioGarder() {
  const id = bioIle();
  if (!id || solVu()) return;
  try {
    const o = JSON.parse(localStorage.getItem(BIO_CLE) || '{}');
    o[id] = BIO.L.map(bioLigne);
    localStorage.setItem(BIO_CLE, JSON.stringify(o));
  } catch (e) {}
}
const bioLigne = B => [B.k, B.t, Math.round(B.x * 10) / 10, Math.round(B.z * 10) / 10, Math.round(B.r * 100) / 100];
const bioNeuf = (k, t, x, z, r) => ({ k, t, x, z, r, R: BIO_T[k].R * BIO_TAILLES[t][1] }),
  bioNom = (k, t) => BIO_T[k].n + ' · ' + BIO_TAILLES[t][0],
  // les biomes sont-ils dessinés ? (le nouveau rendu allumé, le bouton DEV « Biomes »)
  bioVus = () => !!(BIO.grp && BIO.grp.parent),
  // ce qui change la carte de l'herbe haute et les places des vrais modèles
  bioSig = () => (bioVus() ? BIO.n + ':' + BIO.L.length : '');
// ---- la roue (lobby/roue.js) : un biome par part, à la suite des décors
function bioRoue() {
  if (!rnIci() || !RN.on) return [];
  bioCharger();
  return Object.keys(BIO_T).map(k => {
    const t = BIO.item === k ? BIO.taille : 1,
      n = BIO.L.filter(B => B.k === k).length;
    return {
      id: 'bio:' + k,
      nom: BIO_T[k].n,
      icone: ROUEIC.dec,
      fiche: {
        cap: 'Biome · ' + BIO_TAILLES[t][0],
        nom: BIO_T[k].n,
        phrase: BIO_T[k].phrase + ' Choisis-la encore pour changer sa taille.',
        puces: [
          { t: roueTaille(BIO_T[k].R * BIO_TAILLES[t][1]) },
          { t: n ? 'Offerte · ' + n + ' sur ton île' : 'Offerte', sorte: 'ok' }
        ]
      }
    };
  });
}
function bioChoix(id) {
  if (typeof id !== 'string' || !id.startsWith('bio:')) return false;
  const k = id.slice(4);
  if (!BIO_T[k] || !consOn()) return true;
  BIO.taille = BIO.item === k ? (BIO.taille + 1) % 3 : 1;
  lobTool('marteau');
  CONS.dep = '';
  CONS.cat = 'dec';
  LB.item = '';
  LB.rot = 0;
  BIO.item = k;
  toast(bioNom(k, BIO.taille) + ' (' + roueTaille(BIO_T[k].R * BIO_TAILLES[BIO.taille][1]) + ')');
  lobBar();
  return true;
}
// pourquoi on ne peut pas poser ici ('' : la place est libre) ; sauf : le biome qu'on déplace
function bioWhy(k, x, z, R) {
  // (la chute, elle, se pose au bord : sa vasque à 5 m au moins du vide, son ruisseau jusqu'au bord)
  if (BIO_T[k].bord) {
    if (Math.hypot(x, z) > RI - 5) return 'Trop près du bord de l’île';
    if (Math.hypot(x, z) < RI - R - 4) return 'Elle se pose au bord de l’île';
    if (Math.hypot(hAt(x + 2, z) - hAt(x - 2, z), hAt(x, z + 2) - hAt(x, z - 2)) / 4 > 0.22)
      return 'Sa vasque veut un replat';
  } else if (Math.hypot(x, z) > RI - 6 - R) return 'Trop près du bord de l’île';
  for (const B of save.vil) if (Math.hypot(B.x - x, B.z - z) < rOf(B) + R + 1) return 'Trop près : ' + CAT[B.t].n;
  if (typeof TGS !== 'undefined')
    for (const T of TGS.L || []) if (Math.hypot(T.x - x, T.z - z) < T.R + R) return 'Trop près d’une terrasse';
  if (citProche(x, z, R) || Math.hypot(x - PLANG_PLACE[0], z - PLANG_PLACE[1]) < PLANG_PLACE[2] + R + 2)
    return 'Trop près de la place';
  if (payNearRoad(x, z, Math.max(0, R - 2.8))) return 'Un chemin passe ici';
  for (const B of BIO.L) if (Math.hypot(B.x - x, B.z - z) < B.R + R) return 'Trop près : ' + BIO_T[B.k].n;
  // (le pont rouge, lui, se pose sur l'eau, d'une rive à l'autre : ni la pente des berges ni un chemin ne le gênent)
  if (BIO_T[k].eau) return bioPontPlan({ x, z, R }) ? '' : 'Il se pose sur une rivière, d’une rive à l’autre';
  if (typeof RNM !== 'undefined' && bioModeles(x, z, R)) return 'Trop près d’un hameau';
  // une pente trop raide : les bassins n'auraient plus de place (plus de 45 % sur plus d'un point sur six)
  let raide = 0;
  for (let a = 0; a < 12; a++) {
    const px = x + Math.sin(a * 0.5236) * R * (a % 2 ? 0.75 : 0.4),
      pz = z + Math.cos(a * 0.5236) * R * (a % 2 ? 0.75 : 0.4);
    if (Math.hypot(hAt(px + 1.5, pz) - hAt(px - 1.5, pz), hAt(px, pz + 1.5) - hAt(px, pz - 1.5)) / 3 > 0.45) raide++;
  }
  if (raide > 2 && !BIO_T[k].bord) return 'La pente est trop raide ici';
  for (let a = 0; a < 8; a++)
    if (packsDans(x + Math.sin(a * 0.785) * R * 0.7, z + Math.cos(a * 0.785) * R * 0.7, 0))
      return 'Les arbres de la forêt gênent';
  return '';
}
// un bâtiment ou un décor qu'on veut poser sur un biome (lobby/construire.js) : la phrase du refus, ou ''
function bioGene(t, x, z) {
  if (!bioVus() || !CAT[t]) return '';
  const r = CAT[t].r || 2;
  for (const B of BIO.L) if (Math.hypot(B.x - x, B.z - z) < B.R * 0.9 + r) return 'Trop près : ' + BIO_T[B.k].n;
  return '';
}
const bioModeles = (x, z, R) =>
  !!(RNM.grp && RNM.grp.parent) && RNM.obs.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] + R);
// ---- le Marteau : le cercle au sol suit le regard (comme consTick, lobby/construire.js), ou le biome visé pour le ranger
const bioRingM = new THREE.MeshBasicMaterial({
    color: 0x7cf07a,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    depthTest: false,
    fog: false,
    side: THREE.DoubleSide
  }),
  bioRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.2, 64), bioRingM);
bioRing.rotation.x = -Math.PI / 2;
bioRing.renderOrder = 5;
bioRing.visible = false;
bioRing.userData.rnSans = 1;
lob.add(bioRing);
function bioTick(free) {
  BIO.vise = null;
  if (BIO.item && (LB.tool !== 'marteau' || LB.item || !consOn() || !RN.on)) BIO.item = '';
  if (!free || LB.tool !== 'marteau' || !rnIci() || !RN.on || !consOn()) {
    bioRing.visible = false;
    return;
  }
  bioCharger();
  if (!BIO.item) {
    bioRing.visible = false;
    if (!LB.item && !LB.takeB && !LB.takeP && !CONS.B)
      BIO.vise = BIO.L.find(B => Math.hypot(B.x - LB.tx, B.z - LB.tz) < B.R) || null;
    return;
  }
  const R = BIO_T[BIO.item].R * BIO_TAILLES[BIO.taille][1],
    vise = Math.hypot(LB.tx - LB.x, LB.tz - LB.z),
    d = Math.max(vise, flying() ? 0 : Math.min(R, 8) + 3);
  BIO.x = d > vise + 0.01 ? LB.x - Math.sin(LB.yaw) * d : LB.tx;
  BIO.z = d > vise + 0.01 ? LB.z - Math.cos(LB.yaw) * d : LB.tz;
  BIO.why = bioWhy(BIO.item, BIO.x, BIO.z, R);
  if (BIO.rr !== R) {
    BIO.rr = R;
    bioRing.geometry.dispose();
    bioRing.geometry = new THREE.RingGeometry(R - 0.35, R, 96);
  }
  bioRing.visible = true;
  bioRing.position.set(BIO.x, hAt(BIO.x, BIO.z) + 0.3, BIO.z);
  bioRingM.color.setHex(BIO.why ? 0xff6b5a : 0x7cf07a);
}
function bioEtiquette() {
  if (LB.tool !== 'marteau' || !rnIci()) return null;
  if (BIO.item)
    return {
      t1: BIO.why || 'Poser ' + bioNom(BIO.item, BIO.taille) + ' · offerte',
      t2: 'Tourner',
      w: 'Poser',
      poor: !!BIO.why
    };
  if (BIO.vise) return { t1: 'Ranger ' + bioNom(BIO.vise.k, BIO.vise.t), w: 'Ranger', t3: null };
  return null;
}
// le bouton Action (n : 1) et « Tourner » (n : 2) ; rend vrai s'il a répondu
function bioAct(n) {
  if (LB.tool !== 'marteau' || !rnIci()) return false;
  if (BIO.item) {
    if (n === 2) {
      LB.rot += Math.PI / 8;
      return true;
    }
    if (n !== 1) return true;
    if (BIO.why) {
      toast(BIO.why);
      return true;
    }
    const B = bioNeuf(BIO.item, BIO.taille, BIO.x, BIO.z, LB.yaw + LB.rot);
    BIO.L.push(B);
    BIO.n++;
    bioGarder();
    SND.play('place');
    if (typeof consFx === 'function') consFx(B.x, B.z, Math.min(B.R, 10), true);
    toast(bioNom(B.k, B.t) + ' : posée');
    return true;
  }
  if (n === 1 && BIO.vise) {
    const B = BIO.vise;
    BIO.L.splice(BIO.L.indexOf(B), 1);
    BIO.n++;
    BIO.vise = null;
    bioGarder();
    SND.play('place');
    toast(bioNom(B.k, B.t) + ' : rangée, elle est de nouveau dans la roue');
    LB.sig = '';
    return true;
  }
  return false;
}
// ---- le sol d'un biome sous (x, z) : là où l'on marche (walkAt, lobby/village.js) ; rien : le sol de l'île
function bioSol(x, z) {
  if (!bioVus()) return -1e9;
  for (const B of BIO.L) {
    const d = Math.hypot(B.x - x, B.z - z);
    if (d < B.R && B.sol) return B.sol(x, z, d);
  }
  return -1e9;
}
const BIO_MARCHE = { f: bioSol };
// ================= LA RIZIÈRE EN TERRASSES =================
// Le sol est découpé en bandes de 1,8 m de haut le long de ses courbes de niveau : chaque bande devient un bassin plat (à la hauteur du haut
// de la bande), tenu par un talus d'herbe et une diguette de terre du côté de la pente. Les bassins sont en eau (la matière de l'eau du
// nouveau rendu : le ciel s'y reflète), le riz y pousse en rangs. Au bord de la pièce, tout rejoint le sol en douceur.
const bioRizT = (h, P, b) => {
    const q = (h - P.h0) / P.pas,
      i = Math.floor(q);
    return P.h0 + P.pas * (i + Math.min(1, (q - i) / (b || P.b)));
  },
  // la part de talus d'une bande, là : un talus d'environ 1,3 m de large au sol (plus la pente est raide, plus les bassins sont étroits)
  bioRizB = (x, z, P) =>
    Math.max(
      P.bmin,
      Math.min(
        P.bmax,
        (P.talus * Math.hypot(hAt(x + 0.5, z) - hAt(x - 0.5, z), hAt(x, z + 0.5) - hAt(x, z - 0.5))) / P.pas
      )
    ),
  // la distance au centre, grossie par endroits : le bord de la rizière n'est pas un rond parfait
  bioRizD = (B, x, z) => {
    const a = Math.atan2(z - B.z, x - B.x);
    return Math.hypot(x - B.x, z - B.z) / (0.85 + 0.1 * Math.sin(2 * a + B.r * 2 + B.x) + 0.05 * Math.sin(5 * a + B.z));
  },
  bioRizBord = (d, R) => {
    const t = Math.max(0, Math.min(1, (R - d) / Math.max(2.5, R * 0.18)));
    return t * t * (3 - 2 * t);
  };
// le plan d'une rizière : la part de talus b d'après la pente, la phase h0 qui colle le mieux les bassins au sol
function bioRizPlan(B, S) {
  const H = [];
  let lo = 1e9,
    hi = -1e9;
  for (let j = -6; j <= 6; j++)
    for (let i = -6; i <= 6; i++) {
      if (i * i + j * j > 36) continue;
      const h = hAt(B.x + (i * B.R) / 6, B.z + (j * B.R) / 6);
      H.push(h);
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
  // (S : le style ; la rizière par défaut, les bassins de jade ont le leur, lobby/rendu-biomes2.js)
  const P = Object.assign({ h0: 0, pas: BIO_PAS, talus: 1.3, bmin: 0.2, bmax: 0.62, d: 0.11, hd: 0.16 }, S);
  P.b = Math.max(P.bmin + 0.02, Math.min(0.5, (P.talus * (hi - lo)) / (2 * B.R) / P.pas + 0.1));
  let mieux = 1e9;
  // (le moins de remblai possible, et le plus de bassin possible : un sol plat n'est pas coupé par une limite de bande)
  for (let p = 0; p < 16; p++) {
    const Q = { h0: lo - P.pas + (p * P.pas) / 16, b: P.b, pas: P.pas };
    let c = 0;
    for (const h of H) {
      const q = (h - Q.h0) / P.pas,
        f = q - Math.floor(q);
      c += bioRizT(h, Q) - h + (f < P.b + 0.16 || f > 0.9 ? 1.5 : 0);
    }
    if (c < mieux) {
      mieux = c;
      P.h0 = Q.h0;
    }
  }
  return P;
}
const BIO_RIZ_PARS = 'varying float vBioQ;\nvarying float vBioW;\nvarying float vBioB;\nvarying vec2 vBioP;',
  // le talus d'herbe, la diguette de terre, la vase du bassin : au point près, d'après la place dans la bande (vBioQ) ; vBioW : le bord de la pièce
  BIO_RIZ_F = `{ float bq = fract(vBioQ), bb = vBioB;
    vec3 herbe = mix(vec3(0.13, 0.33, 0.05), vec3(0.2, 0.46, 0.07), smoothstep(0.0, bb, bq));
    vec3 terre = vec3(0.26, 0.17, 0.085), vase = vec3(0.085, 0.07, 0.045);
    float digue = smoothstep(bb * 0.75, bb, bq) * (1.0 - smoothstep(bb + bioD * 0.75, bb + bioD, bq));
    vec3 c = mix(herbe, vase, smoothstep(bb + bioD * 0.6, bb + bioD, bq));
    c = mix(c, mix(terre, herbe, 0.3), digue);
    // le pourtour : une diguette de terre, puis un talus d'herbe jusqu'au sol
    c = mix(mix(terre, herbe, 0.35), c, smoothstep(0.97, 0.999, vBioW));
    diffuseColor.rgb = mix(vec3(0.17, 0.42, 0.065), c, smoothstep(0.8, 0.93, vBioW)); }`;
function bioRizMat(P) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = sh => {
    sh.uniforms.bioD = { value: P.d };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float bioQ;\nattribute float bioW;\nattribute float bioB;\n' + BIO_RIZ_PARS
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvBioQ = bioQ;\nvBioW = bioW;\nvBioB = bioB;\nvBioP = position.xz;'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float bioD;\n' + BIO_RIZ_PARS + '\n' + BIO_BRUIT)
      .replace('#include <color_fragment>', P.glsl || BIO_RIZ_F);
  };
  m.customProgramCacheKey = () => 'bioRiz' + (P.cle || '');
  return m;
}
// l'eau des bassins : la matière de l'eau du nouveau rendu (mêmes réglages, mêmes couleurs du ciel), plus miroir ; son bord suit la courbe de
// niveau au point près (elle s'arrête au milieu de la diguette)
function bioRizEau(P) {
  rnEauFaire();
  return new THREE.ShaderMaterial({
    uniforms: Object.assign({ bioD: { value: P.d } }, RNE.U, P.eau || {}),
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: RN_EAU_V.replace(
      'attribute float rnP;',
      'attribute float rnP; attribute float bioQ; attribute float bioB; attribute float bioW; varying float vBioQ; varying float vBioB; varying float vBioW;'
    ).replace('void main(){', 'void main(){ vBioQ = bioQ; vBioB = bioB; vBioW = bioW;'),
    fragmentShader: RN_EAU_F.replace(
      'void main(){',
      'varying float vBioQ; varying float vBioB; varying float vBioW; uniform float bioD;\nvoid main(){ if (vBioQ < vBioB + bioD * 0.5 || vBioQ > 1.015 || vBioW < 0.985) discard;'
    ).replace(
      'pow(1.0 - max(dot(n, v), 0.0), 4.0);',
      'pow(1.0 - max(dot(n, v), 0.0), 4.0); ' + (P.miroir || 'fr = 0.42 + 0.58 * fr;')
    )
  });
}
// une touffe de riz : six brins en éventail, du vert au vert-jaune ; elle ploie au vent (RN.uT)
function bioRizTouffe() {
  const pos = [],
    col = [],
    idx = [];
  for (let b = 0; b < 6; b++) {
    const a = b * 1.047 + 0.3,
      l = 0.16 + (b % 3) * 0.07,
      h = 0.62 + (b % 2) * 0.16,
      c = Math.cos(a),
      s = Math.sin(a),
      o = pos.length / 3;
    for (const [f, w] of [
      [0, 0.05],
      [0.55, 0.04],
      [1, 0.004]
    ])
      for (const sd of [-1, 1]) {
        pos.push(c * l * f * f - s * w * sd, h * f, s * l * f * f + c * w * sd);
        col.push(0.1 + 0.32 * f, 0.3 + 0.36 * f, 0.03 + 0.07 * f);
      }
    idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); // éclairées comme le sol : pas de brins noirs à contre-jour
  return g;
}
function bioRizBrins() {
  if (BIO.brins) return BIO.brins;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.bioT = RN.uT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float bioT;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x += sin(bioT * 1.6 + instanceMatrix[3].x * 0.5 + instanceMatrix[3].z * 0.35) * 0.09 * position.y * position.y;\n#endif'
      );
  };
  m.customProgramCacheKey = () => 'bioBrins';
  return (BIO.brins = { geo: bioRizTouffe(), mat: m });
}
function bioTerrasses(B, G, S) {
  const P = bioRizPlan(B, S),
    R = B.R,
    c = 0.5,
    n = Math.ceil((2 * R) / c),
    N = n + 1,
    X = i => B.x - R + (i * 2 * R) / n,
    Z = j => B.z - R + (j * 2 * R) / n,
    pos = new Float32Array(N * N * 3),
    aq = new Float32Array(N * N),
    aw = new Float32Array(N * N),
    ab = new Float32Array(N * N),
    idx = [];
  // chaque point de la grille qui frôle une ligne de la rizière (pied de talus, haut de talus, bord de la diguette) glisse dessus, le long de
  // la pente : les bords suivent les courbes de niveau au lieu de faire des dents de scie
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      let x = X(i),
        z = Z(j),
        h = hAt(x, z),
        q = (h - P.h0) / P.pas,
        f = q - Math.floor(q),
        b = bioRizB(x, z, P),
        marque = -1;
      const i0 = Math.floor(q);
      const k = i + j * N,
        w = bioRizBord(bioRizD(B, x, z), R),
        gx = hAt(x + 0.5, z) - hAt(x - 0.5, z),
        gz = hAt(x, z + 0.5) - hAt(x, z - 0.5),
        s = Math.hypot(gx, gz);
      if (w > 0.6 && s > 0.08) {
        const L = [0, b, b + P.d, 1];
        let dm = 9;
        L.forEach((t, m) => {
          const d = ((f - t) * P.pas) / s;
          if (Math.abs(d) < Math.abs(dm)) ((dm = d), (marque = m));
        });
        if (Math.abs(dm) < 0.24) {
          x -= (gx / s) * dm;
          z -= (gz / s) * dm;
          h = hAt(x, z);
          q = i0 + L[marque];
        } else marque = -1;
      }
      // la hauteur : le talus monte en ligne droite, la diguette dépasse du bassin de 16 cm et retombe en biseau
      const bas = P.h0 + P.pas * i0,
        t =
          marque === 0
            ? bas
            : marque === 1
              ? bas + P.pas + P.hd
              : marque >= 2
                ? bas + P.pas
                : bas + P.pas * Math.min(1, f / b) + (f > b && f < b + P.d ? P.hd * (1 - (f - b) / P.d) : 0);
      pos[k * 3] = x;
      ab[k] = b;
      // (au pourtour, une diguette retient l'eau : 18 cm au-dessus du bassin, puis le talus redescend au sol)
      pos[k * 3 + 1] =
        h + 0.04 + (t - h) * w + (w < 0.999 ? 0.3 * Math.min(1, (0.999 - w) / 0.05) * Math.min(1, w / 0.6) : 0);
      pos[k * 3 + 2] = z;
      aq[k] = q;
      aw[k] = w;
    }
  // l'eau : un carré à plat par case, à la hauteur du bassin le plus bas de la case ; il passe sous le talus d'au-dessus (qui le cache)
  const eau = [],
    eq = [],
    eb = [],
    ew = [],
    ie = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const K = [i + j * N, i + 1 + j * N, i + (j + 1) * N, i + 1 + (j + 1) * N];
      if (K.every(k => aw[k] <= 0)) continue;
      idx.push(K[0], K[2], K[1], K[1], K[2], K[3]);
      if (K.every(k => aw[k] < 0.98)) continue;
      // un carré d'eau par bassin qui touche la case, à plat à sa hauteur : son bord du côté de la pente est coupé au point près (bioQ : la place
      // dans la bande, qui passe sous zéro plus bas) ; du côté du haut, il passe sous le talus du bassin d'au-dessus, qui le cache
      const b0 = Math.floor(Math.min(aq[K[0]], aq[K[1]], aq[K[2]], aq[K[3]])),
        b1 = Math.floor(Math.max(aq[K[0]], aq[K[1]], aq[K[2]], aq[K[3]]));
      for (let b = b0; b <= Math.min(b1, b0 + 3); b++) {
        if (!K.some(k => Math.floor(aq[k]) === b && aq[k] - b >= ab[k] + P.d * 0.5)) continue;
        const y = P.h0 + P.pas * (b + 1) + 0.04 + 0.06,
          o = eau.length / 3;
        for (const k of K) {
          eau.push(pos[k * 3], y, pos[k * 3 + 2]);
          eq.push(Math.max(-1, Math.min(aq[k] - b, 2)));
          eb.push(ab[k]);
          ew.push(aw[k]);
        }
        ie.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('bioQ', new THREE.BufferAttribute(aq, 1));
  g.setAttribute('bioW', new THREE.BufferAttribute(aw, 1));
  g.setAttribute('bioB', new THREE.BufferAttribute(ab, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (des normales à moitié redressées : les talus à l'ombre ne virent pas au noir à côté du sol de l'île, qui est éclairé en douceur)
  {
    const nn = g.attributes.normal.array;
    for (let k = 0; k < nn.length; k += 3) {
      const x = nn[k] * 0.45,
        y = nn[k + 1] * 0.45 + 0.55,
        z = nn[k + 2] * 0.45,
        l = Math.hypot(x, y, z);
      nn[k] = x / l;
      nn[k + 1] = y / l;
      nn[k + 2] = z / l;
    }
  }
  g.computeBoundingSphere();
  const corps = new THREE.Mesh(g, bioRizMat(P));
  corps.receiveShadow = true;
  corps.userData.rnSans = 1; // elle ne porte pas d'ombre sur le sol qu'elle recouvre
  G.add(corps);
  let tri = idx.length / 3;
  if (ie.length) {
    const ge = new THREE.BufferGeometry(),
      nn = new Float32Array(eau.length),
      ep = new Float32Array(eau.length / 3).fill(0.3);
    for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
    ge.setAttribute('position', new THREE.Float32BufferAttribute(eau, 3));
    ge.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    ge.setAttribute('rnP', new THREE.BufferAttribute(ep, 1));
    ge.setAttribute('bioQ', new THREE.Float32BufferAttribute(eq, 1));
    ge.setAttribute('bioB', new THREE.Float32BufferAttribute(eb, 1));
    ge.setAttribute('bioW', new THREE.Float32BufferAttribute(ew, 1));
    ge.setIndex(ie);
    ge.computeBoundingSphere();
    const m = new THREE.Mesh(ge, bioRizEau(P));
    m.renderOrder = 2;
    G.add(m);
    tri += ie.length / 3;
  }
  if (P.riz) {
    // le riz : en rangs, tournés comme la pièce, dans l'eau des bassins seulement
    const T = bioRizBrins(),
      cr = Math.cos(B.r),
      sr = Math.sin(B.r),
      M = [],
      D = new THREE.Object3D();
    for (let v = -R; v <= R; v += 0.95)
      for (let u = -R; u <= R; u += 0.7) {
        const jx = (pksHash(Math.round(u * 10), Math.round(v * 10), 31) - 0.5) * 0.22,
          x = B.x + cr * (u + jx) + sr * v,
          z = B.z - sr * (u + jx) + cr * v,
          d = bioRizD(B, x, z);
        if (bioRizBord(d, R) < 0.999) continue;
        const h = hAt(x, z),
          q = (h - P.h0) / P.pas,
          f = q - Math.floor(q);
        if (f < bioRizB(x, z, P) + P.d + 0.05 || f > 0.97) continue;
        const e = 0.85 + 0.4 * pksHash(Math.round(u * 10), Math.round(v * 10), 32);
        D.position.set(x, P.h0 + P.pas * (Math.floor(q) + 1) + 0.04, z);
        D.rotation.set(0, pksHash(Math.round(u * 10), Math.round(v * 10), 33) * 6.28, 0);
        D.scale.set(e, e, e);
        D.updateMatrix();
        M.push(D.matrix.clone());
      }
    if (M.length) {
      const im = new THREE.InstancedMesh(T.geo, T.mat, M.length);
      M.forEach((m, i) => im.setMatrixAt(i, m));
      im.frustumCulled = false;
      im.receiveShadow = true;
      im.userData.rnSans = 1;
      G.add(im);
      tri += M.length * 24;
    }
  }
  B.plan = P;
  B.sol = (x, z, d) => {
    const h = hAt(x, z);
    return h + 0.04 + (bioRizT(h, P, bioRizB(x, z, P)) - h) * bioRizBord(bioRizD(B, x, z), R);
  };
  return tri;
}
BIO_T.riziere.faire = (B, G) => bioTerrasses(B, G, { riz: true });
BIO_T.riziere.dans = (B, x, z) => bioRizBord(bioRizD(B, x, z), B.R) > 0.2;
// ---- tout (re)faire : quand la liste, le terrain ou le village changent
async function bioFaire(cle) {
  BIO.enCours = true;
  try {
    const G = new THREE.Group();
    G.name = 'biomes';
    BIO.tri = 0;
    for (const B of BIO.L) {
      const g = new THREE.Group();
      g.name = B.k;
      B.sol = null;
      B.obs = [];
      B.plantes = B.brume = B.lod = null;
      B.tri = (await BIO_T[B.k].faire(B, g)) || 0;
      BIO.tri += B.tri;
      G.add(g);
    }
    const on = bioVus();
    if (BIO.grp) {
      if (on) lob.remove(BIO.grp);
      BIO.grp.traverse(o => {
        if ((o.isMesh || o.isPoints) && !o.isInstancedMesh && !o.userData.garde) o.geometry.dispose(); // (les lots de plantes partagent les formes des packs)
      });
    }
    BIO.grp = G;
    BIO.fait = cle;
    if (on) lob.add(G);
  } catch (e) {
    BIO.panne = String((e && e.message) || e);
    console.warn('biomes : ' + BIO.panne);
  }
  BIO.enCours = false;
}
function rnBioOter() {
  if (BIO.grp && BIO.grp.parent) {
    lob.remove(BIO.grp);
    BIO.pk = null;
    if (typeof packsPaysage === 'function') packsPaysage();
  }
  const i = LWALK.indexOf(BIO_MARCHE);
  if (i >= 0) LWALK.splice(i, 1);
}
// à chaque image du nouveau rendu ; une photo (tests/rendushot.js) peut les cacher (bio : 0)
function rnBioTick(cam, dt) {
  const on = rnOpt('bio') && !(RN.photo && RN.photo.bio === 0);
  bioCharger();
  if (!on || BIO.panne || !BIO.L.length) {
    rnBioOter();
    if (!BIO.L.length) BIO.fait = null;
    return;
  }
  BIO.att -= dt;
  const cle = BIO.n + '|' + (RN.sol || 0) + '|' + save.vil.length + '|' + ROADS.edges.length;
  if (BIO.fait !== cle && !BIO.enCours && BIO.att <= 0 && PKS.lib && (PKS.tuiles || []).some(U => U.loin)) {
    BIO.att = 1;
    bioFaire(cle);
  }
  if (!BIO.grp) return;
  if (!BIO.grp.parent) lob.add(BIO.grp);
  // les arbres des packs se retirent des biomes (pksLibre, pksSig) : demandé une fois par changement
  if (BIO.pk !== bioSig()) {
    BIO.pk = bioSig();
    if (typeof packsPaysage === 'function') packsPaysage();
  }
  if (LWALK.indexOf(BIO_MARCHE) < 0) LWALK.push(BIO_MARCHE);
  bioVie(cam, dt);
}
