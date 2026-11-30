// Le rendu « cel shading » (façon dessin animé) d'un modèle, demandé par le dessinateur pour le requin (30/11).
// Un modèle le demande dans son fichier : MODELS['clé'].cel = true, ou { seuil, lumiere, ombre, creux, contour, couleurContour }.
// - Deux aplats bien tranchés, sans dégradé : la couleur au soleil, ou la couleur à l'ombre (plus sombre, un peu bleutée).
// - Les ombres portées du modèle sur lui-même (une nageoire sur le corps, la tête sur le ventre) et l'ombre au fond des creux :
//   calculées une fois par rayons vers le soleil (arbre de boîtes), gardées pour les exemplaires identiques.
// - Un contour noir de dessin autour de la silhouette (coque retournée, largeur fixe en pixels, un peu reculée pour ne pas
//   percer la surface là où deux formes se rejoignent).
// Le verre des yeux (canal 'g', sans lumière) ne change pas. Le modèle d'origine reste là, invisible : il fait l'ombre au sol.
// Seulement dans l'Atelier (three-lite) : dans le jeu (three.js r128), ce serait MeshToonMaterial et un contour.
const CEL_DEF = { seuil: 0.12, lumiere: 1.15, ombre: [0.5, 0.55, 0.75], creux: 0.3, contour: 2, couleurContour: 0x17131f };
const CEL_CACHE = new Map();
const CEL_V = `layout(location=3) in vec3 color;
varying vec3 vN;varying vec3 vCol;varying vec2 vV;
void main(){vN=mat3(modelMatrix)*normal;vCol=color;vV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const CEL_F = `uniform vec3 uL,uOmb;uniform float uLum,uSeuil,uCreux;
varying vec3 vN;varying vec3 vCol;varying vec2 vV;
void main(){vec3 N=normalize(vN);float ndl=dot(N,uL),w=max(fwidth(ndl),1e-4);
float a=smoothstep(uSeuil-w,uSeuil+w,ndl);
float wv=max(fwidth(vV.x),1e-4);a*=smoothstep(0.5-wv,0.5+wv,vV.x);
float wc=max(fwidth(vV.y),1e-4);a*=smoothstep(uCreux-wc,uCreux+wc,vV.y);
gl_FragColor=vec4(min(vCol*mix(uOmb,vec3(uLum),a),vec3(1.0)),1.0);}`;
const CEL_CV = `uniform float uCont,uH;
void main(){vec4 w=modelMatrix*vec4(position,1.0);vec3 n=normalize(mat3(modelMatrix)*normal);
float px=2.0*length(cameraPosition-w.xyz)/(projectionMatrix[1][1]*uH);
w.xyz+=n*uCont*px;vec4 v=viewMatrix*w;v.z-=3.0*uCont*px;gl_Position=projectionMatrix*v;}`;
const CEL_CF = `uniform vec3 uCC;void main(){gl_FragColor=vec4(uCC,1.0);}`;
// l'original reste pour l'ombre au sol, sans rien dessiner
const CEL_CACHE_MAT = new Map();
let CEL_INVISIBLE = null;
function celMateriaux(o) {
  const cle = JSON.stringify(o);
  if (CEL_CACHE_MAT.has(cle)) return CEL_CACHE_MAT.get(cle);
  const t = new THREE.ShaderMaterial({
    vertexShader: CEL_V,
    fragmentShader: CEL_F,
    uniforms: { uL: { value: SUN }, uOmb: { value: o.ombre }, uLum: { value: o.lumiere }, uSeuil: { value: o.seuil }, uCreux: { value: o.creux } }
  });
  const c = new THREE.ShaderMaterial({
    vertexShader: CEL_CV,
    fragmentShader: CEL_CF,
    side: THREE.BackSide,
    uniforms: {
      uCont: { value: o.contour * Math.min(window.devicePixelRatio || 1, 2) },
      uH: {
        get value() {
          return cv.height || 1;
        }
      },
      uCC: { value: new THREE.Color(o.couleurContour) }
    }
  });
  const r = { t, c };
  CEL_CACHE_MAT.set(cle, r);
  return r;
}
// MODELS[k].cel sur l'objet affichable o (déjà à sa taille) : ajoute à côté de chaque maillage éclairé son double cel et son contour
function celiser(o, reglage) {
  const opt = Object.assign({}, CEL_DEF, reglage === true ? {} : reglage);
  if (!CEL_INVISIBLE) CEL_INVISIBLE = new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false });
  o.updateMatrixWorld(true);
  const tous = [];
  o.traverse(n => {
    if (n.isMesh && n.userData.ch && n.userData.ch !== 'x') tous.push(n);
  });
  const cle = tous.map(m => m.userData.ch + ':' + celSomme(m.geometry.attributes.position.array) + ':' + celSomme(m.matrixWorld.elements)).join('|');
  let pre = CEL_CACHE.get(cle);
  if (!pre) {
    pre = celCalculer(tous);
    if (CEL_CACHE.size > 12) CEL_CACHE.clear();
    CEL_CACHE.set(cle, pre);
  }
  const mats = celMateriaux(opt);
  tous.forEach((m, i) => {
    const p = pre[i];
    if (!p) return;
    const g = m.geometry,
      gt = new THREE.BufferGeometry(),
      gc = new THREE.BufferGeometry();
    gt.setAttribute('position', g.attributes.position);
    gt.setAttribute('color', g.attributes.color);
    gt.setAttribute('normal', new THREE.BufferAttribute(p.n, 3));
    gt.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2));
    gc.setAttribute('position', g.attributes.position);
    gc.setAttribute('normal', new THREE.BufferAttribute(p.no, 3));
    const t = new THREE.Mesh(gt, mats.t),
      c = new THREE.Mesh(gc, mats.c);
    for (const x of [t, c]) {
      x.position.copy(m.position);
      x.rotation.copy(m.rotation);
      x.scale.copy(m.scale);
      x.userData.cel = true;
      m.parent.add(x);
    }
    m.material = CEL_INVISIBLE;
  });
  o.userData.cel = true;
}
function celSomme(a) {
  let s = a.length;
  const pas = Math.max(1, Math.floor(a.length / 1500));
  for (let i = 0; i < a.length; i += pas) s = (s * 31 + Math.round(a[i] * 1e4)) % 2147483647;
  return s;
}
// pour chaque maillage éclairé ('m', 's') : normales lissées (arêtes vives gardées au-delà de 60°), normales du contour
// (moyenne complète, pour que la coque ne s'ouvre pas), et par sommet : soleil vu ou caché (x), creux ouvert ou fermé (y)
function celCalculer(tous) {
  const tris = [];
  const parMaille = tous.map(m => {
    const P = m.geometry.attributes.position.array,
      e = m.matrixWorld.elements,
      W = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i],
        y = P[i + 1],
        z = P[i + 2];
      W[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
      W[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      W[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    }
    tris.push(W);
    return W;
  });
  const T = new Float32Array(tris.reduce((s, a) => s + a.length, 0));
  let o = 0;
  for (const a of tris) {
    T.set(a, o);
    o += a.length;
  }
  const A = celArbre(T),
    L = [SUN.x, SUN.y, SUN.z];
  let mn = [1e9, 1e9, 1e9],
    mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < T.length; i += 3)
    for (let a = 0; a < 3; a++) {
      mn[a] = Math.min(mn[a], T[i + a]);
      mx[a] = Math.max(mx[a], T[i + a]);
    }
  const taille = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1,
    eps = taille * 0.0025,
    portee = taille * 0.05;
  const DIRS = celDirections(10),
    CONE = celCone(L, 0.035);
  return tous.map((m, k) => {
    const ch = m.userData.ch;
    if (ch !== 'm' && ch !== 's') return null;
    const P = m.geometry.attributes.position.array,
      W = parMaille[k],
      e = m.matrixWorld.elements,
      nc = P.length / 3,
      nt = nc / 3;
    // sommets soudés (même position)
    const id = new Int32Array(nc),
      vu = new Map();
    let nu = 0;
    for (let i = 0; i < nc; i++) {
      const c = Math.round(P[i * 3] * 1e5) + ',' + Math.round(P[i * 3 + 1] * 1e5) + ',' + Math.round(P[i * 3 + 2] * 1e5);
      let j = vu.get(c);
      if (j === undefined) {
        j = nu++;
        vu.set(c, j);
      }
      id[i] = j;
    }
    // normale et aire de chaque face, faces autour de chaque sommet soudé
    const FN = new Float32Array(nt * 3),
      deg = new Int32Array(nu + 1);
    for (let t = 0; t < nt; t++) {
      const a = t * 9,
        ux = P[a + 3] - P[a],
        uy = P[a + 4] - P[a + 1],
        uz = P[a + 5] - P[a + 2],
        vx = P[a + 6] - P[a],
        vy = P[a + 7] - P[a + 1],
        vz = P[a + 8] - P[a + 2];
      FN[t * 3] = uy * vz - uz * vy;
      FN[t * 3 + 1] = uz * vx - ux * vz;
      FN[t * 3 + 2] = ux * vy - uy * vx;
      for (let q = 0; q < 3; q++) deg[id[t * 3 + q] + 1]++;
    }
    for (let i = 0; i < nu; i++) deg[i + 1] += deg[i];
    const autour = new Int32Array(deg[nu]),
      rempli = deg.slice(0, nu);
    for (let t = 0; t < nt; t++) for (let q = 0; q < 3; q++) autour[rempli[id[t * 3 + q]]++] = t;
    const n = new Float32Array(nc * 3),
      no = new Float32Array(nc * 3),
      NU = new Float32Array(nu * 3),
      cos = Math.cos((60 * Math.PI) / 180);
    for (let u = 0; u < nu; u++) {
      let x = 0,
        y = 0,
        z = 0;
      for (let j = deg[u]; j < deg[u + 1]; j++) {
        const f = autour[j];
        x += FN[f * 3];
        y += FN[f * 3 + 1];
        z += FN[f * 3 + 2];
      }
      const l = Math.hypot(x, y, z) || 1;
      NU[u * 3] = x / l;
      NU[u * 3 + 1] = y / l;
      NU[u * 3 + 2] = z / l;
    }
    for (let t = 0; t < nt; t++) {
      const fl = Math.hypot(FN[t * 3], FN[t * 3 + 1], FN[t * 3 + 2]) || 1,
        fx = FN[t * 3] / fl,
        fy = FN[t * 3 + 1] / fl,
        fz = FN[t * 3 + 2] / fl;
      for (let q = 0; q < 3; q++) {
        const i = t * 3 + q,
          u = id[i];
        let x = 0,
          y = 0,
          z = 0;
        for (let j = deg[u]; j < deg[u + 1]; j++) {
          const f = autour[j],
            gl = Math.hypot(FN[f * 3], FN[f * 3 + 1], FN[f * 3 + 2]) || 1;
          if ((FN[f * 3] * fx + FN[f * 3 + 1] * fy + FN[f * 3 + 2] * fz) / gl < cos) continue;
          x += FN[f * 3];
          y += FN[f * 3 + 1];
          z += FN[f * 3 + 2];
        }
        const l = Math.hypot(x, y, z);
        n[i * 3] = l ? x / l : fx;
        n[i * 3 + 1] = l ? y / l : fy;
        n[i * 3 + 2] = l ? z / l : fz;
        no[i * 3] = NU[u * 3];
        no[i * 3 + 1] = NU[u * 3 + 1];
        no[i * 3 + 2] = NU[u * 3 + 2];
      }
    }
    // soleil et creux, une fois par sommet soudé, dans le repère du modèle
    const vis = new Float32Array(nu).fill(-1),
      ouv = new Float32Array(nu),
      uv = new Float32Array(nc * 2);
    for (let i = 0; i < nc; i++) {
      const u = id[i];
      if (vis[u] < 0) {
        let x = NU[u * 3],
          y = NU[u * 3 + 1],
          z = NU[u * 3 + 2];
        const wx = e[0] * x + e[4] * y + e[8] * z,
          wy = e[1] * x + e[5] * y + e[9] * z,
          wz = e[2] * x + e[6] * y + e[10] * z,
          wl = Math.hypot(wx, wy, wz) || 1;
        x = wx / wl;
        y = wy / wl;
        z = wz / wl;
        const ox = W[i * 3] + x * eps,
          oy = W[i * 3 + 1] + y * eps,
          oz = W[i * 3 + 2] + z * eps;
        // soleil : quelques rayons dans un cône étroit (bord d'ombre adouci) ; une face qui tourne le dos au soleil est déjà à
        // l'ombre par sa normale : son « soleil vu » est laissé en blanc (NaN), puis pris chez ses voisins
        if (x * L[0] + y * L[1] + z * L[2] < 0.02) vis[u] = NaN;
        else {
          let v = 0;
          for (const d of CONE) if (!celTouche(A, ox + d[0] * eps, oy + d[1] * eps, oz + d[2] * eps, d[0], d[1], d[2], taille * 3)) v++;
          vis[u] = v / CONE.length;
        }
        // creux : des rayons courts tout autour de la normale ; la part qui ne touche rien
        const b = Math.abs(x) < 0.9 ? [1, 0, 0] : [0, 1, 0],
          t1 = [y * b[2] - z * b[1], z * b[0] - x * b[2], x * b[1] - y * b[0]],
          l1 = Math.hypot(t1[0], t1[1], t1[2]);
        t1[0] /= l1;
        t1[1] /= l1;
        t1[2] /= l1;
        const t2 = [y * t1[2] - z * t1[1], z * t1[0] - x * t1[2], x * t1[1] - y * t1[0]];
        let libre = 0;
        for (const d of DIRS) {
          const dx = t1[0] * d[0] + t2[0] * d[1] + x * d[2],
            dy = t1[1] * d[0] + t2[1] * d[1] + y * d[2],
            dz = t1[2] * d[0] + t2[2] * d[1] + z * d[2];
          if (!celTouche(A, ox, oy, oz, dx, dy, dz, portee)) libre++;
        }
        ouv[u] = libre / DIRS.length;
      }
    }
    // les blancs pris chez les voisins, puis les deux champs adoucis (bords d'ombre sans marches d'escalier)
    const voisins = (F, u) => {
      let s = 0,
        k = 0;
      for (let j = deg[u]; j < deg[u + 1]; j++) {
        const f = autour[j];
        for (let q = 0; q < 3; q++) {
          const w = id[f * 3 + q];
          if (w !== u && F[w] === F[w]) {
            s += F[w];
            k++;
          }
        }
      }
      return k ? s / k : NaN;
    };
    for (let passe = 0; passe < 40; passe++) {
      let reste = 0;
      const V = vis.slice();
      for (let u = 0; u < nu; u++)
        if (vis[u] !== vis[u]) {
          V[u] = voisins(vis, u);
          if (V[u] !== V[u]) reste++;
        }
      vis.set(V);
      if (!reste) break;
    }
    for (let u = 0; u < nu; u++) if (vis[u] !== vis[u]) vis[u] = 1;
    for (const F of [vis, ouv])
      for (let passe = 0; passe < 2; passe++) {
        const G = F.slice();
        for (let u = 0; u < nu; u++) {
          const m = voisins(F, u);
          if (m === m) G[u] = 0.5 * F[u] + 0.5 * m;
        }
        F.set(G);
      }
    for (let i = 0; i < nc; i++) {
      uv[i * 2] = vis[id[i]];
      uv[i * 2 + 1] = ouv[id[i]];
    }
    return { n, no, uv };
  });
}
// la direction du soleil et quatre autour, à l'angle a (radians)
function celCone(L, a) {
  const b = Math.abs(L[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0],
    t1 = [L[1] * b[2] - L[2] * b[1], L[2] * b[0] - L[0] * b[2], L[0] * b[1] - L[1] * b[0]],
    l = Math.hypot(t1[0], t1[1], t1[2]);
  for (let i = 0; i < 3; i++) t1[i] /= l;
  const t2 = [L[1] * t1[2] - L[2] * t1[1], L[2] * t1[0] - L[0] * t1[2], L[0] * t1[1] - L[1] * t1[0]],
    D = [L.slice()];
  for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const d = [0, 1, 2].map(i => L[i] + Math.tan(a) * (p * t1[i] + q * t2[i])),
      n = Math.hypot(d[0], d[1], d[2]);
    D.push(d.map(v => v / n));
  }
  return D;
}
// directions réparties sur la demi-sphère (plus serrées vers la normale), z = la normale
function celDirections(k) {
  const D = [];
  for (let i = 0; i < k; i++) {
    const r = Math.sqrt((i + 0.5) / k),
      a = i * 2.399963;
    D.push([r * Math.cos(a), r * Math.sin(a), Math.sqrt(Math.max(0, 1 - r * r))]);
  }
  return D;
}
// arbre de boîtes sur les triangles T (9 nombres par triangle) : nœuds { min, max, a, b } ; feuille : b < 0, triangles a … a - b - 1
function celArbre(T) {
  const nt = T.length / 9,
    ord = new Int32Array(nt),
    C = new Float32Array(nt * 3);
  for (let t = 0; t < nt; t++) {
    ord[t] = t;
    for (let a = 0; a < 3; a++) C[t * 3 + a] = (T[t * 9 + a] + T[t * 9 + 3 + a] + T[t * 9 + 6 + a]) / 3;
  }
  const N = Math.max(1, 2 * nt),
    bmin = new Float32Array(N * 3),
    bmax = new Float32Array(N * 3),
    na = new Int32Array(N),
    nb = new Int32Array(N);
  let nn = 0;
  const faire = (d, f) => {
    const k = nn++;
    let m0 = [1e9, 1e9, 1e9],
      m1 = [-1e9, -1e9, -1e9];
    for (let i = d; i < f; i++) {
      const t = ord[i] * 9;
      for (let q = 0; q < 9; q += 3)
        for (let a = 0; a < 3; a++) {
          const v = T[t + q + a];
          if (v < m0[a]) m0[a] = v;
          if (v > m1[a]) m1[a] = v;
        }
    }
    for (let a = 0; a < 3; a++) {
      bmin[k * 3 + a] = m0[a];
      bmax[k * 3 + a] = m1[a];
    }
    if (f - d <= 4) {
      na[k] = d;
      nb[k] = -(f - d);
      return k;
    }
    let ax = 0;
    if (m1[1] - m0[1] > m1[ax] - m0[ax]) ax = 1;
    if (m1[2] - m0[2] > m1[ax] - m0[ax]) ax = 2;
    const sous = Array.from(ord.subarray(d, f)).sort((p, q) => C[p * 3 + ax] - C[q * 3 + ax]);
    ord.set(sous, d);
    const mi = (d + f) >> 1;
    na[k] = faire(d, mi);
    nb[k] = faire(mi, f);
    return k;
  };
  if (nt) faire(0, nt);
  return { T, ord, bmin, bmax, na, nb };
}
// le rayon (origine o, direction d unitaire) touche-t-il un triangle avant la distance lmax ?
function celTouche(A, ox, oy, oz, dx, dy, dz, lmax) {
  const { T, ord, bmin, bmax, na, nb } = A;
  if (!ord.length) return false;
  const ix = 1 / (dx || 1e-12),
    iy = 1 / (dy || 1e-12),
    iz = 1 / (dz || 1e-12),
    pile = [0];
  while (pile.length) {
    const k = pile.pop();
    let t0 = (bmin[k * 3] - ox) * ix,
      t1 = (bmax[k * 3] - ox) * ix;
    let lo = Math.min(t0, t1),
      hi = Math.max(t0, t1);
    t0 = (bmin[k * 3 + 1] - oy) * iy;
    t1 = (bmax[k * 3 + 1] - oy) * iy;
    lo = Math.max(lo, Math.min(t0, t1));
    hi = Math.min(hi, Math.max(t0, t1));
    t0 = (bmin[k * 3 + 2] - oz) * iz;
    t1 = (bmax[k * 3 + 2] - oz) * iz;
    lo = Math.max(lo, Math.min(t0, t1));
    hi = Math.min(hi, Math.max(t0, t1));
    if (hi < Math.max(lo, 0) || lo > lmax) continue;
    if (nb[k] >= 0) {
      pile.push(na[k], nb[k]);
      continue;
    }
    for (let i = na[k], f = na[k] - nb[k]; i < f; i++) {
      const t = ord[i] * 9,
        ax = T[t],
        ay = T[t + 1],
        az = T[t + 2],
        e1x = T[t + 3] - ax,
        e1y = T[t + 4] - ay,
        e1z = T[t + 5] - az,
        e2x = T[t + 6] - ax,
        e2y = T[t + 7] - ay,
        e2z = T[t + 8] - az;
      const px = dy * e2z - dz * e2y,
        py = dz * e2x - dx * e2z,
        pz = dx * e2y - dy * e2x,
        det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) continue;
      const inv = 1 / det,
        sx = ox - ax,
        sy = oy - ay,
        sz = oz - az,
        u = (sx * px + sy * py + sz * pz) * inv;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y,
        qy = sz * e1x - sx * e1z,
        qz = sx * e1y - sy * e1x,
        v = (dx * qx + dy * qy + dz * qz) * inv;
      if (v < 0 || u + v > 1) continue;
      const tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (tt > 1e-6 && tt < lmax) return true;
    }
  }
  return false;
}
