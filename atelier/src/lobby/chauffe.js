// [lobby/chauffe.js] (fluidité, 22/12) Préparer à l'avance ce que la marche va montrer. Le moteur ne compile un shader et n'envoie une image à la carte graphique qu'au
// premier dessin : en marchant, chaque objet neuf arrêtait l'image. Ici, dès l'arrivée sur l'île :
// - un shader de chaque sorte est compilé par un vrai dessin, avec une doublure posée très loin, hors de l'écran et hors des ombres (rien ne se voit) ;
// - les images partent une par une, une toutes les 5 images au plus.
// Rien ne change à l'écran ni dans les modèles : ce qui serait préparé en route l'est plus tôt.
const CHF = {
  t: 0.6, // le prochain coup d'œil (s) : après rnMarquer (lobby/rendu.js), qui décide des ombres
  sortes: new Set(), // les sortes de shaders déjà vues
  mat: new WeakMap(), // matière → [version, sa sorte]
  im: [], // les images à envoyer
  imVues: new WeakSet(),
  dbl: null, // les doublures en place
  reste: 0, // images avant de les ôter
  k: 0,
  on: false,
  nb: [0, 0] // (tests) doublures dessinées, images envoyées
};
const CHF_MAPS = [
    'map',
    'normalMap',
    'roughnessMap',
    'metalnessMap',
    'aoMap',
    'emissiveMap',
    'alphaMap',
    'bumpMap',
    'specularMap',
    'gradientMap'
  ],
  CHF_LOIN = [3e5, -3e5, 3e5];
// ce qui décide du shader d'une matière (moins : une compilation oubliée ; plus : une doublure de trop, sans gravité)
function chfSorte(m) {
  const a = CHF.mat.get(m);
  if (a && a[0] === m.version) return a[1];
  let s = [
    m.type,
    m.blending,
    m.transparent,
    m.side,
    m.alphaTest,
    m.vertexColors,
    m.flatShading,
    m.fog,
    m.depthWrite,
    m.depthTest,
    m.premultipliedAlpha,
    m.toneMapped
  ].join();
  for (const k of CHF_MAPS) s += m[k] ? k + (m[k].encoding || 0) : '';
  if (m.defines) s += JSON.stringify(m.defines);
  if (m.isShaderMaterial) s += m.vertexShader + m.fragmentShader;
  s += m.customProgramCacheKey ? m.customProgramCacheKey() : m.onBeforeCompile;
  CHF.mat.set(m, [m.version, s]);
  return s;
}
function chfDoublure(o, m) {
  let d;
  if (o.isSprite) d = new THREE.Sprite(m);
  else if (o.isInstancedMesh) {
    d = new THREE.InstancedMesh(o.geometry, m, 1);
    d.setMatrixAt(0, new THREE.Matrix4());
    if (o.instanceColor) d.instanceColor = new THREE.BufferAttribute(new Float32Array([1, 1, 1]), 3);
  } else d = new THREE.Mesh(o.geometry, m);
  d.castShadow = o.castShadow;
  d.receiveShadow = o.receiveShadow;
  if (o.customDepthMaterial) d.customDepthMaterial = o.customDepthMaterial;
  d.frustumCulled = false; // (sinon elle ne serait pas dessinée du tout)
  d.position.set(CHF_LOIN[0], CHF_LOIN[1], CHF_LOIN[2]);
  d.userData.rnSans = true;
  if (typeof RN === 'object' && RN.vus) RN.vus.set(d, [d.castShadow, d.receiveShadow, d.customDepthMaterial]); // rnMarquer n'y touche pas
  return d;
}
function chfOter() {
  if (!CHF.dbl) return;
  lob.remove(CHF.dbl);
  for (const d of CHF.dbl.children) if (d.isInstancedMesh && d.dispose) d.dispose();
  CHF.dbl = null;
}
// un tour de l'île : les sortes neuves (toutes d'un coup : à l'arrivée, ce sont quelques shaders) et les images pas encore envoyées
function chfVoir() {
  const N = new Map(),
    P = renderer.properties;
  lob.traverse(o => {
    if (!o.material || o.isSkinnedMesh || !(o.isMesh || o.isSprite)) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.visible === false) continue;
      const s =
        (o.isSprite ? 's' : o.isInstancedMesh ? (o.instanceColor ? 'c' : 'i') : 'm') +
        (o.castShadow ? 1 : 0) +
        (o.receiveShadow ? 1 : 0) +
        (o.customDepthMaterial ? chfSorte(o.customDepthMaterial) : '') +
        (RN.on ? 'r' : '') +
        chfSorte(m);
      if (!CHF.sortes.has(s)) {
        // la plus petite géométrie de la sorte
        const g = o.geometry && o.geometry.attributes && o.geometry.attributes.position,
          n = g ? g.count : 0,
          a = N.get(s);
        if (!a || n < a[2]) N.set(s, [o, m, n]);
      }
      for (const k of CHF_MAPS) {
        const t = m[k];
        if (!t || CHF.imVues.has(t) || !t.image || t.image.complete === false || !t.version || t.isRenderTargetTexture)
          continue;
        CHF.imVues.add(t);
        if (!P.get(t).__webglInit) CHF.im.push(t);
      }
    }
  });
  if (!N.size) return;
  CHF.dbl = new THREE.Group();
  for (const [s, [o, m]] of N) {
    CHF.sortes.add(s);
    CHF.dbl.add(chfDoublure(o, m));
  }
  CHF.nb[0] += N.size;
  CHF.reste = 4; // (les ombres et le reflet : une image sur deux chacun)
  lob.add(CHF.dbl);
}
function chauffeTick(dt) {
  // (le moteur simulé des tests n'a ni programmes ni images)
  if (!renderer.initTexture || !renderer.properties || CHF.panne) return;
  try {
    if (CHF.dbl) {
      if (--CHF.reste <= 0) chfOter();
      return;
    }
    if (CHF.on !== !!RN.on) {
      CHF.on = !!RN.on; // le rendu a changé : d'autres shaders
      CHF.t = Math.min(CHF.t, 0.6);
    }
    if ((CHF.t -= dt) <= 0) {
      CHF.t = 5;
      chfVoir();
      return;
    }
    if (CHF.im.length && ++CHF.k % 5 === 0) {
      renderer.initTexture(CHF.im.shift());
      CHF.nb[1]++;
    }
  } catch (e) {
    CHF.panne = String((e && e.message) || e); // sans elle, le jeu marche comme avant
    console.warn('chauffe : ' + CHF.panne);
    chfOter();
  }
}
