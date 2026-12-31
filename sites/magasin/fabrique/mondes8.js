// Le monde de l'ouverture 30 : le linge au vent, cinq draps de plage et leurs produits imprimés.
import * as T from 'three';
import { mat, pose, cyl } from './objets.js';
import { calme, borne, ombre, socle, soleil } from './socle.js';
function linge(section, toile, { liste, choisit }) {
  const m = socle(section, toile, { alpha: true, fov: 30 }); if (!m) return; const { S, C } = m; m.R.setClearColor('#000', 0);
  S.add(new T.HemisphereLight('#ffffff', '#ffe2b0', 2)); soleil(S, -8, 13, 12, '#fff2d2', 2.3, 14, 1536);
  const G = new T.Group(); S.add(G); const NX = 14, NY = 18, LX = 4.6, LY = 6.1, pas = [LX / NX, LY / NY];
  const draps = liste.map(([id, fond, raye], n) => {
    const k = document.createElement('canvas'); k.width = 460; k.height = 610; const g = k.getContext('2d'), tex = new T.CanvasTexture(k); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const fais = im => { g.fillStyle = fond; g.fillRect(0, 0, 460, 610); g.fillStyle = raye; for (const y of [26, 58, 520, 552]) g.fillRect(0, y, 460, y % 2 ? 16 : 16); if (im) g.drawImage(im, 45, 115, 370, 370); tex.needsUpdate = true }; fais(); const im = new Image(); im.onload = () => { fais(im) }; im.src = `f/${id}.webp`;
    const geo = new T.PlaneGeometry(LX, LY, NX, NY), me = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: .85, side: T.DoubleSide })); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; me.userData.n = n; G.add(me); const p = geo.attributes.position, N = p.count, a = new Float32Array(N * 3), b = new Float32Array(N * 3); return { id, me, geo, p, a, b, n, sec: 0 }
  });
  const pinces = [], cordes = [new T.Mesh(new T.BufferGeometry(), mat('#fffaf0', .8)), new T.Mesh(new T.BufferGeometry(), mat('#fffaf0', .8))]; cordes.forEach(c => { c.castShadow = true; G.add(c) }); let place = []; const mk = () => { const c = ombre(pose(new T.Mesh(new T.BoxGeometry(.16, .55, .2), mat('#e0a561', .7)), 0, 0, 0)); G.add(c); pinces.push(c); return c };
  const fil = (x, y, L) => y - .55 * (1 - (x / L) ** 2);
  m.change = () => { const haut = m.haut; place = haut ? [[-2.55, 3.4, 0], [2.55, 3.4, 0], [-2.55, -4.1, 1.2], [2.55, -4.1, 1.2]] : [[-1.6, 3.4, 0], [3.6, 3.4, 0], [8.8, 3.4, 0], [14, 3.4, 0]]; const L = haut ? 9 : 22, ox = haut ? 0 : 4; cordes.forEach((c, i) => { c.visible = haut || !i; const y = i ? -4.1 : 3.4, z = i ? 1.2 : 0, l = []; for (let k = 0; k <= 40; k++) { const x = -L + k / 40 * 2 * L; l.push(new T.Vector3(x + ox, fil(x, y, L), z)) } c.geometry.dispose(); c.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(l), 80, .055, 6) });
    draps.forEach((o, n) => { const q = place[n]; o.me.visible = !!q; if (!q) return; o.q = q; o.L = L; o.ox = ox; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = (j * (NX + 1) + i) * 3, x = q[0] - LX / 2 + i * pas[0]; o.a[k] = o.b[k] = x; o.a[k + 1] = o.b[k + 1] = fil(x - ox, q[1], L) - j * pas[1]; o.a[k + 2] = o.b[k + 2] = q[2] + Math.sin(i * 1.1 + n) * .02 } while (pinces.length < (n + 1) * 2) mk(); [0, NX].forEach((i, e) => { const k = i * 3; pinces[n * 2 + e].position.set(o.a[k] + (e ? -.25 : .25), o.a[k + 1] - .05, q[2] + .04) }) }) };
  let doigt = null, raf = 0; const cible = new T.Vector3(); const pointe = e => { const h = m.vise(e, draps.filter(o => o.q).map(o => o.me)); return h };
  toile.addEventListener('pointermove', e => { const h = pointe(e); if (h) { doigt = { p: h.point.clone(), t: .12 } } }); toile.addEventListener('pointerdown', e => { const h = pointe(e); if (h) doigt = { p: h.point.clone(), t: .25 } });
  m.touche(e => { const h = pointe(e); if (h) { const o = draps[h.object.userData.n]; o.sec = 1; choisit(o.id) } else raf = 1 }); m.glisse(a => raf = Math.min(1.4, raf + Math.abs(a) * .006));
  const pasDe = (o, t, dt) => { const { a, b, q } = o, W = NX + 1, v = (calme ? .9 : 3.4 + Math.sin(t * .5) * 1.6 + raf * 13 + o.sec * 16); const amort = .982;
    for (let k = 0; k < W * (NY + 1); k++) { const i = k * 3, x = a[i], y = a[i + 1], z = a[i + 2], r = (q[1] - y) / LY, w = v * (Math.sin(t * 2.1 + x * .75 + o.n) * .5 + Math.sin(t * 3.7 - y * .9 + x * .4) * .42 + .45) * r; let fz = w, fx = w * .16; if (doigt) { const X = x - doigt.p.x, Y = y - doigt.p.y, d2 = X * X + Y * Y; if (d2 < 3) fz -= (3 - d2) * 26 } a[i] = x + (x - b[i]) * amort + fx * dt * dt; a[i + 1] = y + (y - b[i + 1]) * amort - 15 * dt * dt; a[i + 2] = z + (z - b[i + 2]) * amort + fz * dt * dt; b[i] = x; b[i + 1] = y; b[i + 2] = z }
    const lie = (i, j, L) => { const X = a[j] - a[i], Y = a[j + 1] - a[i + 1], Z = a[j + 2] - a[i + 2], d = Math.sqrt(X * X + Y * Y + Z * Z) || 1e-6, f = (d - L) / d * .5; a[i] += X * f; a[i + 1] += Y * f; a[i + 2] += Z * f; a[j] -= X * f; a[j + 1] -= Y * f; a[j + 2] -= Z * f }; const D = Math.hypot(...pas);
    for (let n = 0; n < 5; n++) { for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = (j * W + i) * 3; if (i < NX) lie(k, k + 3, pas[0]); if (j < NY) lie(k, k + W * 3, pas[1]); if (i < NX && j < NY && n % 2) { lie(k, k + (W + 1) * 3, D); lie(k + 3, k + W * 3, D) } } for (let i = 0; i <= NX; i++) { const k = i * 3, x = q[0] - LX / 2 + i * pas[0], creux = Math.sin(i / NX * Math.PI) * .16; a[k] = x; a[k + 1] = fil(x - o.ox, q[1], o.L) - creux; a[k + 2] = q[2] } }
  };
  let reste = 0; m.lance((d, t) => {
    reste = Math.min(.05, reste + d); while (reste >= 1 / 60) { reste -= 1 / 60; raf = Math.max(0, raf - .014); for (const o of draps) if (o.q) { o.sec = Math.max(0, o.sec - .02); pasDe(o, t, 1 / 60) } if (doigt && (doigt.t -= 1 / 60) < 0) doigt = null }
    for (const o of draps) if (o.q) { o.p.array.set(o.a); o.p.needsUpdate = true; o.geo.computeVertexNormals(); o.geo.boundingSphere = null }
    const D = m.haut ? 45 : 35, x = m.haut ? 0 : 2.2; C.position.set(x + (calme ? 0 : Math.sin(t * .2) * .8), m.haut ? -1.6 : 1.2, D); C.lookAt(x, m.haut ? -3.2 : .3, 0)
  });
  return {}
}
window.Mondes = { 30: linge };
