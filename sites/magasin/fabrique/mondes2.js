// Les mondes des ouvertures 10 à 12 : le sandwich, la lampe, la glace.
import * as T from 'three';
import { V2, lisse, mat, tour, OBJETS, boule, pose, groupe, cyl, boiteR } from './objets.js';
import { calme, borne, doux, ombre, produit, socle, soleil, hasard } from './socle.js';
const entre = (v, a, b) => doux(borne((v - a) / (b - a), 0, 1));

/* ---------- 10. le sandwich : il s'ouvre étage par étage, puis se referme */
function sandwich(section, toile, { choisit, suit }) {
  const m = socle(section, toile, { alpha: true, fov: 28 }); if (!m) return; const { S, C } = m; m.R.setClearColor('#000', 0);
  S.add(new T.HemisphereLight('#ffffff', '#ffc2a0', 1.7)); const L = soleil(S, -7, 13, 9, '#fff2da', 3.1, 9); const G = new T.Group(); S.add(G);
  // le pain : une demi-baguette coupée dans la longueur, croûte dehors, mie dedans
  const pain = haut => {
    const n = 90, k = 40, p = [], c = [], id = [], q = new T.Color(), croute = (x, a) => { const f = Math.pow(Math.max(0, Math.sin(x * 2.35 + Math.cos(a) * 1.7)), 7) * (haut ? Math.sin(a) ** 2 : 0); q.set('#c97a2b').lerp(new T.Color('#f0cd8c'), f).lerp(new T.Color('#8d4a16'), .35 * Math.sin(a) ** 6 * (1 - f)); return f };
    for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, r = Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 6)), x = t * 3.7; for (let j = 0; j <= k; j++) { const a = j / k * Math.PI, f = croute(x, a); p.push(x, Math.sin(a) * r * (haut ? .82 : .52) * (1 - f * .1) * (haut ? 1 : -1), Math.cos(a) * r * 1.22); c.push(q.r, q.g, q.b) } }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; haut ? id.push(a, a + 1, b, b, a + 1, b + 1) : id.push(a, b, a + 1, b, b + 1, a + 1) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id); g.computeVertexNormals();
    const s = new T.Shape(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 2 * Math.PI, u = Math.cos(a), v = Math.sin(a); s[i ? 'lineTo' : 'moveTo'](Math.sign(u) * Math.abs(u) ** .33 * 3.66, Math.sign(v) * Math.abs(v) ** .7 * 1.18) }
    const mie = new T.Mesh(new T.ShapeGeometry(s), mat('#fbebc4', .95, { side: T.DoubleSide })); mie.rotation.x = -Math.PI / 2; mie.position.y = haut ? .004 : -.004;
    const o = groupe(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: T.DoubleSide })), mie);
    for (let i = 0; i < 26; i++) { const t = pose(new T.Mesh(new T.SphereGeometry(.05 + hasard() * .09, 8, 6), mat('#efd49a', 1)), (hasard() - .5) * 6.4, haut ? -.01 : .01, (hasard() - .5) * 1.7); t.scale.y = .12; o.add(t) } return o
  };
  const rangs = (n, f) => { const g = new T.Group(); for (let i = 0; i < n; i++) g.add(f(i, (i - (n - 1) / 2) / (n - 1) * 2)); return g };
  const rondelle = (r, e, peau, chair, graines) => { const g = groupe(pose(cyl(r, r, e, mat(peau, .3), 40), 0, 0, 0), pose(cyl(r * .93, r * .93, e + .02, mat(chair, .25), 40), 0, 0, 0)); for (let i = 0; i < graines; i++) { const a = i / graines * 2 * Math.PI, q = pose(new T.Mesh(new T.SphereGeometry(r * .2, 14, 8), mat('#ff9a5c', .2)), Math.cos(a) * r * .56, e / 2, Math.sin(a) * r * .56, 0, -a, 0); q.scale.set(1.25, .16, .8); g.add(q) } return g };
  const plis = () => { const g = new T.PlaneGeometry(7, 2.9, 90, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), b = Math.abs(y) / 1.45; p.setY(i, y * (1 + .1 * Math.sin(x * 5))); p.setZ(i, Math.sin(x * 4.2 + y) * .1 * b + Math.sin(x * 11 + y * 3) * .13 * b * b - .16 * b * b) } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return new T.Mesh(g, mat('#6fbf3a', .5, { side: T.DoubleSide })) };
  const beurre = () => { const l = boiteR(6.4, 1.9, .1, mat('#ffe58a', .28), .5); l.rotation.x = -Math.PI / 2; return groupe(l) };
  const E = [['baguette', pain(true)], ['', plis()], ['tomates', rangs(4, (i, t) => pose(rondelle(.98, .2, '#c81e12', '#f04a30', 5), t * 2.55, i % 2 * .05, i % 2 ? .16 : -.16, 0, i, i % 2 ? .05 : -.05))], ['camembert', rangs(5, (i, t) => { const s = new T.Shape(); s.moveTo(0, 0); s.absarc(0, 0, 1.7, -.42, .42); s.lineTo(0, 0); const g = new T.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 20 }); g.translate(-.9, 0, -.1); g.rotateX(-Math.PI / 2); return pose(new T.Mesh(g, mat('#fff3cf', .4)), t * 2.7, 0, 0, 0, i % 2 ? 1.57 : -1.57, 0) })], ['saucisson', rangs(9, (i, t) => { const g = pose(cyl(.82, .82, .1, mat('#a83c34', .5), 36), t * 2.8, i % 2 * .06, i % 3 * .26 - .26, .06, 0, .09); for (let k = 0; k < 14; k++) { const a = hasard() * 6.3, r = Math.sqrt(hasard()) * .7, q = pose(new T.Mesh(new T.SphereGeometry(.05 + hasard() * .05, 8, 6), mat('#f6d9cd', .5)), Math.cos(a) * r, .05, Math.sin(a) * r); q.scale.y = .2; g.add(q) } return g })], ['beurre', beurre()], ['', pain(false)]];
  const bas = [1.02, .84, .7, .5, .32, .16, .08], prises = [];
  E.forEach(([id, o], i) => { ombre(o); const h = new T.Group(); h.add(o); h.userData = { id, saut: 0 }; o.traverse(q => q.userData.i = i); G.add(h); prises.push(h) });
  const fond = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .2 })); fond.rotation.x = -Math.PI / 2; fond.receiveShadow = true; S.add(fond);
  let tour_ = 0, vit = 0; m.glisse(a => { vit = a * .006; tour_ += vit });
  const prend = i => { const h = prises[i]; if (!h?.userData.id) return; h.userData.saut = 1; choisit(h.userData.id) };
  m.touche(e => { const o = m.vise(e, prises); if (o) prend(o.object.userData.i) });
  const P = new T.Vector3();
  m.lance((d, t) => {
    const v = m.avance(), o = entre(v, .1, .42) * (1 - entre(v, .8, .96)), ec = m.haut ? 1.28 : 1; vit *= .93; if (!m.tenu) tour_ += vit * .4; tour_ *= 1 - d * .5;
    G.rotation.y = (m.haut ? .95 : .55) - o * .45 + tour_ + (calme ? 0 : Math.sin(t * .5) * .08) + entre(v, .84, 1) * Math.PI * 2; G.scale.setScalar(m.haut ? .92 : 1);
    prises.forEach((h, i) => { h.userData.saut = Math.max(0, h.userData.saut - d * 1.6); const u = 6 - i; h.position.y = bas[i] + .5 + u * ec * o + Math.sin(h.userData.saut * Math.PI) * .5 + (calme ? 0 : Math.sin(t * 1.4 + i) * .035 * o); h.children[0].rotation.y = o * Math.sin(i * 2.1) * .1 + h.userData.saut * h.userData.saut * 6.28; h.rotation.x = i === 0 ? -o * .35 : 0 });
    const cy = 1 + o * 3.5 * ec, D = (m.haut ? 23 : 17) + o * (m.haut ? 4 : 5); C.position.set(0, cy + D * (.46 - o * .17), D); C.lookAt(m.haut ? 0 : -2.9 * (1 - o * .5), cy + (m.haut ? .3 - o * .9 : 0), 0); fond.position.y = -.05;
    const bords = [-1, 1].map(s => { P.set(s * 3.9, 0, 0).applyMatrix4(G.matrixWorld); P.y = cy; P.project(C); return (P.x + 1) / 2 * m.W }); suit(v, o, prises.map((h, i) => { P.set(0, (bas[i] + .5 + (6 - i) * ec * o) * G.scale.y, 0).project(C); return { i, id: h.userData.id, y: (1 - P.y) / 2 * m.H } }), m.haut ? null : bords)
  });
  return { prend }
}

