// [commun/glb.js] (socle des packs, master prod 7) GLB : le petit chargeur de modèles .glb commun (l'île aujourd'hui ; les mini-jeux plus tard).
// Marche avec three.js r128 (le jeu publié) et three-lite (les pages de test) : il lit le fichier lui-même (JSON + BIN), cuit les transformations des nœuds
// dans les sommets, fait des matières Lambert (couleur de base passée en sRGB, texture flipY = false, répétée, mipmaps ; MASK = alphaTest).
// Un cache : chaque fichier est lu une fois, chaque texture (par son adresse) aussi ; géométries et matières sont partagées par tous les exemplaires.
//   GLB.charger(url) → Promise<{ G: THREE.Group (un Mesh par primitive), bb: [xmin, ymin, zmin, xmax, ymax, zmax], tri }>
//   GLB.texture(url) → Promise<THREE.Texture> ; GLB.vider() oublie le cache (rien n'est libéré : les objets peuvent encore s'en servir)
// Les normales peuvent être en octets (KHR_mesh_quantization, BYTE normalisé, pas de 4 octets) : c'est ce que fait atelier/outils/fbx2glb.py.
var GLB = (function () {
  const T = THREE;
  const CT = {
    5126: Float32Array,
    5123: Uint16Array,
    5125: Uint32Array,
    5121: Uint8Array,
    5122: Int16Array,
    5120: Int8Array
  };
  const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const NORM = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
  const fichiers = new Map(),
    textures = new Map();
  function trs(n) {
    if (n.matrix) return n.matrix.slice();
    const t = n.translation || [0, 0, 0],
      q = n.rotation || [0, 0, 0, 1],
      s = n.scale || [1, 1, 1];
    const [x, y, z, w] = q,
      x2 = x + x,
      y2 = y + y,
      z2 = z + z;
    const xx = x * x2,
      xy = x * y2,
      xz = x * z2,
      yy = y * y2,
      yz = y * z2,
      zz = z * z2,
      wx = w * x2,
      wy = w * y2,
      wz = w * z2;
    return [
      (1 - (yy + zz)) * s[0],
      (xy + wz) * s[0],
      (xz - wy) * s[0],
      0,
      (xy - wz) * s[1],
      (1 - (xx + zz)) * s[1],
      (yz + wx) * s[1],
      0,
      (xz + wy) * s[2],
      (yz - wx) * s[2],
      (1 - (xx + yy)) * s[2],
      0,
      t[0],
      t[1],
      t[2],
      1
    ];
  }
  function mul(a, b) {
    const o = new Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
        o[i * 4 + j] = s;
      }
    return o;
  }
  const image = src =>
    new Promise((ok, ko) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => ok(i);
      i.onerror = () => ko(new Error('image ' + src));
      i.src = src;
    });
  function texture(url) {
    if (!textures.has(url))
      textures.set(
        url,
        image(url).then(im => {
          const t = new T.Texture(im);
          t.flipY = false;
          t.wrapS = t.wrapT = T.RepeatWrapping;
          t.generateMipmaps = true;
          t.minFilter = T.LinearMipmapLinearFilter;
          t.anisotropy = 4;
          t.needsUpdate = true;
          return t;
        })
      );
    return textures.get(url);
  }
  async function lire(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('GLB ' + url + ' : ' + r.status);
    const ab = await r.arrayBuffer(),
      dv = new DataView(ab);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('GLB ' + url + ' : pas un .glb');
    let off = 12,
      j = null,
      bin = null;
    while (off < dv.byteLength) {
      const len = dv.getUint32(off, true),
        type = dv.getUint32(off + 4, true);
      if (type === 0x4e4f534a) j = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, off + 8, len)));
      else if (type === 0x004e4942) bin = ab.slice(off + 8, off + 8 + len);
      off += 8 + len;
    }
    // un accesseur en Float32Array (les entiers normalisés ramenés entre -1 et 1 ou 0 et 1) ; les indices restent entiers
    const acc = (i, entier) => {
      const a = j.accessors[i],
        v = j.bufferViews[a.bufferView],
        C = CT[a.componentType],
        n = NC[a.type],
        es = C.BYTES_PER_ELEMENT * n,
        st = v.byteStride || es,
        base = (v.byteOffset || 0) + (a.byteOffset || 0);
      let out;
      if (st === es && base % C.BYTES_PER_ELEMENT === 0) out = new C(bin, base, a.count * n);
      else {
        out = new C(a.count * n);
        const dv2 = new DataView(bin);
        for (let k = 0; k < a.count; k++)
          for (let c = 0; c < n; c++) {
            const o = base + k * st + c * C.BYTES_PER_ELEMENT;
            out[k * n + c] =
              C === Int8Array
                ? dv2.getInt8(o)
                : C === Uint8Array
                  ? dv2.getUint8(o)
                  : C === Int16Array
                    ? dv2.getInt16(o, true)
                    : C === Uint16Array
                      ? dv2.getUint16(o, true)
                      : C === Uint32Array
                        ? dv2.getUint32(o, true)
                        : dv2.getFloat32(o, true);
          }
      }
      if (entier) return out;
      if (C === Float32Array) return out;
      const f = new Float32Array(out.length),
        d = a.normalized ? NORM[a.componentType] || 1 : 1;
      for (let k = 0; k < out.length; k++) f[k] = Math.max(-1, out[k] / d);
      return f;
    };
    const dossier = url.replace(/[^/]*$/, '');
    const mats = [];
    for (const m of j.materials || []) {
      const p = m.pbrMetallicRoughness || {},
        o = { side: m.doubleSided ? T.DoubleSide : T.FrontSide };
      const f = p.baseColorFactor || [1, 1, 1, 1];
      o.color = new T.Color(Math.pow(f[0], 1 / 2.2), Math.pow(f[1], 1 / 2.2), Math.pow(f[2], 1 / 2.2));
      if (p.baseColorTexture) {
        const im = j.images[j.textures[p.baseColorTexture.index].source];
        if (im.uri) o.map = await texture(dossier + im.uri);
      }
      if (m.alphaMode === 'MASK') o.alphaTest = m.alphaCutoff === undefined ? 0.5 : m.alphaCutoff;
      else if (m.alphaMode === 'BLEND' || f[3] < 0.99) {
        o.transparent = true;
        o.opacity = f[3];
        o.depthWrite = false;
      }
      if (/Glass/i.test(m.name || '')) {
        o.color = new T.Color(0xa9cbe6);
        o.transparent = true;
        o.opacity = 0.72;
        o.depthWrite = false;
        delete o.map;
      }
      const M = new T.MeshLambertMaterial(o);
      M.name = m.name || '';
      mats.push(M);
    }
    const G = new T.Group(),
      bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    let tri = 0;
    const walk = (ni, W0) => {
      const n = j.nodes[ni],
        W = mul(W0, trs(n));
      if (n.mesh !== undefined)
        for (const p of j.meshes[n.mesh].primitives) {
          if (p.mode !== undefined && p.mode !== 4) continue;
          const P = acc(p.attributes.POSITION),
            N = p.attributes.NORMAL !== undefined ? acc(p.attributes.NORMAL) : null,
            P2 = new Float32Array(P.length),
            N2 = new Float32Array(P.length);
          for (let k = 0; k < P.length; k += 3) {
            const x = P[k],
              y = P[k + 1],
              z = P[k + 2];
            const X = W[0] * x + W[4] * y + W[8] * z + W[12],
              Y = W[1] * x + W[5] * y + W[9] * z + W[13],
              Z = W[2] * x + W[6] * y + W[10] * z + W[14];
            P2[k] = X;
            P2[k + 1] = Y;
            P2[k + 2] = Z;
            if (X < bb[0]) bb[0] = X;
            if (Y < bb[1]) bb[1] = Y;
            if (Z < bb[2]) bb[2] = Z;
            if (X > bb[3]) bb[3] = X;
            if (Y > bb[4]) bb[4] = Y;
            if (Z > bb[5]) bb[5] = Z;
            if (N) {
              const a = N[k],
                b = N[k + 1],
                c = N[k + 2],
                u = W[0] * a + W[4] * b + W[8] * c,
                v = W[1] * a + W[5] * b + W[9] * c,
                w = W[2] * a + W[6] * b + W[10] * c,
                l = Math.hypot(u, v, w) || 1;
              N2[k] = u / l;
              N2[k + 1] = v / l;
              N2[k + 2] = w / l;
            } else N2[k + 1] = 1;
          }
          const g = new T.BufferGeometry();
          g.setAttribute('position', new T.BufferAttribute(P2, 3));
          g.setAttribute('normal', new T.BufferAttribute(N2, 3));
          g.setAttribute(
            'uv',
            new T.BufferAttribute(
              p.attributes.TEXCOORD_0 !== undefined
                ? new Float32Array(acc(p.attributes.TEXCOORD_0))
                : new Float32Array((P.length / 3) * 2),
              2
            )
          );
          if (p.indices !== undefined) {
            let I = acc(p.indices, true);
            if (I instanceof Uint8Array) I = new Uint16Array(I);
            else if (I.buffer === bin) I = I.slice();
            g.setIndex(new T.BufferAttribute(I, 1));
            tri += I.length / 3;
          } else tri += P.length / 9;
          const mm = new T.Mesh(
            g,
            p.material !== undefined ? mats[p.material] : new T.MeshLambertMaterial({ color: 0xcccccc })
          );
          G.add(mm);
        }
      for (const c of n.children || []) walk(c, W);
    };
    const sc = j.scenes[j.scene || 0];
    for (const r of sc.nodes) walk(r, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    return { G, bb, tri };
  }
  return {
    charger(url) {
      if (!fichiers.has(url)) {
        const p = lire(url);
        p.catch(() => fichiers.delete(url)); // une erreur (réseau) : on pourra réessayer
        fichiers.set(url, p);
      }
      return fichiers.get(url);
    },
    texture,
    vider() {
      fichiers.clear();
      textures.clear();
    }
  };
})();
