// [lobby/rendu.js] (« le nouveau rendu de l'île », commande de Grand Dieu tout-puissant du 11/12, étape 1) Le rendu « triple A » de son île d'essai (la grande île, ILG) :
// la scène est dessinée dans une cible en demi-flottants avec sa profondeur, puis occlusion → brume d'altitude → halos → courbe de couleurs → lissage des bords (FXAA).
// Les ombres du soleil (lSunL, une zone carrée qui suit le regard), une lumière avec du relief, un ciel à nuages (il garde les étoiles kStar, l'aurore kAur et l'astre PSKY).
// Seulement avec le vrai three.js r128 (le moteur d'aperçu des tests ne sait pas faire les cibles de rendu : les tests gardent le rendu d'avant), jamais sur une vraie île.
// Les boutons DEV (rnDevHtml, rnDev) sont gardés dans le téléphone (localStorage « ile5-rendu »), jamais dans la sauvegarde ni sur le réseau ; « Nouveau rendu : non » rend le jeu d'avant.
// Branché dans : lobbyTick (lobby/boucle.js : rnRendre à la place de renderer.render), ldevDraw (lobby/dev.js).
const RN_CLE = 'ile5-rendu';
const RN = (window.__rn = {
  on: false,
  panne: false,
  o: null, // les boutons DEV
  photo: null, // (tests/rendushot.js) un moment et des réglages imposés, pour refaire une vue
  A: null, // l'ambiance du moment (rnAmbiance)
  sun: new THREE.Vector3(-0.5, 0.6, -0.4).normalize(), // vers le soleil (ou la lune)
  uT: { value: 0 }, // l'heure du vent
  ech: 0.75, // la 3D dessinée à cette part de la taille de l'écran (lobby/rendu-mesure.js : elle s'adapte entre 0,6 et 1)
  force: null, // (« Mesurer ») les boutons imposés le temps d'une ligne de mesure
  // les réglages communs à tous les téléphones (pas de réglage « Qualité » dans cette mise à jour)
  q: {
    omb: 1536, // la carte d'ombres (2048 avant : 1536 ne se voit pas, 44 % de points en moins)
    ombR: 90,
    occ: 10,
    occR: 1.6,
    occK: 1.5,
    halo: [0.55, 0.7, 0.92],
    haloCiel: 0.3, // loin du soleil, le ciel ne fait un halo qu'au-dessus de seuil + 0,3 : pas les gros nuages blancs (ils voilaient le palais sur la Grand-Place)
    plaf: 1.25, // (1,6 avant le 15/12) le plafond d'une lumière avant les halos (le disque du soleil vaut 4, une fenêtre la nuit 2,7 : sans plafond ils brûlent l'image)
    contraste: 1.08,
    bords: 0.28,
    ray: 20,
    rayD: 110,
    rayK: 0.22, // 0,55 avant le 15/12 : face au soleil, les rayons voilaient tout de blanc (capture « face au soleil » de Grand Dieu tout-puissant)
    rayH: 70,
    feuille: 0, // la part du soleil qui traverse le feuillage (0 : ombre pleine)
    herbeCj: 0.15 // l'herbe à contre-jour : la part du soleil qui allume les brins quand on regarde vers lui
  }
});
const rnHex = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
// ---- la table des ambiances, une ligne par ciel (el : la hauteur du soleil en radians ; les couleurs en rouge, vert, bleu de 0 à 1)
const RN_AMB = {
  jour: {
    el: 0.62,
    sunCol: rnHex(0xfff1dc),
    sunI: 1.3,
    hemiSky: rnHex(0xc8dcff),
    hemiGnd: rnHex(0x8f8a6a),
    hemiI: 0.58,
    cTop: [0.14, 0.36, 0.8],
    cMid: [0.4, 0.64, 0.95],
    cHor: [0.8, 0.89, 0.97],
    cSun: [1, 0.94, 0.82],
    cldLit: [1, 1, 1],
    cldDark: [0.6, 0.69, 0.85],
    cover: 0.5,
    fogCol: [0.72, 0.83, 0.96],
    fogSun: [1, 0.96, 0.86],
    fogD: 0.0011,
    fogH: 90,
    rayHaut: 0,
    seaLo: rnHex(0xa9c4e6),
    seaHi: rnHex(0xffffff),
    seaGl: rnHex(0xfff4e0),
    tint: [1, 1, 1],
    expo: 1,
    sat: 1.04,
    kStar: 0,
    kAur: 0,
    pOn: 0,
    shal: [0.16, 0.62, 0.66],
    deep: [0.05, 0.3, 0.42]
  },
  doree: {
    el: 0.3,
    sunCol: rnHex(0xffbd78),
    sunI: 1.7,
    hemiSky: rnHex(0xbcb6f2),
    hemiGnd: rnHex(0x94705c),
    hemiI: 0.74,
    cTop: [0.13, 0.22, 0.52],
    cMid: [0.5, 0.47, 0.68],
    cHor: [1.0, 0.7, 0.42],
    cSun: [1, 0.72, 0.4],
    cldLit: [1, 0.8, 0.58],
    cldDark: [0.45, 0.38, 0.55],
    cover: 0.55,
    fogCol: [0.95, 0.72, 0.56],
    fogSun: [1.25, 0.85, 0.5],
    fogD: 0.0017,
    fogH: 70,
    rayHaut: 0,
    seaLo: rnHex(0x8a6fa8),
    seaHi: rnHex(0xffd9b0),
    seaGl: rnHex(0xffc890),
    tint: [1.02, 1, 0.97],
    expo: 1.2,
    sat: 1.16,
    kStar: 0,
    kAur: 0,
    pOn: 0,
    shal: [0.16, 0.62, 0.66],
    deep: [0.05, 0.3, 0.42]
  },
  crepuscule: {
    el: 0.17,
    sunCol: rnHex(0xff9f8a),
    sunI: 1.55,
    hemiSky: rnHex(0xa9b4ff),
    hemiGnd: rnHex(0x7a5f86),
    hemiI: 0.8,
    cTop: [0.07, 0.09, 0.34],
    cMid: [0.36, 0.3, 0.64],
    cHor: [1.0, 0.6, 0.62],
    cSun: [1, 0.66, 0.55],
    cldLit: [1, 0.74, 0.72],
    cldDark: [0.36, 0.32, 0.58],
    cover: 0.42,
    fogCol: [0.7, 0.58, 0.86],
    fogSun: [1.2, 0.72, 0.62],
    fogD: 0.0015,
    fogH: 60,
    rayHaut: 0.55,
    seaLo: rnHex(0x6f66b0),
    seaHi: rnHex(0xffc8d8),
    seaGl: rnHex(0xffb0c0),
    tint: [1, 0.99, 1.03],
    expo: 1.25,
    sat: 1.18,
    kStar: 0.9,
    kAur: 0.55,
    pOn: 1,
    shal: [0.1, 0.55, 0.66],
    deep: [0.05, 0.22, 0.46]
  }
};
// ---- les boutons DEV
function rnOpts() {
  if (!RN.o) {
    let o = null;
    try {
      o = JSON.parse(localStorage.getItem(RN_CLE) || '{}');
    } catch (_) {}
    RN.o = o && typeof o === 'object' ? o : {};
  }
  return RN.o;
}
// ---- (bloc B) le réglage « Qualité : haute / basse » des Paramètres : par appareil (localStorage['ile5-qualite']), rien dans la sauvegarde ni sur le réseau.
// Basse : ni reflet du décor, ni rayons, ni occlusion, ombres à 60 m dans une carte de 1 024, herbe jusqu'à 28 m (trois anneaux sur cinq), 3D à 0,6 de l'écran.
// Les boutons DEV de chaque effet restent par-dessus (un effet éteint au DEV reste éteint en haute) ; « Mesurer » mesure toujours en haute.
const RN_QCLE = 'ile5-qualite',
  RN_BAS = { reflet: 1, ray: 1, occ: 1 },
  RN_QBAS = { ombR: 60, omb: 1024, anneaux: 3, ech: 0.6 }; // (anneaux : les 3 premiers des 5 d'aujourd'hui, jusqu'à 28 m = les 2 premiers des 4 de la V22.8)
