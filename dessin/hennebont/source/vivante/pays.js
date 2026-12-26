// Le pays autour de la ville : la zone de livraison et sa marge. Le relief est là tout de suite ; vue fine, maisons, rues et arbres arrivent par morceaux de 800 m (morceaux/<i>_<j>.js), riches tout près, simples plus loin, et repartent.
import * as THREE from 'three';
const lin = new THREE.Color();

export function pays({ S, V, PL, LOIN, vue, mats, matiereSol, ENDS, ARDS, K, change }) {
  const { x0, z0, c: C, ni, nj, xs, zs, H } = LOIN, nx = xs.length, nz = zs.length, X1 = x0 + ni * C, Z1 = z0 + nj * C;
  for (let j = 0; j < nz; j++) for (let i = 1; i < nx; i++) H[j * nx + i] += H[j * nx + i - 1];
  const rang = (L, v) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; L[m] <= v ? (a = m) : (b = m); } return a; };
  const dansPlan = (x, z) => x > PL.x0 && x < PL.x1 && z > PL.z0 && z < PL.z1;
  // la hauteur du sol partout (mêmes triangles que le dessin)
  const haut = (x, z) => {
    if (dansPlan(x, z)) return V.haut(x, z);
    const i = rang(xs, x), j = rang(zs, z), u = Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i]))), v = Math.min(1, Math.max(0, (z - zs[j]) / (zs[j + 1] - zs[j]))), k = j * nx + i, a = H[k], d = H[k + nx + 1];
    return (v > u ? a + (H[k + nx] - a) * v + (d - H[k + nx]) * u : a + (H[k + 1] - a) * u + (d - H[k + 1]) * v) / 10;
  };

  // ---- le relief, un dessin par morceau (le téléphone ne dessine que ce qu'il voit)
  const LEGER = !!window.LIVRAISON; // peu de morceaux à la fois, petites toiles : la mémoire d'un iPhone est comptée
  const moitie = im => { const c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im.src = ''; return c; };
  const toile = src => { const t = new THREE.Texture(), im = new Image(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; im.onload = () => { t.image = LEGER && im.width > 1000 ? moitie(im) : im; t.needsUpdate = true; }; im.src = src; return t; };
  const mGros = matiereSol(toile(LOIN.vue)), sols = new Map();
  {
    const N = new Float32Array(nx * nz * 3), I = new Map(), n = new THREE.Vector3(), id = (x, z) => Math.min(ni - 1, Math.floor((x - x0) / C)) + '_' + Math.min(nj - 1, Math.floor((z - z0) / C));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = Math.max(0, i - 1), b = Math.min(nx - 1, i + 1), c = Math.max(0, j - 1), d = Math.min(nz - 1, j + 1); n.set(-(H[j * nx + b] - H[j * nx + a]) / 10 / (xs[b] - xs[a]), 1, -(H[d * nx + i] - H[c * nx + i]) / 10 / (zs[d] - zs[c])).normalize().toArray(N, (j * nx + i) * 3); }
    for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) {
      if (xs[i] >= PL.x0 - 0.1 && xs[i + 1] <= PL.x1 + 0.1 && zs[j] >= PL.z0 - 0.1 && zs[j + 1] <= PL.z1 + 0.1) continue;
      const q = id((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2), k = j * nx + i; let L = I.get(q); if (!L) I.set(q, (L = [])); L.push(k, k + nx, k + nx + 1, k, k + nx + 1, k + 1);
    }
    for (const [q, L] of I) {
      const vu = new Map(), P = [], No = [], U = [], J = L.map(k => { let r = vu.get(k); if (r === undefined) { const i = k % nx, j = (k - i) / nx; vu.set(k, (r = vu.size)); P.push(xs[i], H[k] / 10, zs[j]); No.push(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]); U.push((xs[i] - x0) / (X1 - x0), 1 - (zs[j] - z0) / (Z1 - z0)); } return r; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(No, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(J);
      const m = new THREE.Mesh(g, mGros); m.receiveShadow = true; S.add(m); sols.set(q, m);
    }
  }

  // ---- un morceau : simple (des boîtes et des toits), puis riche (vrais pignons, fenêtres, rues)
  const boite = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), toit = new THREE.BufferGeometry(), T = new THREE.Object3D(), co = new THREE.Color();
  { const a = [-0.5, 0, 0.53], b = [0.5, 0, 0.53], c = [0.5, 0, -0.53], d = [-0.5, 0, -0.53], e = [-0.5, 1, 0], h = [0.5, 1, 0]; toit.setAttribute('position', new THREE.Float32BufferAttribute([a, b, h, a, h, e, c, d, e, c, e, h, b, c, h, d, a, e].flat(), 3)); toit.computeVertexNormals(); }
  const mMur = new THREE.MeshStandardMaterial({ roughness: 0.95 }), mToit = new THREE.MeshStandardMaterial({ roughness: 0.65 });
  const pose = (M, m) => { m.receiveShadow = true; S.add(m); M.push(m); return m; };
  const oter = M => { for (const m of M) { S.remove(m); if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); } return null; };
  const paquet = () => ({ p: [], n: [], c: [], u: [], h: [], r: [] });
  const mesh = (M, D, mat, ombre) => {
    if (!D.p.length) return;
    const g = new THREE.BufferGeometry(), a = (k, v, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(v), s)); a('position', D.p, 3); a('normal', D.n, 3); a('color', D.c, 3); a('uv', D.u, 2); a(D.r.length ? 'aR' : 'aH', D.r.length ? D.r : D.h, 1);
    pose(M, new THREE.Mesh(g, mat)).castShadow = !!ombre;
  };
  // un quadrilatère A B C D (tourné vers l'extérieur), sa toile mesurée le long de AB et de AD
  const face = (D, q, col, ech, y0) => {
    const A = q[0], B = q[1], E = q[q.length - 1], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = E[0] - A[0], vy = E[1] - A[1], vz = E[2] - A[2], a = uy * vz - uz * vy, b = uz * vx - ux * vz, c = ux * vy - uy * vx, l = Math.hypot(a, b, c) || 1, L = Math.hypot(ux, uy, uz) || 1;
    for (const i of q.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) { const P = q[i], X = P[0] - A[0], Y = P[1] - A[1], Z = P[2] - A[2], s = (X * ux + Y * uy + Z * uz) / L; D.p.push(P[0], P[1], P[2]); D.n.push(a / l, b / l, c / l); D.c.push(col.r, col.g, col.b); D.u.push((s + A[0] + A[2]) / ech, Math.sqrt(Math.max(0, X * X + Y * Y + Z * Z - s * s)) / ech); D.h.push(P[1] - y0); }
  };
  function simple(q) {
    const M = [], { b, p } = q.d, n = b.length / 7, r = K.rng(q.graine), Mu = new THREE.InstancedMesh(boite, mMur, Math.max(1, n)), To = new THREE.InstancedMesh(toit, mToit, Math.max(1, n));
    for (let i = 0; i < n; i++) {
      const [x, z, l, w, a, h, y] = b.slice(i * 7, i * 7 + 7);
      T.position.set(q.x + x / 10, y / 10 - 1.5, q.z + z / 10); T.rotation.set(0, -a / 100, 0); T.scale.set(l / 10, h / 10 + 1.5, w / 10); T.updateMatrix(); Mu.setMatrixAt(i, T.matrix); Mu.setColorAt(i, co.set(ENDS[Math.floor(r() * 7)]).multiplyScalar(0.62));
      T.position.y = y / 10 + h / 10; T.scale.y = (w / 20) * 0.9; T.updateMatrix(); To.setMatrixAt(i, T.matrix); To.setColorAt(i, co.set(ARDS[Math.floor(r() * 4)]));
    }
    Mu.count = To.count = n; Mu.castShadow = To.castShadow = true;
    for (const m of [Mu, To]) if (n) { m.computeBoundingSphere(); pose(M, m); }
    q.simple = M;
  }
  // les grands bâtiments : le vrai contour, toit plat
  function grands(q) {
    const M = [], D = paquet(), To = paquet(), r = K.rng(q.graine + 7);
    for (const b of q.d.p) {
      const y = b[1] / 10, h = y + b[0] / 10, P = []; for (let i = 2; i < b.length; i += 2) P.push(new THREE.Vector2(q.x + b[i] / 10, q.z + b[i + 1] / 10));
      if (THREE.ShapeUtils.area(P) < 0) P.reverse();
      co.set([0xd9d6ce, 0xc7c9ca, 0xe4dfd3, 0xaeb4b8][Math.floor(r() * 4)]).multiplyScalar(0.6);
      P.forEach((A, i) => { const B = P[(i + 1) % P.length]; face(D, [[B.x, y - 1.5, B.y], [A.x, y - 1.5, A.y], [A.x, h, A.y], [B.x, h, B.y]], co, 5.5, y); });
      co.set(0x85837e).multiplyScalar(0.8);
      for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(P, [])) for (const m of [i, k, j]) { To.p.push(P[m].x, h, P[m].y); To.n.push(0, 1, 0); To.c.push(co.r, co.g, co.b); To.u.push(P[m].x / 4, P[m].y / 4); To.h.push(9); }
    }
    mesh(M, D, mats.enduit, 1); mesh(M, To, mats.gravier, 1); q.grands = M;
  }
  function riche(q) {
    const M = [], r = K.rng(q.graine), En = paquet(), Gr = paquet(), Ar = paquet(), Fe = paquet(), Ru = paquet(), Ch = paquet(), Tr = paquet(), b = q.d.b, blanc = new THREE.Color(1, 1, 1);
    const vitre = (A, B, s, larg, y, haut2, cas) => { // une ouverture de l'atlas, à la place s le long du mur A→B
      const l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, X = A[0] + ux * s, Z = A[1] + uz * s, cu = cas % 4, cv = 3 - (cas >> 2), rr = r() * 0.98 + 0.02;
      for (const [k, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { Fe.p.push(X + ux * k * larg / 2 - uz * 0.03, y + v * haut2, Z + uz * k * larg / 2 + ux * 0.03); Fe.n.push(-uz, 0, ux); Fe.c.push(1, 1, 1); Fe.u.push((cu + (k < 0 ? 0.004 : 0.996)) / 4, (cv + (v ? 0.996 : 0.004)) / 4); Fe.r.push(rr); }
    };
    for (let i = 0; i < b.length; i += 7) {
      const x = q.x + b[i] / 10, z = q.z + b[i + 1] / 10, l = b[i + 2] / 20, w = b[i + 3] / 20, a = b[i + 4] / 100, h = b[i + 5] / 10, y = b[i + 6] / 10, c = Math.cos(a), s = Math.sin(a), P = (u, v, Y) => [x + u * c - v * s, Y, z + u * s + v * c], bas = y - 1.5, ht = y + h, f = ht + w * 0.9, pierre = r() < 0.24, D = pierre ? Gr : En, e = pierre ? 3.6 : 5.5;
      lin.set(pierre ? [0xb9b2a5, 0xafa89b, 0xc0b9ac][Math.floor(r() * 3)] : [0xefebe2, 0xe8dfcb, 0xe6e4de, 0xf3f0e8, 0xe0d5bf, 0xe6d6c1, 0xdcdad4][Math.floor(r() * 7)]);
      face(D, [P(-l, w, bas), P(l, w, bas), P(l, w, ht), P(-l, w, ht)], lin, e, y); face(D, [P(l, -w, bas), P(-l, -w, bas), P(-l, -w, ht), P(l, -w, ht)], lin, e, y);
      for (const k of [1, -1]) { face(D, [P(l * k, w * k, bas), P(l * k, -w * k, bas), P(l * k, -w * k, ht), P(l * k, w * k, ht)], lin, e, y); face(D, [P(l * k, w * k, ht), P(l * k, -w * k, ht), P(l * k, 0, f)], lin, e, y); }
      if (h > 3 && l > 3) { const k = r() < 0.5 ? 1 : -1, X = (l - 0.45) * k; for (const [u0, v0, u1, v1] of [[-0.4, 0.5, 0.4, 0.5], [0.4, -0.5, -0.4, -0.5], [0.4, 0.5, 0.4, -0.5], [-0.4, -0.5, -0.4, 0.5]]) face(D, [P(X + u0, v0, f - 1), P(X + u1, v1, f - 1), P(X + u1, v1, f + 0.9), P(X + u0, v0, f + 0.9)], lin, e, y); }
      lin.set([0x59606a, 0x636a73, 0x50565f, 0x6a6f77][Math.floor(r() * 4)]);
      const d = 0.3, L = l + 0.15; face(Ar, [P(-L, w + d, ht - d * 0.9), P(L, w + d, ht - d * 0.9), P(L, 0, f + 0.05), P(-L, 0, f + 0.05)], lin, 3.6, y); face(Ar, [P(L, -w - d, ht - d * 0.9), P(-L, -w - d, ht - d * 0.9), P(-L, 0, f + 0.05), P(L, 0, f + 0.05)], lin, 3.6, y);
      if (l < 3 || h < 2.6) continue;
      const cas = r() < 0.4 ? 1 : 2 + Math.floor(r() * 3), larg = cas === 1 ? 1.36 : 2.2, n = Math.max(1, Math.floor((2 * l) / 3.6)), et = Math.max(1, Math.min(6, Math.round(h / 2.7))), porte = Math.floor(n / 2);
      for (const k of [1, -1]) { const A = P(-l * k, w * k, 0), B = P(l * k, w * k, 0), a2 = [A[0], A[2]], b2 = [B[0], B[2]]; for (let g = 0; g < et; g++) for (let j = 0; j < n; j++) { const s = ((j + 0.5) / n) * 2 * l; if (!g && k > 0 && j === porte) vitre(a2, b2, s, 1.35, y - 0.05, 2.25, 7); else vitre(a2, b2, s, larg, y + g * 2.7 + 0.75, 1.5, cas); } }
    }
    // les rues, posées sur le relief ; un pont va droit d'un bout à l'autre
    const gris = [0x6c6b68, 0x6f6e6b, 0x72716e, 0x75746f].map(c => new THREE.Color(c)), terre = new THREE.Color(0xa8966f);
    for (const R of q.d.r) {
      const [cl, w10, pont] = R, w = w10 / 20, P = []; for (let i = 3; i < R.length; i += 2) P.push([q.x + R[i] / 10, q.z + R[i + 1] / 10]);
      const D = cl === 4 ? Ch : Ru, col = cl === 4 ? terre : gris[cl], tot = P.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0), fin = P[P.length - 1], ya = haut(P[0][0], P[0][1]), yb = haut(fin[0], fin[1]), Q = [], e = 0.1 + (4 - cl) * 0.02;
      let d = 0; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 7)); for (let k = i ? 1 : 0; k <= n; k++) Q.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n, d + (l * k) / n]); d += l; }
      if (Q.length < 2) continue;
      const bord = Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx2 = -(b[1] - a[1]) / l, nz2 = (b[0] - a[0]) / l, Y = pont ? ya + ((yb - ya) * p[2]) / (tot || 1) : 0; return [1, -1].map(s => { const X = p[0] + nx2 * w * s, Z = p[1] + nz2 * w * s; return [X, (pont ? Math.max(Y, haut(X, Z)) : Math.max(haut(X, Z), haut(p[0], p[1]) - 0.4)) + e, Z]; }); });
      for (let i = 0; i + 1 < bord.length; i++) {
        const [A, B] = bord[i], [E, F] = bord[i + 1];
        for (const p of [A, E, F, A, F, B]) { D.p.push(p[0], p[1], p[2]); D.n.push(0, 1, 0); D.c.push(col.r, col.g, col.b); const k = cl === 4 ? 4 : 7; D.u.push(p[0] / k, p[2] / k); D.h.push(9); }
        if (cl < 3 && i % 2 === 0) { const m = (U, V2, t) => [U[0] + (V2[0] - U[0]) * t, U[1] + (V2[1] - U[1]) * t + 0.03, U[2] + (V2[2] - U[2]) * t], o = 0.06 / w; face(Tr, [m(A, B, 0.5 - o), m(E, F, 0.5 - o), m(E, F, 0.5 + o), m(A, B, 0.5 + o)], blanc.setRGB(0.84, 0.84, 0.82), 1, 0); }
      }
    }
    mesh(M, En, mats.enduit, 1); mesh(M, Gr, mats.granit, 1); mesh(M, Ar, mats.ardoise, 1); mesh(M, Fe, mats.fenetre); mesh(M, Ru, mats.route); mesh(M, Ch, mats.chemin); mesh(M, Tr, mats.trait);
    q.riche = M;
  }

  // ---- ce qu'il faut charger, construire ou rendre, selon l'endroit regardé
  const src = new URL(window.LIVRAISON ? '../dessin/hennebont/morceaux/' : 'morceaux/', document.baseURI).href, Q = new Map(), dist = q => Math.hypot(Math.max(q.x - vue.x, 0, vue.x - q.x - C), Math.max(q.z - vue.z, 0, vue.z - q.z - C));
  for (const id of LOIN.mo) { const [i, j] = id.split('_').map(Number); Q.set(id, { id, i, j, x: x0 + i * C, z: z0 + j * C, graine: i * 100 + j + 1, d: null, etat: 0, essais: 0 }); }
  window.MORCEAU = (id, d) => { const q = Q.get(id); if (q) q.d = d; };
  let cours = 0;
  function charger(q) {
    const s = document.createElement('script'); s.src = src + q.id + '.js'; q.etat = 1; cours++;
    s.onload = () => { s.remove(); cours--; q.etat = q.d ? 2 : 0; };
    s.onerror = () => { s.remove(); cours--; q.essais++; q.etat = 0; q.apres = performance.now() + 4000 * q.essais; }; // sans réseau : on réessaie, de moins en moins souvent ; le relief reste
    document.head.append(s);
  }
  function rendre(q) {
    for (const k of ['simple', 'grands', 'riche']) if (q[k]) q[k] = oter(q[k]);
    if (q.mat) { const m = sols.get(q.id); if (m) m.material = mGros; q.mat.map.dispose(); q.mat.dispose(); q.mat = null; }
    q.d = q.arb = null; q.etat = 0; change();
  }
  function poser(q) { // la vue fine, les boîtes, les arbres
    const m = sols.get(q.id);
    if (m) { const t = toile(q.d.v); t.repeat.set(ni, nj); t.offset.set(-q.i, 1 - nj + q.j); q.mat = matiereSol(t); m.material = q.mat; }
    q.d.v = null; simple(q); grands(q);
    q.arb = []; const a = q.d.a, r = K.rng(q.graine + 3); for (let i = 0; i < a.length; i += 4) q.arb.push([q.x + a[i] / 10, a[i + 3] / 10 - 0.4, q.z + a[i + 1] / 10, a[i + 2] / 10, r() * 6.28, 0.78 + r() * 0.3, Math.floor(r() * 3)]);
    q.d.a = null; q.etat = 3; change();
  }
  let n = 0;
  function suivre() { // un seul morceau construit à la fois, pour ne pas figer l'image
    if (++n % 6) return;
    const loin = LEGER ? Math.min(1200, 450 + vue.d) : Math.min(2300, 900 + vue.d), pres = vue.d > (LEGER ? 500 : 900) ? 0 : LEGER ? 260 : 420, garde = LEGER ? 250 : 700, L = [...Q.values()].map(q => [dist(q), q]).sort((a, b) => a[0] - b[0]), t = performance.now();
    for (const [d, q] of L) {
      if (d > loin + garde) { if (q.etat > 1) rendre(q); continue; }
      if (q.riche && d > pres + garde / 2) { q.riche = oter(q.riche); for (const m of q.simple) m.visible = true; }
      if (d > loin) continue;
      if (q.etat === 0 && cours < 3 && !(q.apres > t)) charger(q);
      else if (q.etat === 2) { poser(q); return; }
      else if (q.etat === 3 && !q.riche && pres && d <= pres) { riche(q); for (const m of q.simple) m.visible = false; return; }
    }
  }
  return { haut, suivre, dansPlan, bords: [x0, X1, z0, Z1], arbres: () => { const L = []; for (const q of Q.values()) if (q.arb) L.push(q.arb); return L; }, etats: () => [...Q.values()].reduce((a, q) => { a[q.riche ? 4 : q.etat]++; return a; }, [0, 0, 0, 0, 0]) };
}