/* ---------- 11. la lampe : une nature morte dans le noir, éclairée au doigt */
function lampe(section, toile, { choisit, suit }) {
  const m = socle(section, toile, { fov: 30, expo: 1.25 }); if (!m) return; const { S, C } = m, noir = new T.Color('#0d0906'), jour = new T.Color('#f2b45e'); S.background = noir.clone(); S.fog = new T.Fog('#0d0906', 26, 60);
  const amb = new T.HemisphereLight('#ffd9a8', '#3a1a08', .1); S.add(amb);
  const F = new T.SpotLight('#ffd08a', 900, 60, .34, .75, 1.7); F.castShadow = true; F.shadow.mapSize.set(1024, 1024); F.shadow.bias = -.0004; F.shadow.normalBias = .05; F.shadow.radius = 5; S.add(F, F.target); const J = new T.DirectionalLight('#fff0d8', 0); J.position.set(-8, 14, 12); S.add(J);
  // la nappe, plissée devant
  const g = new T.PlaneGeometry(60, 16, 260, 60), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const z = y > -3 ? y : -3 - Math.min(1, (-3 - y) / 1.2) * .8, h = y > -3 ? Math.sin(x * .6 + y * .8) * .05 : -(-3 - y) * 1; const pl = y > -3 ? 0 : borne((-3 - y) / 5, 0, 1); p.setXYZ(i, x, h, -z + Math.sin(x * 2.3 + Math.sin(x * .7) * 2) * .55 * pl) } g.computeVertexNormals(); const nappe = new T.Mesh(g, mat('#e9dcc3', .9, { side: T.DoubleSide })); nappe.receiveShadow = nappe.castShadow = true; S.add(nappe);
  const mur = pose(new T.Mesh(new T.PlaneGeometry(90, 40), mat('#6b3a1f', 1)), 0, 8, -9); mur.receiveShadow = true; S.add(mur);
  const T_ = [['citronnade', -12.6, -1.2, 1], ['tomates', -10.2, .9, .85], ['courgettes', -8.6, -2.4, 1, 1], ['camembert', -6.9, .8, .85], ['miel', -5, -1.4, 1], ['baguette', -1.9, 2.3, .8, 1], ['citrons', -1.2, -1.6, .9], ['oranges', 1.7, -.6, .95], ['lait', 3.9, -2, 1], ['oeufs', 5.2, 1, .95], ['pommes', 7.6, -1.1, .95], ['confiture', 9.8, .8, .85], ['boule', 11.6, -1.6, 1], ['carottes', 13.4, 1, .85, 1]], l = [];
  const B = new T.Box3(), c = new T.Vector3(); T_.forEach(([id, x, z, e, couche]) => { const o = produit(id), h = new T.Group(); if (couche) o.rotation.set(id === 'courgettes' ? -1.2 : 0, id === 'baguette' ? .25 : .5, id === 'baguette' ? 0 : 1.45); o.scale.setScalar(e); B.setFromObject(o); B.getCenter(c); o.position.set(-c.x, -B.min.y, -c.z); h.add(o); h.position.set(x, 0, z); h.userData = { id, saut: 0, x, z, haut: B.max.y - B.min.y }; S.add(h); l.push(h) });
  // des caisses et des planches derrière, pour la profondeur
  for (const [x, w] of [[-11, 5], [-3.5, 4.4], [6.4, 5.4], [13.2, 4]]) { const k = groupe(...[0, 1, 2].map(i => pose(boiteR(w, .62, .16, mat('#8a5a30', .9), .05), 0, .4 + i * .74, 0))); k.position.set(x, 0, -4.4); S.add(ombre(k)) }
  const doigt = new T.Vector2(.1, .1), but = doigt.clone(); let main = 0; const vers = e => { const r = toile.getBoundingClientRect(); but.set((e.clientX - r.left) / m.W * 2 - 1, 1 - (e.clientY - r.top) / m.H * 2); main = 2.5; section.querySelector('.scene').classList.add('conduit') };
  toile.addEventListener('pointerdown', vers); toile.addEventListener('pointermove', vers); m.touche(e => { const o = m.vise(e, l); let n = o?.object; while (n && !l.includes(n)) n = n.parent; if (n) { n.userData.saut = 1; choisit(n.userData.id) } });
  const R = new T.Raycaster(), plan = new T.Plane(new T.Vector3(0, 0, 1), 0), A = new T.Vector3(), Q = new T.Vector3();
  m.lance((d, t) => {
    const v = m.avance(), a = entre(v, .82, .98), X = T.MathUtils.lerp(-9.5, 10, doux(borne(v / .84, 0, 1))) * (1 - a); main -= d; if (main < 0 && !calme) but.set(Math.sin(t * .6) * .5, -.12 + Math.sin(t * .9) * .16);
    doigt.lerp(but, 1 - Math.exp(-d * 7)); const D = (m.haut ? 21 : 15) + a * (m.haut ? 17 : 12); C.position.set(X, 5.4 + a * 4, D); C.lookAt(X, m.haut ? .8 : 1.6, 0); C.updateMatrixWorld();
    R.setFromCamera(doigt, C); if (R.ray.intersectPlane(plan, A)) { A.y = Math.max(.2, A.y); F.target.position.copy(A); F.position.set(A.x - 4.5, A.y + 10, 9) } F.intensity = 1050 * (1 - a * .6); F.angle = .24 + a * .5; F.penumbra = .7;
    amb.intensity = .1 + a * 1.7; J.intensity = a * 2.2; S.background.copy(noir).lerp(jour, a); S.fog.color.copy(S.background); S.fog.near = 26 + a * 90; S.fog.far = 60 + a * 200; mur.material.color.set('#6b3a1f').lerp(new T.Color('#f5a94a'), a);
    let pr = null, dd = 9; for (const h of l) { const u = h.userData; u.saut = Math.max(0, u.saut - d * 1.5); const k = Math.hypot(h.position.x - A.x, (u.haut / 2 - A.y) * .7); if (k < dd) { dd = k; pr = h } h.position.y = Math.sin(u.saut * Math.PI) * 1.4; h.rotation.y = u.saut * u.saut * 6.28 }
    if (pr) { Q.set(pr.position.x, pr.userData.haut + .5, pr.position.z).project(C) } suit(v, pr && dd < 1.7 && a < .1 && v > .13 ? { id: pr.userData.id, x: (Q.x + 1) / 2 * m.W, y: (1 - Q.y) / 2 * m.H } : null)
  });
  return { prendre(id) { const h = l.find(h => h.userData.id === id); if (h) h.userData.saut = 1 } }
}