function rnBasse() {
  if (RN.bas === undefined) {
    let v = null;
    try {
      v = localStorage.getItem(RN_QCLE);
    } catch (_) {}
    RN.bas = v === 'basse';
  }
  return RN.bas;
}
const rnBas = () => !RN.force && (!RN.photo || !!RN.photo.bas) && rnBasse(); // (captures : pleine qualité, sauf photo « bas »)
function rnQualite(basse) {
  RN.bas = !!basse;
  try {
    if (basse) localStorage.setItem(RN_QCLE, 'basse');
    else localStorage.removeItem(RN_QCLE);
  } catch (_) {}
  RN.lent = 0;
  if (typeof RNH === 'object') RNH.refaire = true;
}
// glisse la ligne « Qualité » juste sous « Musique » dans les lignes générales des Paramètres
function lobAvecQualite(L) {
  const Q = rnQualiteLigne(),
    i = L.findIndex(l => l && l.id === 'mus');
  if (Q.length) L.splice(i < 0 ? L.length : i + 1, 0, Q[0]);
  return L;
}
// la ligne « Qualité » des Paramètres (lobby/carte.js) : seulement là où le nouveau rendu tourne
function rnQualiteLigne() {
  if (!rnVoulu() || RN.panne) return [];
  return [
    {
      id: 'qual',
      nom: 'Qualité',
      val: rnBasse() ? 'basse' : 'haute',
      fait: () => {
        rnQualite(!rnBasse());
        toast(rnBasse() ? 'Qualité basse : plus fluide, moins d’effets.' : 'Qualité haute : tous les effets.');
      }
    }
  ];
}
// en haute, sous 30 images/s pendant 10 s : on propose une fois (par visite) de passer en basse, par l'annonce du haut de l'écran, jamais au milieu
function rnLenteur(dt) {
  if (RN.bas || RN.dit || RN.force || RN.photo || RN.mes || !(dt > 0)) return;
  RN.lentN = (RN.lentN || 0) + 1;
  RN.lentT = (RN.lentT || 0) + dt;
  if (RN.lentT < 1) return;
  const ips = RN.lentN / RN.lentT;
  RN.lentN = RN.lentT = 0;
  RN.lent = ips < 30 ? (RN.lent || 0) + 1 : 0;
  if (RN.lent >= 10) {
    RN.dit = true;
    toast('Le jeu manque de fluidité : essaie « Qualité : basse » dans Paramètres (carte).', { duree: 7 });
  }
}
const rnOpt = k => (RN.force && k in RN.force ? RN.force[k] : rnOpts()[k]) !== 0 && !(RN_BAS[k] && rnBas());
function rnBascule(k) {
  const o = rnOpts();
  o[k] = rnOpt(k) ? 0 : 1;
  try {
    localStorage.setItem(RN_CLE, JSON.stringify(o));
  } catch (_) {}
}
// (outil DEV, pour les captures) le soleil posé par rapport au regard : [nom, angle (rad), hauteur (rad)]
const RN_SOLEIL = [
  ['le cycle'],
  ['de face (image 4 : 0,14 ; 0,42)', 0.14, 0.42],
  ['de trois quarts (image 2 : 0,8 ; 0,3)', 0.8, 0.3],
  ['dans le dos (image 1 : 2,2 ; 0,62)', 2.2, 0.62]
];
const RN_BOUTONS = [
  ['omb', 'Ombres'],
  ['occ', 'Occlusion (creux sombres)'],
  ['halo', 'Halos'],
  ['ray', 'Rayons du soleil'],
  ['herbe', 'Herbe haute'],
  ['reflet', 'Reflet du décor dans l’eau'],
  ['fee', 'Féerie (lueurs, cristaux, îlots, astre)'],
  ['vie', 'Vie et sons (animaux, ambiance, musique de nuit)'],
  ['mod', 'Vrais modèles (maisons du kit, cerisiers, érables, pont rouge, mas)'],
  ['bio', 'Biomes (les pièces posées au Marteau)']
];
// le nouveau rendu peut-il tourner ici ? Le vrai three.js r128 (WebGL 2), jamais le moteur d'aperçu des tests
function rnPeut() {
  return (
    !window.__norendu &&
    !RN.panne &&
    THREE.REVISION === '128' &&
    typeof THREE.WebGLRenderTarget === 'function' &&
    !!(renderer.capabilities && renderer.capabilities.isWebGL2)
  );
}
// sur l'île d'essai seulement : la grande île (ILG), jamais une vraie île
function rnIci() {
  return !!(ILG && window.ESSAI && window.ESSAI.essai());
}
function rnVoulu() {
  return rnPeut() && rnIci() && rnOpt('r');
}
function rnDevHtml(B) {
  if (RN.panne && rnIci()) return B('rn:panne', 'Nouveau rendu : en panne ici (' + (RN.err || '?').slice(0, 60) + ')'); // à dire à Claude
  if (!rnPeut() || !rnIci()) return '';
  let h = B('rn:r', 'Nouveau rendu : ' + (rnOpt('r') ? 'oui' : 'non'), rnOpt('r'));
  if (rnOpt('r')) {
    for (const [k, nom] of RN_BOUTONS) h += B('rn:' + k, '· ' + nom + ' : ' + (rnOpt(k) ? 'oui' : 'non'), rnOpt(k));
    h += B(
      'rn:ech',
      '· Taille de la 3D : ' +
        RN_ECHNOM[rnOpts().ech || ''] +
        (rnOpts().ech ? '' : ', là ' + String(RN.ech).replace('.', ',')),
      !!rnOpts().ech
    );
    h += B('rn:mes', '· Mesurer les images/s (1 min 30, sans toucher)');
    h += B('rn:sol', '· Soleil (pour les captures) : ' + RN_SOLEIL[rnOpts().sol || 0][0], !!rnOpts().sol);
    h += B('rn:son', '· Sons : ' + (RNV.solo ? 'seulement ' + RN_SOLO[RNV.solo] : 'toutes les couches'), !!RNV.solo);
    h += B('rn:lac', '· Remettre le lac en eau');
    h += B('rn:mom', '· Moment : ' + RN_MOMNOM[rnOpts().mom || ''], !!rnOpts().mom); // l'outil pour sauter à un moment du cycle (les captures)
  }
  return h;
}
function rnDev(a) {
  if (typeof a !== 'string' || !a.startsWith('rn:')) return false;
  if (a === 'rn:panne') return true;
  if (a === 'rn:mes') {
    $('lDevP').hidden = true;
    rnMesurer();
    return true;
  }
  if (a === 'rn:ech') {
    // s'adapte → 0,6 → 0,75 → 1 → s'adapte
    const L = [0, 0.6, 0.75, 1],
      o = rnOpts();
    o.ech = L[(L.indexOf(o.ech || 0) + 1) % L.length];
    if (!o.ech) delete o.ech;
    try {
      localStorage.setItem(RN_CLE, JSON.stringify(o));
    } catch (_) {}
    toast('Taille de la 3D : ' + RN_ECHNOM[o.ech || '']);
    return true;
  }
  if (a === 'rn:son') {
    // une couche de son à la fois, à son plus fort, où que l'on soit : pour dire laquelle sonne mal (rien n'est gardé : revient à « toutes » au rechargement)
    RNV.solo = ((RNV.solo || 0) + 1) % RN_SOLO.length;
    RNV.son = RNV.chant = 0;
    toast('Sons : ' + (RNV.solo ? 'seulement ' + RN_SOLO[RNV.solo] : 'toutes les couches'));
    return true;
  }
  if (a === 'rn:lac') {
    // le lac de la montagne (palier 4) : rempli à nouveau jusqu'à son niveau, comme la première fois
    const avant = save.eauLac;
    save.eauLac = 0;
    eauLac();
    if (!save.eauLac) save.eauLac = avant;
    toast(
      solPlat()
        ? 'L’île est à plat : pas de lac.'
        : palA(4)
          ? 'Le lac de la montagne est remis en eau.'
          : 'Pas de lac ici : il arrive au palier 4.'
    );
    return true;
  }
  if (a === 'rn:sol') {
    // l'angle du soleil par rapport au regard, comme sur les images de Frédéric (pour refaire ses vues sur le téléphone) ; « le cycle » : comme en jeu
    const o = rnOpts();
    o.sol = ((o.sol || 0) + 1) % RN_SOLEIL.length;
    if (!o.sol) delete o.sol;
    try {
      localStorage.setItem(RN_CLE, JSON.stringify(o));
    } catch (_) {}
    toast('Soleil : ' + RN_SOLEIL[o.sol || 0][0]);
    return true;
  }
  if (a === 'rn:mom') {
    // cycle → aube → plein jour → heure dorée → crépuscule → nuit → cycle
    const L = Object.keys(RN_MOMNOM),
      o = rnOpts();
    o.mom = L[(L.indexOf(o.mom || '') + 1) % L.length];
    try {
      localStorage.setItem(RN_CLE, JSON.stringify(o));
    } catch (_) {}
    toast('Moment : ' + RN_MOMNOM[o.mom]);
    return true;
  }
  const k = a.slice(3),
    nom = k === 'r' ? 'Nouveau rendu' : (RN_BOUTONS.find(b => b[0] === k) || [0, k])[1];
  rnBascule(k);
  toast(nom + ' : ' + (rnOpt(k) ? 'allumé' : 'éteint'));
  return true;
}
// ---- les shaders
const RN_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const RN_BRUIT = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1.,0.)), f.x), mix(hh(i+vec2(0.,1.)), hh(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for(int i = 0; i < 5; i++){ s += a * nn(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }`;
// le ciel : dégradé, soleil, nuages éclairés par le soleil (bruit en 5 couches), étoiles, aurore, astre à anneau éclairé par le soleil
const RN_CIEL_F =
  `varying vec3 vDir; uniform vec3 sunDir, cTop, cMid, cHor, cSun, cDisc, cldLit, cldDark, pDir, pCol1, pCol2; uniform float t, cover, kStar, kAur, pOn, pR, pTilt;
` +
  RN_BRUIT +
  `
void main(){ vec3 d = normalize(vDir); float h = d.y;
  vec3 col = mix(cMid, cTop, smoothstep(0.05, 0.75, h)); col = mix(cHor, col, smoothstep(-0.12, 0.32, h));
  float s = max(dot(d, sunDir), 0.0);
  col += cSun * (pow(s, 6.0) * 0.12 + pow(s, 40.0) * 0.32 + pow(s, 400.0) * 2.5); // (15/12, « le soleil est trop puissant ») lueur autour du disque réduite
  col = mix(col, cDisc, smoothstep(0.9990, 0.9996, s));
  if (kStar > 0.0 && h > 0.0) { vec3 q = d * 190.0, fl = floor(q); float st = hh(fl.xy + fl.z * 17.3); float rond = 1.0 - smoothstep(0.12, 0.3, length(fract(q) - 0.5));
    col += vec3(0.9, 0.95, 1.25) * step(0.985, st) * rond * (0.55 + 0.45 * sin(t * 3.0 + st * 90.0)) * kStar * 2.2 * smoothstep(0.0, 0.25, h); }
  if (kAur > 0.0 && h > 0.04) { vec2 a = d.xz / (h + 0.3); float band = fbm(vec2(a.x * 1.1 + t * 0.02, a.y * 0.3 + 3.0)); float cur = smoothstep(0.5, 0.58, band) * (1.0 - smoothstep(0.58, 0.74, band));
    float ray = 0.55 + 0.45 * nn(vec2(a.x * 16.0, t * 0.3)); vec3 ac = mix(vec3(0.2, 1.0, 0.7), vec3(0.75, 0.4, 1.0), smoothstep(0.1, 0.65, h));
    col += ac * cur * ray * kAur * smoothstep(0.04, 0.3, h); }
  if (pOn > 0.0 && dot(d, pDir) > 0.0) { vec3 pu = normalize(cross(vec3(0.0, 1.0, 0.0), pDir)), pw = cross(pDir, pu); float x = dot(d, pu) / pR, y = dot(d, pw) / pR, r2 = x * x + y * y;
    float ca = cos(pTilt), sa = sin(pTilt), xr = x * ca + y * sa, yr = -x * sa + y * ca;
    col += pCol2 * 0.1 * exp(-max(sqrt(r2) - 1.0, 0.0) * 3.5) * pOn;
    if (r2 < 1.0) { float z = sqrt(1.0 - r2); vec3 nrm = normalize(pu * x + pw * y - pDir * z); float lit = clamp(dot(nrm, sunDir) * 1.15 + 0.22, 0.0, 1.0);
      vec3 pc = mix(pCol1, pCol2, 0.5 + 0.5 * sin(yr * 8.0 + sin(xr * 3.0 + yr * 2.0) * 0.9)); pc = mix(pc, pCol2 * 1.3, pow(r2, 4.0));
      col = mix(col, pc * (0.3 + 1.15 * lit), (0.3 + 0.7 * lit) * (1.0 - smoothstep(0.95, 1.0, r2)) * pOn); }
    float rr = length(vec2(xr, yr / 0.28)); float ring = smoothstep(1.32, 1.38, rr) * (1.0 - smoothstep(2.1, 2.2, rr)) * (0.5 + 0.5 * sin(rr * 46.0) * sin(rr * 13.0));
    if (r2 < 1.0 && yr > 0.0) ring = 0.0;
    col = mix(col, vec3(1.25, 1.1, 0.95), ring * 0.7 * pOn); }
  if (h > 0.0) {
    vec2 uv = d.xz / (h + 0.16) * 1.15 + vec2(t * 0.004, 0.0);
    float n = fbm(uv), n2 = fbm(uv * 2.7 + 4.0);
    float dens = n * 0.75 + n2 * 0.25;
    float c = smoothstep(1.0 - cover - 0.08, 1.0 - cover + 0.2, dens);
    float nl = fbm(uv + normalize(sunDir.xz + 0.001) * 0.11) * 0.75 + n2 * 0.25;
    float sh = clamp(0.62 + (dens - nl) * 3.2, 0.0, 1.0);
    vec3 cc = mix(cldDark, cldLit * 1.25, sh);
    cc += cSun * pow(s, 5.0) * 0.55 * (1.0 - c * 0.5);
    cc = mix(cHor * 1.05, cc, smoothstep(0.0, 0.22, h));
    col = mix(col, cc, c * smoothstep(0.0, 0.1, h));
  }
  gl_FragColor = vec4(col, 1.0); }`;
// l'occlusion (les creux sombres, d'après la profondeur seule) et les rayons du soleil (lumière volumétrique imitée : pour chaque point de l'écran, on avance
// dans l'air jusqu'au décor ; à chaque pas, la carte d'ombres dit si le soleil arrive), dans UNE passe en demi-taille (fluidité) :
// r = l'occlusion, g = les rayons, b = la distance (le flou d'après ne mélange pas le proche et le lointain). Un décalage au hasard par point (pas de bandes).
const RN_AR_F = `varying vec2 vUv; uniform sampler2D tDepth, tSh; uniform mat4 projInv, proj, camW, shM; uniform vec3 camPos, sunDir; uniform float R, K, asp, maxD, hF, bz;
vec3 vp(vec2 uv){ float d = texture2D(tDepth, uv).x; vec4 v = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
float unp(vec4 v){ return dot(v, vec4(0.99609375 / 16777216.0, 0.99609375 / 65536.0, 0.99609375 / 256.0, 0.99609375)); }
void main(){ float d0 = texture2D(tDepth, vUv).x; float ao = 1.0, ry = 0.0; vec3 p = vp(vUv);
  float br = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
#if OCC
  vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (n.z < 0.0) n = -n;
  if (d0 < 0.99999) { float sr = clamp(R * proj[1][1] / (-p.z) * 0.5, 0.004, 0.09); float a0 = br * 6.2831853; float occ = 0.0;
    for (int i = 0; i < NB; i++) { float fi = float(i); float r = sqrt((fi + 0.5) / float(NB)) * sr; float a = a0 + fi * 2.399963;
      vec3 q = vp(vUv + vec2(cos(a) / asp, sin(a)) * r); vec3 v = q - p; float dd = dot(v, v);
      occ += max(dot(v, n) / sqrt(dd + 0.0001) - 0.12, 0.0) / (1.0 + dd / (R * R)); }
    ao = 1.0 - clamp(occ / float(NB) * K, 0.0, 1.0) * (1.0 - smoothstep(180.0, 420.0, -p.z)); }
#endif
#if RAY
  { vec4 v = projInv * vec4(vUv * 2.0 - 1.0, min(d0, 0.9999) * 2.0 - 1.0, 1.0); v /= v.w; vec3 wp = (camW * v).xyz; vec3 rd = wp - camPos; float dist = length(rd); rd /= dist; dist = min(dist, maxD);
    float acc = 0.0, tot = 0.0;
    for (int i = 0; i < PAS; i++) { vec3 q = camPos + rd * dist * (float(i) + br) / float(PAS); vec4 sc = shM * vec4(q, 1.0); sc.xyz /= sc.w;
      float lit = 1.0; if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = step(sc.z - bz, unp(texture2D(tSh, sc.xy)));
      float w = exp(-max(q.y, 0.0) / hF); acc += lit * w; tot += w; }
    float c = max(dot(rd, sunDir), 0.0); float ph = 0.06 + 0.3 * pow(c, 2.0) + 2.2 * pow(c, 8.0);
    float part = acc / max(tot, 0.0001);
    ry = part * part * (tot / float(PAS)) * dist / maxD * ph; }
#endif
  gl_FragColor = vec4(ao, ry, -p.z * 0.0005, 1.0); }`;
// le flou de cette passe (16 points) : il ne mélange que ce qui est à peu près à la même distance (les bords des objets restent nets)
const RN_FLOU_F = `varying vec2 vUv; uniform sampler2D tA; uniform vec2 px;
void main(){ vec3 c = texture2D(tA, vUv).rgb; vec2 s = vec2(0.0); float ws = 0.0; float tol = c.b * 0.06 + 0.0004;
  for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) { vec3 q = texture2D(tA, vUv + (vec2(float(i), float(j)) + 0.5) * px).rgb;
    float w = max(0.0, 1.0 - abs(q.b - c.b) / tol) + 0.0001; s += q.rg * w; ws += w; }
  gl_FragColor = vec4(s / ws, c.b, 1.0); }`;
// la composition : l'occlusion, puis la brume d'altitude (plus épaisse en bas, elle prend la couleur du soleil dans sa direction), puis les rayons
const RN_COMP_F = `varying vec2 vUv; uniform sampler2D tC, tDepth, tA; uniform mat4 projInv, camW; uniform vec3 camPos, sunDir, fogCol, fogSun; uniform float fogD, fogH, kA, rayK;
void main(){ vec3 col = texture2D(tC, vUv).rgb; float d = texture2D(tDepth, vUv).x; vec2 ar = texture2D(tA, vUv).rg;
  if (d < 0.99999) { float ao = mix(1.0, ar.r, kA); col *= mix(vec3(0.42, 0.45, 0.6), vec3(1.0), ao);
    vec4 v = projInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); v /= v.w; vec3 wp = (camW * v).xyz; vec3 rd = wp - camPos; float dist = length(rd); rd /= dist;
    float hm = max(0.0, (camPos.y + wp.y) * 0.5 + 20.0);
    float f = 1.0 - exp(-dist * fogD * exp(-hm / fogH) * 1.6);
    float sa = pow(max(dot(rd, sunDir), 0.0), 6.0);
    col = mix(col, mix(fogCol, fogSun, sa * 0.5), clamp(f, 0.0, 0.94)); }
  if (rayK > 0.0) col += fogSun * ar.g * rayK;
  gl_FragColor = vec4(col, 1.0); }`;
// les halos (comme UnrealBloomPass : ce qui dépasse le seuil, flouté sur 5 tailles, puis ajouté). (fluidité) Tout se passe au quart de la taille et en dessous :
// le seuil est pris sur 4 points voisins puis moyenné (une petite lumière garde son halo). plaf : le plafond d'une lumière (le disque du soleil, une fenêtre la nuit ne brûlent pas l'image)
const RN_SEUIL_F = `varying vec2 vUv; uniform sampler2D tC, tDepth; uniform float seuil, plaf, ciel, asp; uniform vec2 px; uniform vec3 sol;
vec3 s(vec2 o){ vec3 c = texture2D(tC, vUv + o * px).rgb; vec2 e = (vUv - sol.xy) * vec2(asp, 1.0);
  float l = dot(c, vec3(0.299, 0.587, 0.114)), se = seuil + ciel * step(0.99999, texture2D(tDepth, vUv + o * px).x) * mix(1.0, mix(0.85, 1.0, smoothstep(0.3, 0.75, length(e))), sol.z); return c * smoothstep(se, se + 0.01, l) * min(1.0, plaf / max(l, 0.0001)); }
void main(){ gl_FragColor = vec4(0.25 * (s(vec2(1.0, 1.0)) + s(vec2(-1.0, -1.0)) + s(vec2(1.0, -1.0)) + s(vec2(-1.0, 1.0))), 1.0); }`;
const RN_GAUSS_F = `varying vec2 vUv; uniform sampler2D tC; uniform vec2 dir;
float g(float x){ return 0.39894 * exp(-0.5 * x * x / (float(RAYON) * float(RAYON))) / float(RAYON); }
void main(){ float w = g(0.0), ws = w; vec3 s = texture2D(tC, vUv).rgb * w;
  for (int i = 1; i < RAYON; i++) { float x = float(i); w = g(x); vec2 o = dir * x;
    s += (texture2D(tC, vUv + o).rgb + texture2D(tC, vUv - o).rgb) * w; ws += 2.0 * w; }
  gl_FragColor = vec4(s / ws, 1.0); }`;
// la fin, en UNE passe (fluidité) : le lissage des bords (FXAA, la version courte, sur l'image avant la courbe), les halos ajoutés, puis la courbe de film
// (elle n'arrondit que les hautes lumières), le contraste, les couleurs, les bords assombris. Le jeu n'est pas en sRGB : rien n'est converti.
const RN_FIN_F = `varying vec2 vUv; uniform sampler2D tC, b0, b1, b2, b3, b4; uniform float expo, contrast, sat, vig, hK, hR; uniform vec3 tint; uniform vec2 px;
float lf(float f){ return mix(f, 1.2 - f, hR); }
vec3 film(vec3 c){ vec3 k = vec3(0.62); vec3 hi = k + (1.0 - k) * (1.0 - exp(-(c - k) / (1.0 - k) * 0.9)); return mix(c, hi, step(k, c)); }
float lu(vec3 c){ return dot(min(c * expo, vec3(1.0)), vec3(0.299, 0.587, 0.114)); }
void main(){
  float nw = lu(texture2D(tC, vUv + vec2(-1.0, -1.0) * px).rgb), ne = lu(texture2D(tC, vUv + vec2(1.0, -1.0) * px).rgb);
  float sw = lu(texture2D(tC, vUv + vec2(-1.0, 1.0) * px).rgb), se = lu(texture2D(tC, vUv + vec2(1.0, 1.0) * px).rgb);
  vec3 m = texture2D(tC, vUv).rgb; float lm = lu(m);
  float lmin = min(lm, min(min(nw, ne), min(sw, se))), lmax = max(lm, max(max(nw, ne), max(sw, se)));
  vec2 dir = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se));
  float red = max((nw + ne + sw + se) * 0.03125, 0.0078125), rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + red);
  dir = clamp(dir * rcp, -8.0, 8.0) * px;
  vec3 a = 0.5 * (texture2D(tC, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tC, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
  vec3 b = a * 0.5 + 0.25 * (texture2D(tC, vUv - dir * 0.5).rgb + texture2D(tC, vUv + dir * 0.5).rgb);
  float lb = lu(b); vec3 c = (lb < lmin || lb > lmax) ? a : b;
  if (hK > 0.0) c += hK * (lf(1.0) * texture2D(b0, vUv).rgb + lf(0.8) * texture2D(b1, vUv).rgb + lf(0.6) * texture2D(b2, vUv).rgb + lf(0.4) * texture2D(b3, vUv).rgb + lf(0.2) * texture2D(b4, vUv).rgb);
  c = film(max(c * expo * tint, 0.0));
  c = (c - 0.5) * contrast + 0.5; float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, sat);
  c = mix(c, c * vec3(1.03, 1.0, 0.95), smoothstep(0.45, 1.0, l)); c = mix(c * vec3(0.95, 0.99, 1.06), c, smoothstep(0.0, 0.45, l));
  vec2 q = vUv - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.85, dot(q, q) * 2.2);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }`;
// ---- la fabrique (une fois) : le triangle plein écran, les matières des passes, le ciel
function rnFaire() {
  if (RN.fait) return;
  RN.fait = true;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  RN.quad = new THREE.Mesh(g, null);
  RN.quad.frustumCulled = false;
  RN.qcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const M = (f, u, o) =>
      new THREE.ShaderMaterial(
        Object.assign(
          { uniforms: u, vertexShader: RN_VS, fragmentShader: f, depthTest: false, depthWrite: false },
          o || {}
        )
      ),
    T = () => ({ value: null }),
    m4 = () => ({ value: new THREE.Matrix4() }),
    v3 = () => ({ value: new THREE.Vector3() }),
    v2 = () => ({ value: new THREE.Vector2() });
  RN.uAR = {
    tDepth: T(),
    tSh: T(),
    projInv: m4(),
    proj: m4(),
    camW: m4(),
    shM: m4(),
    camPos: v3(),
    sunDir: { value: RN.sun },
    R: { value: 1.6 },
    K: { value: 1.5 },
    asp: { value: 1 },
    maxD: { value: 110 },
    hF: { value: 70 },
    bz: { value: 0.0025 }
  };
  // trois versions de la passe : l'occlusion seule, les rayons seuls, les deux (un bouton DEV éteint n'est pas calculé)
  RN.mAR = [0, 1, 2, 3].map(
    k =>
      k &&
      M(RN_AR_F, RN.uAR, {
        defines: { NB: RN.q.occ, PAS: RN.q.ray, OCC: k & 1, RAY: k >> 1 },
        extensions: { derivatives: true }
      })
  );
  RN.mFlou = M(RN_FLOU_F, { tA: T(), px: v2() });
  RN.mComp = M(RN_COMP_F, {
    tC: T(),
    tDepth: T(),
    tA: T(),
    projInv: m4(),
    camW: m4(),
    camPos: v3(),
    sunDir: { value: RN.sun },
    fogCol: v3(),
    fogSun: v3(),
    fogD: { value: 0.001 },
    fogH: { value: 90 },
    kA: { value: 1 },
    rayK: { value: 0 }
  });
  RN.mSeuil = M(RN_SEUIL_F, {
    tC: T(),
    tDepth: T(),
    seuil: { value: 0.92 },
    plaf: { value: 4 },
    ciel: { value: 0 },
    asp: { value: 1 },
    sol: { value: new THREE.Vector3() },
    px: v2()
  });
  RN.mGauss = [2, 5, 8, 13, 21].map(r => M(RN_GAUSS_F, { tC: T(), dir: v2() }, { defines: { RAYON: r } }));
  RN.mFin = M(RN_FIN_F, {
    tC: T(),
    b0: T(),
    b1: T(),
    b2: T(),
    b3: T(),
    b4: T(),
    expo: { value: 1 },
    contrast: { value: 1.08 },
    sat: { value: 1.1 },
    vig: { value: 0.28 },
    hK: { value: 0.55 },
    hR: { value: 0.7 },
    tint: v3(),
    px: v2()
  });
  // le ciel : il reprend les couleurs, les étoiles (kStar) et l'aurore (kAur) du ciel d'avant (lskyU, les mêmes réglages), et y ajoute les nuages et l'astre
  RN.skyU = {
    sunDir: { value: RN.sun },
    t: lskyU.t,
    cTop: lskyU.cTop,
    cMid: lskyU.cMid,
    cHor: lskyU.cHor,
    cSun: lskyU.cSun,
    kStar: lskyU.kStar,
    kAur: lskyU.kAur,
    cldLit: v3(),
    cDisc: { value: new THREE.Vector3(4, 3.7, 3.2) },
    cldDark: v3(),
    cover: { value: 0.5 },
    pOn: { value: 0 },
    pDir: { value: new THREE.Vector3(0.3, 0.4, -0.8).normalize() },
    pR: { value: 0.15 },
    pTilt: { value: 0.45 },
    pCol1: { value: new THREE.Vector3(0.95, 0.62, 0.55) },
    pCol2: { value: new THREE.Vector3(0.62, 0.72, 1.0) }
  };
  RN.sky = new THREE.ShaderMaterial({
    uniforms: RN.skyU,
    vertexShader: SKY_V,
    fragmentShader: RN_CIEL_F,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false
  });
  RN.DM = new Map(); // les matières de profondeur des feuillages découpés (une pour les objets simples, une pour les lots)
  RN.uPerce = RN.uPerce || { value: 0 };
  RN.feuilles = new Map(); // les matières de feuillage retouchées (et leur onBeforeCompile d'avant)
  RN.vus = new WeakMap(); // ce que chaque objet faisait avant (ombre portée, ombre reçue, matière de profondeur)
  RN.demi = renderer.extensions.get('EXT_color_buffer_float') || renderer.extensions.get('EXT_color_buffer_half_float');
}
// les cibles de rendu, à la taille de l'écran (refaites quand elle change)
function rnCibles(W, H) {
  if (RN.W === W && RN.H === H) return;
  for (const c of RN.cibles || []) c.dispose();
  RN.W = W;
  RN.H = H;
  const L = [],
    rt = (w, h, o) => {
      const c = new THREE.WebGLRenderTarget(
        Math.max(1, w),
        Math.max(1, h),
        Object.assign(
          {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            type: RN.demi ? THREE.HalfFloatType : THREE.UnsignedByteType,
            depthBuffer: false,
            stencilBuffer: false
          },
          o || {}
        )
      );
      L.push(c);
      return c;
    },
    w2 = W >> 1,
    h2 = H >> 1;
  RN.rtScene = rt(W, H, { depthBuffer: true });
  const dt = (RN.rtScene.depthTexture = new THREE.DepthTexture(W, H));
  dt.type = THREE.UnsignedIntType;
  dt.minFilter = dt.magFilter = THREE.NearestFilter;
  RN.rtComp = rt(W, H);
  RN.rtA = rt(w2, h2);
  RN.rtA2 = rt(w2, h2);
  RN.rtRefl = rt(w2, h2, { depthBuffer: true }); // le reflet de l'eau : un quart des points de l'écran
  RN.rtB = rt(W >> 2, H >> 2);
  RN.rtH = [];
  RN.rtV = [];
  // les 5 flous des halos : au quart de la taille (deux fois), puis au 8e, au 16e, au 32e
  for (let i = 0, w = W >> 2, h = H >> 2; i < 5; i++) {
    RN.rtH.push(rt(w, h));
    RN.rtV.push(rt(w, h));
    if (i) {
      w >>= 1;
      h >>= 1;
    }
  }
  RN.cibles = L;
}
function rnPasse(mat, cible) {
  RN.quad.material = mat;
  renderer.setRenderTarget(cible);
  renderer.render(RN.quad, RN.qcam);
}
// ---- les ombres : qui en fait, qui en reçoit. Ni le ciel, ni la mer de nuages, ni l'eau, ni les lueurs (matières à part, transparentes ou lumineuses), ni l'herbe haute (userData.rnSans)
function rnProfondeur(m, lot) {
  const k = m.uuid + (lot ? 'i' : 'm');
  let d = RN.DM.get(k);
  if (!d)
    RN.DM.set(
      k,
      (d = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: m.map,
        alphaTest: m.alphaTest,
        side: THREE.DoubleSide
      }))
    );
  // le feuillage laisse passer une part du soleil : un point sur deux de son ombre est percé (motif fixe dans la carte d'ombres, adouci par son flou)
  // → un sous-bois tacheté de lumière, pas une ombre pleine sous chaque arbre
  if (!d.onBeforeCompile.rn) {
    d.onBeforeCompile = sh => {
      sh.uniforms.rnPerce = RN.uPerce;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float rnPerce;')
        .replace(
          '#include <alphatest_fragment>',
          '#include <alphatest_fragment>\n  if (fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) < rnPerce) discard;'
        );
    };
    d.onBeforeCompile.rn = 1;
  }
  return d;
}
// les feuillages découpés (une texture, des deux côtés) laissent passer la lumière à contre-jour : la face à l'ombre reçoit une part du soleil qui tape de l'autre côté
function rnFeuilleShader(sh) {
  // et le vent dans les arbres en lot (les cimes se balancent, les feuilles frémissent)
  sh.uniforms.rnT = RN.uT;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float rnT;').replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
#ifdef USE_INSTANCING
{
  vec3 rnO = instanceMatrix[3].xyz;
  float rnS = dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
  float rnV = sin(rnT * 1.3 + rnO.x * 0.11 + rnO.z * 0.13) + sin(rnT * 2.9 + transformed.x * 1.7 + transformed.z * 1.3 + rnO.x) * 0.35;
  transformed += (vec3(0.07, 0.0, 0.045) * rnV) * mat3(instanceMatrix) / rnS * smoothstep(0.5, 7.0, max(transformed.y, 0.0) * sqrt(rnS));
}
#endif`
  );
  // (corrigé le 12/12) la part du soleil qui traverse la feuille s'ajoute juste avant l'ombre : posée plus haut, three.js l'écrasait (elle n'avait aucun effet)
  sh.fragmentShader = sh.fragmentShader.replace(
    'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();',
    '#ifdef DOUBLE_SIDED\n  reflectedLight.directDiffuse += ( gl_FrontFacing ? vLightBack : vLightFront ) * vec3( 0.62, 0.7, 0.3 );\n#endif\n  reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();'
  );
}
function rnFeuille(m) {
  if (RN.feuilles.has(m) || !m.isMeshLambertMaterial || m.side !== THREE.DoubleSide) return;
  RN.feuilles.set(m, m.onBeforeCompile);
  const avant = m.onBeforeCompile;
  m.onBeforeCompile = sh => {
    avant.call(m, sh);
    rnFeuilleShader(sh);
  };
  m.needsUpdate = true;
}
function rnMarquer() {
  const V = RN.vus;
  lob.traverse(o => {
    if (!o.isMesh || V.has(o)) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    V.set(o, [o.castShadow, o.receiveShadow, o.customDepthMaterial]);
    if (!m || o === lsky || o.userData.rnSans) {
      o.castShadow = false;
      return;
    }
    if (m.isShaderMaterial || m.blending === THREE.AdditiveBlending) {
      o.castShadow = o.receiveShadow = false;
      return;
    }
    const solide = !m.transparent || m.opacity > 0.95;
    o.receiveShadow = !m.isMeshBasicMaterial;
    o.castShadow = solide && !m.isMeshBasicMaterial;
    if (o.castShadow && m.map && m.alphaTest > 0) {
      o.customDepthMaterial = rnProfondeur(m, !!o.isInstancedMesh);
      rnFeuille(m);
    }
  });
}
function rnDemarquer() {
  const V = RN.vus;
  lob.traverse(o => {
    const a = o.isMesh && V.get(o);
    if (!a) return;
    o.castShadow = a[0];
    o.receiveShadow = a[1];
    if (a[2]) o.customDepthMaterial = a[2];
    else delete o.customDepthMaterial;
  });
  RN.vus = new WeakMap();
  for (const [m, f] of RN.feuilles) {
    m.onBeforeCompile = f;
    m.needsUpdate = true;
  }
  RN.feuilles.clear();
}
// la zone d'ombres : un carré qui suit le regard, plus large quand on prend de la hauteur ; il avance par pas d'un point de la carte (les ombres ne tremblent pas en marchant)
const RN_OMB_PAS = [1, 1.45, 2, 2.9];
function rnOmbres(cam) {
  const on = rnOpt('omb'),
    S = lSunL.shadow;
  if (lSunL.castShadow !== on) lSunL.castShadow = on;
  if (RN.uPerce) RN.uPerce.value = RN.q.feuille;
  if (!on) return;
  const QO = rnBas() ? RN_QBAS : RN.q;
  const c = RN.v1.setFromMatrixPosition(cam.matrixWorld),
    f = cam.getWorldDirection(RN.v2),
    alt = Math.max(0, c.y - Math.max(hAt(c.x, c.z), -1));
  let pas = RN_OMB_PAS[0];
  for (const p of RN_OMB_PAS) if (alt > (p - 1) * 46) pas = p;
  const demi = QO.ombR * pas,
    pt = (2 * demi) / QO.omb,
    fl = Math.hypot(f.x, f.z) || 1,
    tg = RN.v3.set(c.x + (f.x / fl) * demi * 0.6, Math.min(c.y, 30), c.z + (f.z / fl) * demi * 0.6),
    d = RN.sun,
    dr = RN.v4.set(0, 1, 0).cross(d).normalize(),
    up = RN.v5.copy(d).cross(dr),
    x = tg.dot(dr),
    y = tg.dot(up);
  tg.addScaledVector(dr, Math.round(x / pt) * pt - x).addScaledVector(up, Math.round(y / pt) * pt - y);
  lSunL.target.position.copy(tg);
  lSunL.position.copy(tg).addScaledVector(d, 600);
  if (S.mapSize.x !== QO.omb) {
    S.mapSize.set(QO.omb, QO.omb);
    if (S.map) {
      S.map.dispose();
      S.map = null;
    }
  }
  // (fluidité) la profondeur de la carte : seulement ce qui peut faire de l'ombre dans le carré. Soleil bas, la boîte d'avant (1 190 m de long) avalait
  // les bâtiments de toute l'île dans l'axe du soleil. On garde le carré (du sol − 35 m au sol + 70 m) et, en amont vers le soleil, ce dont l'ombre peut
  // y arriver (un bâtiment de 30 m ; 110 m au plus).
  const se = Math.max(0.05, d.y),
    ce = Math.sqrt(Math.max(0, 1 - se * se)),
    pres = Math.round(600 - ((demi + Math.min(110, (30 * ce) / se)) * ce + 70 * se)),
    loin = Math.round(600 + demi * ce + 35 * se + 5),
    prof = loin - pres;
  RN.ombProf = prof;
  RN.ombCe = Math.max(0.05, ce);
  RN.ombAm = Math.min(110, (16 * ce) / se);
  const O = RN.oAxes || (RN.oAxes = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);
  O[0].copy(dr);
  O[1].copy(up);
  O[2].copy(d);
  S.bias = -0.71 / prof; // 0,7 m, comme avant (c'était 0,0006 de 1 190 m)
  S.normalBias = Math.max(0.18, pt * 3.5);
  S.radius = 2.2;
  const sc = S.camera;
  if (sc.right !== demi || sc.far !== loin || sc.near !== pres) {
    sc.left = sc.bottom = -demi;
    sc.right = sc.top = demi;
    sc.near = pres;
    sc.far = loin;
    sc.updateProjectionMatrix();
  }
}
// (fluidité) la carte d'ombres ne redessine pas la forêt en détail : pour elle seule, les arbres des tuiles à plus de 68 m (tous au-delà de 40 m) passent à leur version « de loin »
// (les tuiles fondues des packs : une carte de feuilles sur 10, un seul appel par tuile), pour les tuiles devant la caméra comme avant (U.dedans) ;
// le sous-bois (fleurs, herbes, plantes) n'y est pas. three.js appelle updateMatrices juste avant de dessiner la carte,
// après avoir fait la liste de ce qu'il dessine à l'écran : ce qu'on cache ici n'est caché que pour l'ombre. rnOmbreApres remet tout.
function rnOmbreAvant() {
  const P = typeof PKS === 'object' && PKS && PKS.on && PKS.res && PKS.tuiles ? PKS : null,
    L = RN.troc || (RN.troc = []);
  RN.trocC = RN.trocC || [];
  if (!P || L.length || RN.trocC.length) return;
  const t = lSunL.target.position,
    C = lSunL.shadow.camera,
    O = RN.oAxes,
    voir = (o, v) => {
      if (o.visible === v) return;
      L.push(o);
      o.visible = v;
    };
  for (const k in P.res) {
    const r = P.res[k],
      arbre = /Tree/.test(k);
    if (arbre) {
      // les arbres « moyens » : seulement ceux des tuiles proches (les premiers de la réserve, pksRemplir) ; three.js relit le compte au moment de dessiner
      // à l'écran, alors chaque réserve le remet elle-même juste avant (onBeforeRender n'est pas appelé pour la carte d'ombres)
      if (r.moyen && r.nOmb !== undefined && P.lib && P.lib[k] && P.lib[k].lointain)
        for (const im of r.moyen) {
          if (!im.visible || r.nOmb >= im.count) continue;
          im.userData.rnC = im.count;
          im.count = r.nOmb;
          im.onBeforeRender = rnOmbreCompte;
          RN.trocC.push(im);
        }
    } else if (!/Rock|Bush/.test(k)) {
      for (const im of r.pres) voir(im, false);
      if (r.moyen) for (const im of r.moyen) voir(im, false);
    }
  }
  if (P.herbe && P.herbe.grp) voir(P.herbe.grp, false); // les touffes autour du joueur
  // une tuile de forêt (40 m, une boule de 34 m) n'entre dans la carte que si elle est dans le carré d'ombres, ou en amont (vers le soleil) assez près
  // pour que l'ombre d'un arbre de 16 m y arrive
  const m = 34;
  for (const U of P.tuiles) {
    if (!U.loin) continue;
    const x = U.x - t.x,
      z = U.z - t.z,
      a = x * O[0].x + z * O[0].z, // de côté
      h = (x * O[2].x + z * O[2].z) / RN.ombCe; // vers le soleil, au sol
    voir(
      U.loin,
      (!U.pres || U.ombLoin) &&
        U.dedans !== false &&
        Math.abs(a) < C.right + m &&
        h > -C.right - m &&
        h < C.right + RN.ombAm + m
    );
  }
}
function rnOmbreCompte() {
  this.count = this.userData.rnC;
}
function rnOmbreApres() {
  const L = RN.troc,
    C = RN.trocC;
  if (C && C.length) {
    for (const im of C) {
      im.count = im.userData.rnC;
      delete im.onBeforeRender;
    }
    C.length = 0;
  }
  if (!L || !L.length) return;
  for (const o of L) o.visible = !o.visible;
  L.length = 0;
}
// ---- allumer, éteindre
function rnAllumer() {
  rnFaire();
  RN.on = true;
  RN.sky0 = lsky.material;
  RN.fog0 = [lob.fog.near, lob.fog.far];
  RN.sun0 = lSunL.position.clone();
  RN.v1 = new THREE.Vector3();
  RN.v2 = new THREE.Vector3();
  RN.v3 = new THREE.Vector3();
  RN.v4 = new THREE.Vector3();
  RN.v5 = new THREE.Vector3();
  RN.v6 = new THREE.Vector3();
  RN.v7 = new THREE.Vector3();
  RN.v8 = new THREE.Vector3();
  lsky.material = RN.sky;
  RN.far0 = lcam.far;
  lcam.far = 1800; // les îlots suspendus sont loin
  lcam.updateProjectionMatrix();
  lob.add(lSunL.target);
  lSunL.shadow.updateMatrices = function (l) {
    Object.getPrototypeOf(this).updateMatrices.call(this, l);
    rnOmbreAvant();
  };
  RN.mt = 0;
}
function rnEteindre() {
  if (!RN.on) return;
  RN.on = false;
  lsky.material = RN.sky0;
  lob.fog.near = RN.fog0[0];
  lob.fog.far = RN.fog0[1];
  lSunL.castShadow = false;
  delete lSunL.shadow.updateMatrices;
  rnOmbreApres();
  lSunL.position.copy(RN.sun0);
  lob.remove(lSunL.target);
  lSunL.target.position.set(0, 0, 0);
  // (12/12, trouvé par la preuve image contre image) la cible n'est plus dans la scène : sa place n'était plus recalculée, le soleil du jeu d'avant gardait
  // la direction de la dernière ombre du nouveau rendu
  lSunL.target.updateMatrixWorld(true);
  rnDemarquer();
  rnHerbeOter();
  rnEauOter();
  rnFeeOter();
  rnModOter();
  rnBioOter();
  rnVieOter();
  lcam.far = RN.far0;
  lcam.updateProjectionMatrix();
  rnSolMettre(false);
  renderer.setRenderTarget(null);
  renderer.info.autoReset = true;
  // le ciel, la lumière et la brume d'avant (lobby/taverne.js), l'astre d'avant (lobby/paysage-chemins.js)
  const k = LB.env || 1;
  LB.env = 0;
  LB.envP = '';
  envSet(k);
  if (PAY && PAY.th) paySky();
}
// ---- à chaque image : les réglages de l'ambiance (ciel, lumière, brume, mer de nuages, astre)
function rnRegler(cam, dt) {
  const A = rnAmbiance(),
    U = RN.skyU,
    v = (u, a) => (u.value.isColor ? u.value.setRGB(a[0], a[1], a[2]) : u.value.set(a[0], a[1], a[2]));
  v(U.cTop, A.cTop);
  v(U.cMid, A.cMid);
  v(U.cHor, A.cHor);
  v(U.cSun, A.cSun);
  v(U.cldLit, A.cldLit);
  v(U.cldDark, A.cldDark);
  if (A.disc) v(U.cDisc, A.disc);
  U.cover.value = A.cover;
  U.kStar.value = A.kStar;
  U.kAur.value = A.kAur;
  // l'astre à anneau : celui du paysage (PSKY, à partir du palier 4), dessiné dans le ciel et éclairé par le soleil ; son maillage d'avant est caché
  const G = PAY && PAY.skyG,
    S = PAY && PSKY[PAY.th];
  RN.astre = !!(G && S && S[1] && palA(4));
  if (G) {
    G.visible = false;
    U.pDir.value.copy(G.position).sub(cam.position).normalize();
  }
  U.pOn.value = RN.astre ? A.pOn : 0;
  if (A.pAz !== undefined) {
    const ce = Math.cos(A.pEl);
    U.pDir.value.set(-Math.sin(A.pAz) * ce, Math.sin(A.pEl), -Math.cos(A.pAz) * ce);
  }
  U.pR.value = A.pR || 0.15;
  v(lcldU.cLo, A.seaLo);
  v(lcldU.cHi, A.seaHi);
  v(lcldU.cGl, A.seaGl);
  v(lcldU.fogCol, A.fogCol);
  lob.fog.near = 9000;
  lob.fog.far = 10000;
  lob.background.setRGB(A.cHor[0], A.cHor[1], A.cHor[2]);
  lHemi.color.setRGB(A.hemiSky[0], A.hemiSky[1], A.hemiSky[2]);
  lHemi.groundColor.setRGB(A.hemiGnd[0], A.hemiGnd[1], A.hemiGnd[2]);
  lHemi.intensity = A.hemiI;
  lSunL.color.setRGB(A.sunCol[0], A.sunCol[1], A.sunCol[2]);
  lSunL.intensity = A.sunI;
  lRimL.intensity = 0;
  RN.uT.value = (RN.uT.value + dt) % 3600;
  rnSolMettre(true);
  rnHerbeTick(cam, dt);
  rnEauTick(cam, dt);
  rnFeeTick(cam, dt);
  rnVieTick(cam, dt);
  rnModTick(cam, dt);
  rnBioTick(cam, dt);
  rnOmbres(cam);
  if ((RN.mt -= dt) <= 0) {
    RN.mt = 0.4;
    rnMarquer();
  }
}
// ---- la chaîne : scène → occlusion → brume → halos → courbe de couleurs → lissage des bords
function rnChaine(cam, dt) {
  const sz = renderer.getDrawingBufferSize(RN.sz || (RN.sz = new THREE.Vector2())),
    W = Math.max(2, sz.x),
    H = Math.max(2, sz.y),
    I = renderer.info;
  rnCibles(W, H);
  rnRegler(cam, dt);
  const A = RN.A,
    pi = cam.projectionMatrixInverse,
    occ = rnOpt('occ'),
    halo = rnOpt('halo');
  I.autoReset = false;
  I.reset();
  // le reflet de l'eau d'abord (il met la carte d'ombres à jour : elle n'est pas refaite pour la scène)
  // (fluidité, mesure sur l'iPhone : 26 images/s) la carte d'ombres n'est refaite qu'une image sur deux, le reflet l'autre image : chacun redessine
  // toute la scène, et à 30 fois par seconde leur léger retard ne se voit pas (les ombres suivent une grille fixe, le reflet est brouillé par les vagues)
  const omb = renderer.shadowMap.autoUpdate,
    pair = ((RN.im = (RN.im || 0) + 1) & 1) === 0;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = lSunL.castShadow && (pair || !lSunL.shadow.map);
  rnEauReflet(cam, !pair);
  rnOmbreApres(); // (si la carte d'ombres vient d'être faite pendant le reflet)
  renderer.setRenderTarget(RN.rtScene);
  renderer.clear();
  renderer.render(lob, cam);
  rnOmbreApres();
  renderer.shadowMap.autoUpdate = omb;
  // les rayons : seulement si la carte d'ombres existe (les ombres allumées)
  const ray = rnOpt('ray') && lSunL.castShadow && lSunL.shadow.map;
  let u;
  if (occ || ray) {
    u = RN.uAR;
    u.tDepth.value = RN.rtScene.depthTexture;
    u.projInv.value.copy(pi);
    u.proj.value.copy(cam.projectionMatrix);
    u.R.value = RN.q.occR;
    u.K.value = RN.q.occK;
    u.asp.value = W / H;
    if (ray) {
      u.tSh.value = lSunL.shadow.map.texture;
      u.camW.value.copy(cam.matrixWorld);
      u.camPos.value.setFromMatrixPosition(cam.matrixWorld);
      u.shM.value.copy(lSunL.shadow.matrix);
      u.maxD.value = A.rayD || RN.q.rayD;
      u.hF.value = RN.q.rayH;
      u.bz.value = 3 / (RN.ombProf || 1190); // 3 m, comme avant
    }
    rnPasse(RN.mAR[(occ ? 1 : 0) + (ray ? 2 : 0)], RN.rtA);
    u = RN.mFlou.uniforms;
    u.tA.value = RN.rtA.texture;
    u.px.value.set(1 / RN.rtA.width, 1 / RN.rtA.height);
    rnPasse(RN.mFlou, RN.rtA2);
  }
  u = RN.mComp.uniforms;
  // les rayons s'effacent quand on prend de la hauteur (pleins sous 15 m du sol, éteints au-dessus de 60 m de jour : l'image « 3 ile vue du ciel » est faite sans rayons,
  // gardés à 55 % au crépuscule féerique : l'image 8 les a à 0,3 (rayHaut de l'ambiance) ;
  // à 30 % ils délavaient encore la gauche de l'île), et les halos baissent avec eux (le ciel près du soleil ne blanchit plus le tiers de l'image)
  const haut = cam.position.y - Math.max(hAt(cam.position.x, cam.position.z), -1),
    kh0 = 1 - Math.max(0, Math.min(1, (haut - 15) / 45)),
    kh = kh0 + (1 - kh0) * (A.rayHaut || 0);
  u.rayK.value = ray ? (A.rayK === undefined ? RN.q.rayK : A.rayK) * kh : 0;
  u.tC.value = RN.rtScene.texture;
  u.tDepth.value = RN.rtScene.depthTexture;
  u.tA.value = RN.rtA2.texture;
  u.kA.value = occ ? 1 : 0;
  u.projInv.value.copy(pi);
  u.camW.value.copy(cam.matrixWorld);
  u.camPos.value.setFromMatrixPosition(cam.matrixWorld);
  u.fogCol.value.set(A.fogCol[0], A.fogCol[1], A.fogCol[2]);
  u.fogSun.value.set(A.fogSun[0], A.fogSun[1], A.fogSun[2]);
  // vue de haut, la brume s'allège (les images « île vue du ciel » : 0,0008) : sinon le soleil bas noie tout
  u.fogD.value = A.fogD + (Math.min(A.fogD, 0.0008) - A.fogD) * Math.max(0, Math.min(1, (cam.position.y - 30) / 55));
  u.fogH.value = A.fogH;
  rnPasse(RN.mComp, RN.rtComp);
  const F = RN.mFin.uniforms;
  if (halo) {
    RN.mSeuil.uniforms.tC.value = RN.rtComp.texture;
    RN.mSeuil.uniforms.seuil.value = RN.q.halo[2];
    RN.mSeuil.uniforms.plaf.value = RN.q.plaf;
    RN.mSeuil.uniforms.ciel.value = RN.q.haloCiel;
    // autour du soleil (s'il est devant soi), le ciel garde son seuil d'avant : sa grande lueur reste
    const sp = RN.v6.copy(cam.position).addScaledVector(RN.sun, 1000).project(cam),
      dv = RN.v7.copy(RN.sun).dot(cam.getWorldDirection(RN.v8)) > 0.05;
    RN.mSeuil.uniforms.sol.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5, dv ? 1 : 0);
    RN.mSeuil.uniforms.asp.value = W / H;
    RN.mSeuil.uniforms.tDepth.value = RN.rtScene.depthTexture;
    RN.mSeuil.uniforms.px.value.set(1 / W, 1 / H);
    rnPasse(RN.mSeuil, RN.rtB);
    let src = RN.rtB;
    for (let i = 0; i < 5; i++) {
      const m = RN.mGauss[i],
        h = RN.rtH[i],
        w = RN.rtV[i];
      m.uniforms.tC.value = src.texture;
      m.uniforms.dir.value.set(1 / h.width, 0);
      rnPasse(m, h);
      m.uniforms.tC.value = h.texture;
      m.uniforms.dir.value.set(0, 1 / h.height);
      rnPasse(m, w);
      src = w;
      F['b' + i].value = w.texture;
    }
  }
  F.tC.value = RN.rtComp.texture;
  F.hK.value = halo ? RN.q.halo[0] * (0.3 + 0.7 * kh) : 0;
  F.hR.value = RN.q.halo[1];
  F.expo.value = A.expo;
  F.contrast.value = RN.q.contraste;
  F.sat.value = A.sat;
  F.vig.value = RN.q.bords;
  F.tint.value.set(A.tint[0], A.tint[1], A.tint[2]);
  F.px.value.set(1 / W, 1 / H);
  rnPasse(RN.mFin, null);
  // (mesures) les triangles et les appels : l'image qui refait les ombres, puis l'autre (qui refait le reflet)
  const st = RN.stat || (RN.stat = [0, 0, 0, 0]);
  st[pair ? 0 : 2] = I.render.triangles;
  st[pair ? 1 : 3] = I.render.calls;
  I.autoReset = true;
  RN.n = (RN.n || 0) + 1;
  if (RN.n === 3 || RN.n === 40) rnVerifier();
}
// un shader que le téléphone refuse (il ne dessinerait rien : écran noir) : on le voit ici, et rnRendre revient au dessin d'avant
function rnVerifier() {
  const L = [RN.sky, RN.mAR[1], RN.mAR[2], RN.mAR[3], RN.mFlou, RN.mComp, RN.mSeuil, RN.mFin, terrM.material]
    .concat(
      RN.mGauss,
      [RNE.mat, RNF.merM],
      RNH.lots ? RNH.lots.map(o => o.material) : [],
      RNF.lueurs ? RNF.lueurs.map(o => o.material) : []
    )
    .concat([...RN.feuilles.keys()]);
  for (const m of L) {
    const p = m && renderer.properties.get(m).currentProgram;
    if (p && p.diagnostics && p.diagnostics.runnable === false)
      throw new Error('shader refusé : ' + (m.name || (m.fragmentShader || '').slice(0, 40)));
  }
}
// à la place de renderer.render(lob, lcam) (lobby/boucle.js) : le nouveau rendu s'il est voulu ici, sinon le dessin d'avant, tel quel
function rnRendre(dt) {
  rnMesTick();
  const v = rnVoulu();
  rnMomentTick(dt || 0.016);
  if (v !== RN.on) {
    if (v) rnAllumer();
    else rnEteindre();
  }
  if (RN.on) {
    try {
      rnEchelle(true);
      rnChaine(lcam, dt || 0.016);
      rnAdapter();
      rnLenteur(dt || 0.016);
      return;
    } catch (e) {
      // une panne (un téléphone qui ne sait pas faire une cible) : le jeu d'avant, sans rien casser
      console.error(e);
      renderer.info.autoReset = true;
      RN.err = String((e && e.message) || e);
      RN.panne = true;
      rnEteindre();
    }
  }
  rnEchelle(false);
  renderer.render(lob, lcam);
}
