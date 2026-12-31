// Ce que partagent les mondes des ouvertures 7 et suivantes : toile, boucle, lumière, toucher.
import * as T from 'three';
import { mat, OBJETS, pose, cyl } from './objets.js';

const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, hasard = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(11);
const borne = (v, a, b) => Math.min(b, Math.max(a, v)), doux = t => t * t * (3 - 2 * t);
const ombre = (o, r = true) => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = r } }); return o };
const produit = id => { const g = ombre(OBJETS[id]()); g.traverse(o => o.userData.id = id); return g };

// ce que tous les mondes partagent : la toile, la taille, la boucle, et l'image qui s'allège si le téléphone peine
function socle(section, toile, { alpha = false, fov = 40, ombres = true, expo = 1.1 } = {}) {
  let R; try { R = new T.WebGLRenderer({ canvas: toile, antialias: true, alpha, powerPreference: 'high-performance' }) } catch { section.classList.add('sans3d'); return null }
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = expo; if (ombres) { R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap }
  const S = new T.Scene(), C = new T.PerspectiveCamera(fov, 1, .1, 400), m = { R, S, C, W: 1, H: 1, haut: true, t: 0 };
  const taille = () => { const r = toile.getBoundingClientRect(); m.W = r.width || 1; m.H = r.height || 1; m.haut = m.W / m.H < .9; R.setPixelRatio(Math.min(devicePixelRatio || 1, m.W * m.H > 6e5 ? 1.25 : 1.75)); R.setSize(m.W, m.H, false); C.aspect = m.W / m.H; C.updateProjectionMatrix(); m.change?.() }; addEventListener('resize', taille);
  m.avance = () => { const r = section.getBoundingClientRect(); return borne(-r.top / Math.max(1, r.height - innerHeight), 0, 1) };
  const rc = new T.Raycaster(); m.vise = (e, l) => { const r = toile.getBoundingClientRect(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / m.W * 2 - 1, 1 - (e.clientY - r.top) / m.H * 2), C); return l ? rc.intersectObjects(l, true)[0] : rc.ray };
  // un toucher bref : pas un défilement
  m.touche = f => { let p; toile.addEventListener('pointerdown', e => p = { x: e.clientX, y: e.clientY, t: performance.now() }); addEventListener('pointerup', e => { if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 10 && performance.now() - p.t < 500) f(e); p = null }) };
  m.glisse = (f, fin) => { let p; toile.addEventListener('pointerdown', e => p = [e.clientX, e.clientY]); addEventListener('pointermove', e => { if (p) { f(e.clientX - p[0], e.clientY - p[1], e); p = [e.clientX, e.clientY] } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (p) { p = null; fin?.() } }) };
  m.lance = image => {
    taille(); let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(section); const tic = d => { m.t += d; image(d, m.t); R.render(S, C) };
    if (calme) { const f = () => tic(.016); f(); setTimeout(f, 300); addEventListener('scroll', () => vis && requestAnimationFrame(f), { passive: true }); toile.addEventListener('pointerup', () => { for (let i = 0; i < 40; i++) f() }); return }
    const h = new T.Clock(); let lent = 0, nb = 0, cran = 0; R.setAnimationLoop(() => { const e = h.getDelta(); if (!vis || document.hidden || window.REPOS) return; tic(Math.min(.05, e)); if (e < .3) { lent += e; nb++ } if (nb > 45) { if (lent / nb > .027 && cran < 2) { cran++; R.setPixelRatio(R.getPixelRatio() * .75); R.setSize(m.W, m.H, false); if (cran > 1) R.shadowMap.autoUpdate = m.fixe !== true } lent = nb = 0 } })
  };
  return m
}
const soleil = (S, x, y, z, c, f, taille = 26, res = 1024) => { const d = new T.DirectionalLight(c, f); d.position.set(x, y, z); d.castShadow = true; Object.assign(d.shadow.camera, { left: -taille, right: taille, top: taille, bottom: -taille, near: 1, far: 120 }); d.shadow.mapSize.set(res, res); d.shadow.bias = -.0006; d.shadow.normalBias = .04; d.shadow.radius = 4; S.add(d, d.target); return d };
const mot = (t, c, l, police = '900 220px Rubik') => { const k = document.createElement('canvas'), g = k.getContext('2d'); g.font = police; k.width = g.measureText(t).width + 40; k.height = 250; g.font = police; g.fillStyle = c; g.textBaseline = 'middle'; g.fillText(t, 20, 132); const x = new T.CanvasTexture(k); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(l, l * 250 / k.width), new T.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m };
const roue = m => pose(cyl(.26, .26, .16, m, 20), 0, .26, 0, 0, 0, Math.PI / 2);
const auvent = (l, p, a, b) => { const g = new T.Group(), n = Math.round(l / .7), w = l / n; for (let i = 0; i < n; i++) { const c = mat(i % 2 ? b : a, .75, { side: T.DoubleSide }), t = new T.Mesh(new T.BoxGeometry(w, .08, p), c); t.position.set((i - (n - 1) / 2) * w, 0, 0); const f = new T.Mesh(new T.CylinderGeometry(w / 2, w / 2, .08, 16, 1, false, 0, Math.PI), c); f.rotation.set(-Math.PI / 2, 0, Math.PI / 2); f.rotation.set(Math.PI / 2, Math.PI / 2, 0); f.position.set(t.position.x, -.02, p / 2); g.add(t, f) } return g };

export { calme, borne, ombre, produit, socle, soleil, mot, roue, auvent, hasard, doux };
