// Le monde de l'ouverture 34 : la course de dominos, du premier coup de doigt jusqu'à la sonnette.
import * as T from 'three';
import { mat, pose, cyl, boiteR } from './objets.js';
import { calme, borne, ombre, socle, soleil } from './socle.js';
function dominos(section, toile, { liste, choisit, tinte }) {
  const m = socle(section, toile, { alpha: true, fov: 30 }); if (!m) return; const { S, C } = m; m.R.setClearColor('#000', 0);
  S.add(new T.HemisphereLight('#ffffff', '#ffd9a8', 1.9)); soleil(S, -9, 16, 8, '#fff2d8', 2.5, 15, 2048); const G = new T.Group(); S.add(G);
  const sol = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ opacity: .2 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; G.add(sol);
  // le chemin serpente ; un domino tous les 0,82
  const cle = [[-3.6, -8], [0, -8.6], [3.4, -7.2], [3.3, -4.6], [0, -3.8], [-3.3, -2.9], [-3.6, -.2], [-.6, .8], [2.8, 1.3], [3.6, 3.8], [1.2, 5.4], [-1.9, 5.7]].map(([x, z]) => new T.Vector3(x, 0, z)), V = new T.CatmullRomCurve3(cle, false, 'centripetal'), LONG = V.getLength(), PAS = .82, N = Math.floor(LONG / PAS) + 1, H = 1.9, E = .26, L = 1.12;
  const TEINTES = ['#ff5a3c', '#ffc531', '#17a08f', '#2a62d6', '#ff9ecb', '#fff6e4'], coin = boiteR(L, H, E, mat('#fff'), .09).geometry, D = [], B = new T.Vector3(), grands = []; const T0 = new T.Vector3();
  for (let i = 0; i < N; i++) { const u = i / (N - 1); V.getPointAt(u, T0); V.getTangentAt(u, B); const p = new T.Group(), q = new T.Group(), g = i % 5 === 2 && liste[Math.floor(i / 5)], c = new T.Mesh(coin, mat(g ? '#fffaf0' : TEINTES[i % 6], .4)); c.position.set(0, H / 2, -E / 2); q.add(c); p.add(q); p.position.set(T0.x, 0, T0.z); p.rotation.y = Math.atan2(B.x, B.z); q.position.z = E / 2; const o = { p, q, a: 0, va: 0, i }; if (g) { const k = 1.5; q.scale.set(k, k, 1.15); o.id = g; const t = new T.TextureLoader().load(`f/${g}.webp`); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; for (const s of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .6 })); f.position.set(0, H / 2, s > 0 ? .012 : -E - .012); if (s < 0) f.rotation.y = Math.PI; q.add(f) } grands.push(o) } ombre(p); D.push(o); G.add(p) }
  // la sonnette du comptoir, au bout
  V.getPointAt(1, T0); V.getTangentAt(1, B); const son = new T.Group(), dome = new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, 6.2832, 0, Math.PI / 2), mat('#ffd24a', .2, { metalness: .55 })); son.add(pose(cyl(1.2, 1.3, .3, mat('#24305e', .4), 48), 0, .15, 0), pose(dome, 0, .32, 0), pose(cyl(.13, .13, .4, mat('#24305e', .3), 16), 0, 1.42, 0)); son.position.set(T0.x + B.x * 2.5, 0, T0.z + B.z * 2.5); G.add(ombre(son));
  let part = 0, fini = 0, but = 1, choc = 0, att = calme ? 99 : 1.2, lache = 0; const MAX = 1.23, pousse = i => { if (D[i].a < .03) { D[i].va = Math.max(D[i].va, 2.6); lache = 1; but = 1 } };
  m.touche(e => { const h = m.vise(e, D.map(o => o.p)); let o = null; if (h) { let x = h.object; while (x && !(o = D.find(q => q.p === x))) x = x.parent } if (o?.id) choisit(o.id); if (fini) { releve(); return } if (o) pousse(o.i); else pousse(0); att = 99 }); const releve = () => { but = 0; fini = 0; lache = 0 };
  let tr = 0; m.glisse(a => tr = borne(tr + a * .004, -.7, .7));
  m.lance((d, t) => {
    att -= d; if (att < 0 && !lache && but) { att = 99; pousse(0) }
    const n = calme ? 1 : 3, dt = d / n; for (let s = 0; s < n; s++) if (but) for (let i = 0; i < N; i++) { const o = D[i], h = o.id ? H * 1.5 : H, nx = D[i + 1]; if (o.va || o.a > 0) { o.va += 15 / h * Math.sin(o.a + .05) * dt * 1.6; o.a += o.va * dt; const lib = Math.asin(Math.min(1, (PAS - E) / h)); if (nx) { if (o.a > lib && nx.a < .001) { nx.va = Math.max(nx.va, o.va * .92, 2.1); } const lim = nx.a + lib + (nx.a > .3 ? .02 : 0); if (o.a > lim) { o.a = lim; o.va = Math.min(o.va, Math.max(nx.va, .2)) } } if (o.a > MAX) { o.a = MAX; o.va = 0 } if (i === N - 1 && o.a > .95 && !fini) { fini = 1; choc = 1; tinte() } } }
    else { let deb = 1; for (let i = N; i--;) { const o = D[i]; if (o.a > 0) { const nx = D[i + 1]; if (!nx || nx.a < o.a * .75 + .02) o.a = Math.max(0, o.a - d * 5); o.va = 0; deb = 0 } } if (deb) { but = 1; att = calme ? 99 : 1.4 } }
    for (const o of D) o.q.rotation.x = o.a; choc = Math.max(0, choc - d * 1.3); son.rotation.z = Math.sin(choc * 40) * choc * .16; dome.scale.setScalar(1 + Math.sin(choc * 40) * choc * .05); if (fini && !calme) { fini += d; if (fini > 5) releve() }
    G.rotation.y = tr + (m.haut ? .12 : -.35); const X = m.haut ? 0 : -6.2, Q = m.haut ? 47 : 36; C.position.set(X, Q * .72, Q * .72); C.lookAt(X, 0, m.haut ? .2 : -.8)
  });
  return {}
}
window.Mondes = { 34: dominos };
