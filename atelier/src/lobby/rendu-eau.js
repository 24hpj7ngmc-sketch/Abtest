// [lobby/rendu-eau.js] (nouveau rendu de l'île d'essai, étape 4) L'eau : vaguelettes, reflet du ciel selon l'angle du regard, éclats du soleil, écume au bord, eau blanche qui tombe.
// Pour la nappe de l'eau qui coule (EAUM.m, lobby/eau.js) : lac, rivières, vasques, rizières en miroir ; l'ancienne nappe lWater n'est pas sur l'île d'essai.
// Le vrai reflet du décor (ray tracing imité), sur l'eau plate : la scène est dessinée une deuxième fois par une caméra retournée sous le niveau de l'eau, coupée au ras de l'eau,
// en quart de taille, pas plus loin que 300 m, sans l'herbe haute ni les touffes ; l'eau y lit son reflet, déformé par ses vaguelettes. Seulement quand de l'eau plate est devant
// soi : rnEauNiveau cherche deux fois par seconde le niveau d'eau plate le plus étendu devant le joueur (n'importe quelle île : rien ne dépend de la place du lac).
// Bouton DEV « Reflet ». Branché dans rnChaine, rnCibles, rnRegler, rnEteindre (lobby/rendu.js).
const RNE = { niv: -0.75, plat: false, t: 0, st: 0, mat: null, W: null };
const RN_EAU_V = `attribute float rnP; varying vec3 vW; varying float vP; varying vec3 vN;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vP = rnP; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
const RN_EAU_F = `varying vec3 vW; varying float vP; varying vec3 vN; uniform float t, reflK, eauY; uniform vec3 sunDir, cTop, cMid, cHor, sunCol, deep, shal; uniform sampler2D tRefl; uniform mat4 reflM;
float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1.,0.)), f.x), mix(hh(i+vec2(0.,1.)), hh(i+vec2(1.,1.)), f.x), f.y); }
float wav(vec2 p){ return nn(p * 0.55 + vec2(t * 0.25, 0.0)) * 0.55 + nn(p * 1.6 - vec2(0.0, t * 0.4)) * 0.3 + nn(p * 4.3 + 2.0) * 0.15; }
void main(){ vec2 p = vW.xz; float e = 0.3, h0 = wav(p);
  vec3 gn = normalize(vN); float vNy = gn.y;
  vec3 n = normalize(vec3(gn.x - (wav(p + vec2(e, 0.0)) - h0) / e * 0.5, gn.y, gn.z - (wav(p + vec2(0.0, e)) - h0) / e * 0.5));
  vec3 v = normalize(cameraPosition - vW); float fr = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 r = reflect(-v, n); r.y = abs(r.y);
  vec3 sky = mix(cHor, mix(cMid, cTop, smoothstep(0.05, 0.75, r.y)), smoothstep(-0.12, 0.32, r.y));
  vec4 rc = reflM * vec4(vW, 1.0); vec2 ruv = clamp(rc.xy / rc.w + n.xz * 0.035, 0.002, 0.998);
  float plat = reflK * (1.0 - smoothstep(0.1, 0.35, abs(vW.y - eauY)));
  sky = mix(sky, texture2D(tRefl, ruv).rgb, plat);
  float s = max(dot(r, sunDir), 0.0);
  vec3 col = mix(mix(shal, deep, h0), sky * 1.05, fr) + sunCol * (pow(s, 260.0) * 3.0 + pow(s, 22.0) * 0.15) * smoothstep(0.04, 0.3, vP);
  // l'écume au bord (là où l'eau est mince) et l'eau blanche qui tombe (là où la nappe est en pente)
  float bord = (1.0 - smoothstep(0.05, 0.2, vP + (nn(p * 1.7 + vec2(t * 0.35, -t * 0.2)) - 0.5) * 0.12)) * (1.0 - smoothstep(0.03, 0.12, 1.0 - vNy));
  float chute = smoothstep(0.05, 0.25, 1.0 - vNy) * smoothstep(0.12, 0.4, vP);
  float fil = nn(vec2(p.x * 2.3 + p.y * 1.1, vW.y * 1.6 + t * 4.0));
  float blanc = clamp(bord * (0.3 + 0.45 * nn(p * 5.0 + t)) + chute * (0.35 + 0.65 * fil), 0.0, 1.0);
  col = mix(col, vec3(0.96, 0.99, 1.0) + sunCol * 0.12, blanc * 0.85);
  gl_FragColor = vec4(col, mix(mix(0.78, 0.98, fr), 0.95, blanc) * smoothstep(0.0, 0.05, vP)); }`;
function rnEauFaire() {
  if (RNE.mat) return;
  const v3 = () => ({ value: new THREE.Vector3() });
  RNE.U = {
    t: { value: 0 },
    sunDir: { value: RN.sun },
    cTop: lskyU.cTop,
    cMid: lskyU.cMid,
    cHor: lskyU.cHor,
    sunCol: v3(),
    deep: v3(),
    shal: v3(),
    tRefl: { value: null },
    reflM: { value: new THREE.Matrix4() },
    reflK: { value: 0 },
    eauY: { value: -0.75 }
  };
  RNE.mat = new THREE.ShaderMaterial({
    uniforms: RNE.U,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: RN_EAU_V,
    fragmentShader: RN_EAU_F
  });
  RNE.cam = new THREE.PerspectiveCamera();
  RNE.N = new THREE.Vector3(0, 1, 0);
  RNE.O = new THREE.Vector3();
  RNE.a = new THREE.Vector3();
  RNE.b = new THREE.Vector3();
  RNE.c = new THREE.Vector3();
  RNE.rot = new THREE.Matrix4();
  RNE.pl = new THREE.Plane();
  RNE.cl = new THREE.Vector4();
  RNE.q = new THREE.Vector4();
}
// le niveau d'eau plate le plus étendu devant le joueur (à 160 m au plus) ; RNE.plat : y en a-t-il ?
function rnEauNiveau(cam) {
  const W = EAU.W,
    ci = Math.round((cam.position.x + VH) / VC),
    cj = Math.round((cam.position.z + VH) / VC),
    fx = -Math.sin(LB.yaw),
    fz = -Math.cos(LB.yaw),
    b = EAU.bb,
    i0 = Math.max(b[0], ci - 40, 0),
    i1 = Math.min(b[1], ci + 40, VN - 1),
    j0 = Math.max(b[2], cj - 40, 0),
    j1 = Math.min(b[3], cj + 40, VN - 1),
    cdem = Math.cos(Math.min(3.1, Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, cam.aspect || 1)) + 0.2)),
    H = new Map();
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const q = i + j * VW,
        w = W[q];
      if (!(w > 0.05) || !(W[q + 1] > 0.05) || !(W[q + VW] > 0.05)) continue;
      // hors de l'écran (derrière soi, ou sur le côté : le lac à 150 m qu'on ne regarde pas ne fait pas redessiner toute la scène)
      const dd = Math.hypot(i - ci, j - cj);
      if (dd > 3 && ((i - ci) * fx + (j - cj) * fz) / dd < cdem) continue;
      const y = HTT[q] + Math.max(0.12, w);
      if (
        Math.abs(HTT[q + 1] + Math.max(0.12, W[q + 1]) - y) > 0.04 ||
        Math.abs(HTT[q + VW] + Math.max(0.12, W[q + VW]) - y) > 0.04
      )
        continue;
      const k = Math.round(y * 8),
        o = H.get(k);
      // o[2] : la place que cette eau prend à l'écran, à peu près (la surface d'une case divisée par le carré de sa distance)
      const p = (VC * VC) / Math.max(16, dd * dd * VC * VC + (cam.position.y - y) * (cam.position.y - y));
      if (o) {
        o[0]++;
        o[1] += y;
        o[2] += p;
      } else H.set(k, [1, y, p]);
    }
  let m = null;
  for (const o of H.values()) if (!m || o[2] > m[2]) m = o;
  RNE.vuP = m ? [m[0], +m[2].toFixed(3)] : null;
  // une vraie étendue à l'écran : le lac qu'on longe vaut ≈ 4,6 ; un ruisseau au fond du bois 0,02 (il ne vaut pas de redessiner toute la scène).
  // Deux seuils (allumé à 0,2, éteint sous 0,12) : pas de clignotement à la limite
  RNE.plat = !!m && m[2] >= (RNE.plat ? 0.12 : 0.2);
  if (RNE.plat) RNE.niv = m[1] / m[0];
}
// à chaque image (rnRegler) : la matière de l'eau, ses réglages, la profondeur de l'eau par sommet (l'écume)
function rnEauTick(cam, dt) {
  rnEauFaire();
  const A = RN.A,
    U = RNE.U,
    g = EAUM.m.geometry;
  if (EAUM.m.material !== RNE.mat) EAUM.m.material = RNE.mat;
  if (RNE.W !== EAU.W || !g.getAttribute('rnP')) {
    RNE.W = EAU.W;
    g.setAttribute('rnP', new THREE.BufferAttribute(EAU.W, 1));
  }
  if (RNE.st - dt <= 0) {
    // deux fois par seconde, tout ; entre-temps, eauDessin (lobby/eau.js) renvoie ce qui coule
    const a = g.getAttribute('rnP');
    a.needsUpdate = true;
    if (a.updateRange) a.updateRange.count = -1;
  }
  U.t.value = (U.t.value + dt) % 3600;
  U.sunCol.value.set(A.sunCol[0], A.sunCol[1], A.sunCol[2]);
  U.deep.value.set(A.deep[0], A.deep[1], A.deep[2]);
  U.shal.value.set(A.shal[0], A.shal[1], A.shal[2]);
  if ((RNE.st -= dt) <= 0) {
    RNE.st = 0.5;
    rnEauNiveau(cam);
  }
}
function rnEauOter() {
  if (RNE.mat && EAUM.m.material === RNE.mat) EAUM.m.material = EAUM.mat;
}
// le reflet : la même scène, vue par une caméra retournée sous le niveau de l'eau, coupée au ras de l'eau (rend vrai s'il a été dessiné : la carte d'ombres est alors à jour)
function rnEauReflet(c, tour) {
  const U = RNE.U,
    on = rnOpt('reflet') && RNE.plat && EAUM.m.visible && EAUM.n > 0;
  U.reflK.value = on ? 1 : 0;
  U.eauY.value = RNE.niv;
  if (!on) {
    RNE.vu = false;
    return false;
  }
  // refait une image sur deux (tour) ; la première fois, tout de suite
  if (!tour && RNE.vu) return false;
  RNE.vu = true;
  const N = RNE.N,
    O = RNE.O.set(0, RNE.niv, 0),
    cp = RNE.a.setFromMatrixPosition(c.matrixWorld),
    rot = RNE.rot.extractRotation(c.matrixWorld),
    vc = RNE.cam,
    look = RNE.b.set(0, 0, -1).applyMatrix4(rot).add(cp),
    tg = RNE.c.subVectors(O, look).reflect(N).negate().add(O);
  vc.position.subVectors(O, cp).reflect(N).negate().add(O);
  vc.up.set(0, 1, 0).applyMatrix4(rot).reflect(N);
  vc.lookAt(tg);
  vc.far = c.far;
  vc.updateMatrixWorld();
  vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
  vc.projectionMatrix.copy(c.projectionMatrix);
  U.reflM.value
    .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(vc.projectionMatrix)
    .multiply(vc.matrixWorldInverse);
  // le plan de coupe au ras de l'eau (rien de ce qui est sous l'eau ne se reflète)
  const pl = RNE.pl.setFromNormalAndCoplanarPoint(N, O).applyMatrix4(vc.matrixWorldInverse),
    cl = RNE.cl.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant),
    pm = vc.projectionMatrix,
    q = RNE.q;
  q.x = (Math.sign(cl.x) + pm.elements[8]) / pm.elements[0];
  q.y = (Math.sign(cl.y) + pm.elements[9]) / pm.elements[5];
  q.z = -1;
  q.w = (1 + pm.elements[10]) / pm.elements[14];
  cl.multiplyScalar(2 / cl.dot(q));
  pm.elements[2] = cl.x;
  pm.elements[6] = cl.y;
  pm.elements[10] = cl.z + 1 - 0.003;
  pm.elements[14] = cl.w;
  vc.projectionMatrixInverse.copy(pm).invert();
  // sans l'eau elle-même, ni l'herbe haute, ni les touffes des packs
  const cache = [EAUM.m, RNH.grp, PKS.herbe && PKS.herbe.grp].filter(o => o && o.visible);
  for (const o of cache) o.visible = false;
  U.tRefl.value = null;
  renderer.setRenderTarget(RN.rtRefl);
  renderer.clear();
  renderer.render(lob, vc);
  for (const o of cache) o.visible = true;
  U.tRefl.value = RN.rtRefl.texture;
  return true;
}