/* ---------- 12. la glace : un bloc gelé qu'on casse du doigt */
function glace(section, toile, { choisit, casse, suit }) {
  const m = socle(section, toile, { alpha: true, fov: 30, expo: 1.05 }); if (!m) return; const { S, C, R } = m; R.setClearColor('#000', 0);
  S.add(new T.HemisphereLight('#ffffff', '#7fd0ff', 2.2)); soleil(S, -6, 12, 10, '#ffffff', 2.6, 9); const G = new T.Group(); S.add(G);
  // un ciel dessiné, que la glace reflète
  const k = document.createElement('canvas'); k.width = 512; k.height = 256; const q = k.getContext('2d'), dg = q.createLinearGradient(0, 0, 0, 256); dg.addColorStop(0, '#ffffff'); dg.addColorStop(.42, '#bfe9ff'); dg.addColorStop(.5, '#4fb4ea'); dg.addColorStop(1, '#0c5f9e'); q.fillStyle = dg; q.fillRect(0, 0, 512, 256); q.fillStyle = '#fff'; for (const [x, w] of [[40, 46], [150, 18], [300, 70], [430, 24]]) q.fillRect(x, 20, w, 90); const ciel = new T.CanvasTexture(k); ciel.mapping = T.EquirectangularReflectionMapping; ciel.colorSpace = T.SRGBColorSpace; S.environment = ciel; S.environmentIntensity = .55;
  // le bloc : une grille de graines, chaque éclat est la cellule autour de sa graine
  const N = [3, 4, 2], T3 = [4.6, 6.6, 3.6], gr = []; for (let i = 0; i < N[0]; i++) for (let j = 0; j < N[1]; j++) for (let l = 0; l < N[2]; l++) gr.push(new T.Vector3(...[i, j, l].map((n, a) => ((n + .5 + (hasard() - .5) * .75) / N[a] - .5) * T3[a])));
  const coupe = (faces, n, c) => { const out = [], bord = []; for (const f of faces) { const g = []; f.forEach((p, i) => { const s = f[(i + 1) % f.length], a = n.dot(p) - c, b = n.dot(s) - c; if (a <= 1e-6) g.push(p); if ((a < -1e-6 && b > 1e-6) || (a > 1e-6 && b < -1e-6)) { const x = p.clone().lerp(s, a / (a - b)); g.push(x); bord.push(x) } else if (Math.abs(a) <= 1e-6) bord.push(p) }); if (g.length > 2) out.push(g) } if (bord.length > 2) { const o = bord.reduce((s, p) => s.add(p), new T.Vector3()).divideScalar(bord.length), u = bord[0].clone().sub(o).normalize(), w = n.clone().cross(u), g = bord.map(p => ({ p, a: Math.atan2(p.clone().sub(o).dot(w), p.clone().sub(o).dot(u)) })).sort((a, b) => a.a - b.a).filter((x, i, l) => !i || x.p.distanceTo(l[i - 1].p) > 1e-4).map(x => x.p); if (g.length > 2) out.push(g) } return out };
  const [hx, hy, hz] = T3.map(x => x / 2), v = (x, y, z) => new T.Vector3(x * hx, y * hy, z * hz), cube = () => [[v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)], [v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1)], [v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1)], [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)], [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)], [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)]];
  const verre = new T.MeshPhysicalMaterial({ color: '#c4ecff', roughness: .08, metalness: 0, transparent: true, opacity: .34, clearcoat: 1, clearcoatRoughness: .05, depthWrite: false, envMapIntensity: 1.6 }); verre.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);outgoingLight+=fr*vec3(.55,.75,.85);diffuseColor.a=clamp(diffuseColor.a+fr*.6,0.,.96);\n#include <opaque_fragment>') };
  const trait = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5 }), eclats = gr.map((s, i) => { let f = cube(); gr.forEach((o, j) => { if (i !== j) { const n = o.clone().sub(s), c = n.dot(o.clone().add(s)) / 2, L = n.length(); f = coupe(f, n.divideScalar(L), c / L) } }); const p = []; for (const g of f) for (let a = 1; a < g.length - 1; a++) { const w = new T.Vector3().crossVectors(g[a].clone().sub(g[0]), g[a + 1].clone().sub(g[0])), or = w.dot(g[0].clone().sub(s)) > 0 ? [g[0], g[a], g[a + 1]] : [g[0], g[a + 1], g[a]]; for (const x of or) p.push(x.x - s.x, x.y - s.y, x.z - s.z) } const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.computeVertexNormals(); const o = new T.Mesh(geo, verre); o.add(new T.LineSegments(new T.EdgesGeometry(geo, 12), trait)); o.position.copy(s); o.userData = { s, v: new T.Vector3(), r: new T.Vector3(), libre: false }; G.add(o); return o });
  const dedans = [['batonnets', -1.05, 1.75, .3, .72], ['citronnade', 1.15, 1.35, 0, .7], ['glaces', -1.05, -1.6, 0, .8], ['eau', 1.2, -1.7, .2, .62], ['citrons', .05, .1, .6, .52]].map(([id, x, y, z, e], i) => { const o = produit(id), h = new T.Group(), b = new T.Box3().setFromObject(o).getCenter(new T.Vector3()); o.position.copy(b).multiplyScalar(-1); const c = groupe(o); c.scale.setScalar(e); h.add(c); h.position.set(x, y, z); h.rotation.set(0, i, (i % 2 ? .3 : -.35)); h.userData = { id, o: h.position.clone(), rz: h.rotation.z, saut: 0 }; G.add(h); return h });
  let coups = 0, tx = 0, ty = 0, vx = 0; const FIN = 4, P = new T.Vector3(), I = new T.Matrix4();
  const frappe = (p, f) => { coups++; for (const o of eclats) { const u = o.userData, D = o.position.distanceTo(p); if (!u.libre && (D < 1.5 + coups * .55 || coups >= FIN)) { u.libre = true; u.v.copy(o.position).sub(p).normalize().multiplyScalar(f * (1.2 + hasard())).add(new T.Vector3(o.position.x * .8, 1.5 + hasard() * 2, 2 + o.position.z)); u.r.set(hasard() - .5, hasard() - .5, hasard() - .5).multiplyScalar(7) } } casse(Math.min(coups, FIN), FIN) };
  m.glisse(a => { vx = a * .007; tx += vx });
  m.touche(e => { if (coups < FIN && m.avance() < .7) { const o = m.vise(e, eclats.filter(o => !o.userData.libre)); if (o) return frappe(G.worldToLocal(o.point.clone()), 3.2) } let n = m.vise(e, dedans)?.object; while (n && !dedans.includes(n)) n = n.parent; if (n) { n.userData.saut = 1; choisit(n.userData.id) } });
  m.lance((d, t) => {
    const a = m.avance(); vx *= .94; tx += vx * .3; while (coups < FIN && a > .12 + coups * .13) frappe(new T.Vector3((coups % 2 ? 1 : -1) * 1.2, 2.2 - coups * 1.4, 1.8), 2.6);
    const ouvert = coups >= FIN, fini = ouvert ? 1 : coups / FIN; G.rotation.y = tx + (calme ? .35 : .35 + Math.sin(t * .4) * .22) * (1 - fini * .7); G.position.y = calme ? 0 : Math.sin(t * .8) * .12;
    for (const o of eclats) { const u = o.userData; if (!u.libre || !o.visible) continue; u.v.y -= 13 * d; o.position.addScaledVector(u.v, d); o.rotation.x += u.r.x * d; o.rotation.y += u.r.y * d; o.rotation.z += u.r.z * d; if (o.position.y < -16) o.visible = false }
    dedans.forEach((h, i) => { const u = h.userData; u.saut = Math.max(0, u.saut - d * 1.4); u.k = (u.k || 0) + ((ouvert ? 1 : 0) - (u.k || 0)) * (1 - Math.exp(-d * 3)); const e = u.k; h.position.set(u.o.x * (1 + e * (m.haut ? .3 : .9)), u.o.y * (1 + e * .3) + Math.sin(u.saut * Math.PI) * 1.2 + (calme ? 0 : Math.sin(t * 1.3 + i * 2) * .14 * e), u.o.z + e); h.scale.setScalar(1 + e * (m.haut ? 0 : .3)); h.rotation.y = i * (1 - e) + (calme ? 0 : Math.sin(t * .7 + i) * .5 * e) + u.saut * u.saut * 6.28 });
    const D = m.haut ? 23.5 : 17; C.position.set(0, 2.4, D); C.position.x = m.haut ? 0 : -3.4; C.lookAt(C.position.x, m.haut ? .75 : 0, 0); suit(a)
  });
  return {}
}

window.Mondes = { 10: sandwich, 11: lampe, 12: glace };
