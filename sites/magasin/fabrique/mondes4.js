// Les mondes des ouvertures 19 et 20 : le frigo, l'orchestre.
import * as T from 'three';
import { mat, pose, groupe, cyl, boiteR } from './objets.js';
import { calme, borne, doux, ombre, produit, socle, soleil, hasard } from './socle.js';
const entre = (v, a, b) => doux(borne((v - a) / (b - a), 0, 1)), trouve = (o, l) => { while (o && !l.includes(o)) o = o.parent; return o };
const pieds = (id, e, tourne) => { const o = produit(id), h = new T.Group(); if (tourne) o.rotation.set(...tourne); o.scale.setScalar(e); const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()); o.position.set(-c.x, -b.min.y, -c.z); h.add(o); h.userData = { id, saut: 0, h: b.max.y - b.min.y }; return h };

/* ---------- 19. le frigo : il est tard, on ouvre la porte, la lumière s'allume */
function frigo(section, toile, { choisit, suit }) {
  const m = socle(section, toile, { fov: 30, expo: 1.1 }); if (!m) return; const { S, C } = m; const nuit = new T.Color('#0d3b3a'), jour = new T.Color('#0f5a55'); S.background = nuit.clone();
  const amb = new T.HemisphereLight('#bfe8e0', '#1f5a50', 1.2); S.add(amb); const lune = soleil(S, -9, 12, 14, '#ffe9d8', 2.3, 12); const G = new T.Group(); S.add(G);
  const L = 6, H = 11, P = 4, menthe = mat('#ff7f66', .32), creme = mat('#fdf6e6', .4), blanc = mat('#ffffff', .55), chrome = mat('#eef2f4', .18, { metalness: .6 });
  const plaque = (w, h, d, x, y, z, k = blanc) => pose(new T.Mesh(new T.BoxGeometry(w, h, d), k), x, y, z);
  G.add(ombre(groupe(plaque(.35, H, P, -L / 2, H / 2, 0, menthe), plaque(.35, H, P, L / 2, H / 2, 0, menthe), plaque(L + .35, .35, P, 0, H, 0, menthe), plaque(L + .35, .5, P, 0, .1, 0, menthe), plaque(L, H, .2, 0, H / 2, -P / 2 + .1), ...[-1, 1].map(s => pose(cyl(.3, .22, .8, chrome), s * 2.4, -.5, 1))))); for (const s of [-1, 1]) G.add(plaque(.06, H - .4, P - .3, s * (L / 2 - .2), H / 2, 0));
  const verre = new T.MeshStandardMaterial({ color: '#dff6ff', roughness: .08, transparent: true, opacity: .45 }), ETAGES = [.36, 3.1, 5.7, 8.2]; ETAGES.slice(1).forEach(y => { const p = plaque(L - .4, .1, P - .6, 0, y - .05, 0, verre); p.receiveShadow = true; G.add(p, plaque(L - .4, .14, .1, 0, y - .05, P / 2 - .3, chrome)) });
  const l = [['lait', -1.9, 3, -.1, .58], ['jus', -.6, 3, -.2, .58], ['citronnade', .6, 3, .1, .56], ['eau', 1.9, 3, -.2, .55], ['camembert', -1.5, 2, .3, .62], ['beurre', 1.4, 2, .3, .72], ['oeufs', -1.35, 1, .2, .72], ['batonnets', 1.4, 1, .1, .66], ['tomates', -1.4, 0, .4, .66], ['courgettes', 1.4, 0, .2, .52, [0, .5, 1.45]]].map(([id, x, e, z, k, r]) => { const h = pieds(id, k, r); h.position.set(x, ETAGES[e], z); h.userData.y = ETAGES[e]; h.userData.z = z; G.add(h); return h });
  const lampe = new T.PointLight('#fff4d2', 0, 26, 1.5); lampe.position.set(0, H - .9, P / 2 - .3); lampe.castShadow = true; lampe.shadow.mapSize.set(512, 512); lampe.shadow.bias = -.004; lampe.shadow.radius = 4; G.add(lampe); const amp = plaque(1.6, .12, .7, 0, H - .26, .8, new T.MeshBasicMaterial({ color: '#fff7df', toneMapped: false })); G.add(amp); const devant = new T.SpotLight('#fff0cc', 0, 50, .7, .8, 1.2); devant.position.set(0, 6, .5); devant.target.position.set(0, 0, 14); G.add(devant, devant.target);
  // la porte, ses aimants
  const D = new T.Group(); D.position.set(-L / 2 - .1, 0, P / 2 + .02); const face = boiteR(L + .5, H + .5, .6, menthe, .55); face.position.set(L / 2 + .1, H / 2 + .02, .32); D.add(face, plaque(L - .3, H - .5, .1, L / 2, H / 2, -.02, creme), pose(cyl(.13, .13, 3.4, chrome, 16), L - .35, 6, .95), pose(cyl(.1, .1, .4, chrome, 12), L - .35, 7.4, .78, Math.PI / 2), pose(cyl(.1, .1, .4, chrome, 12), L - .35, 4.6, .78, Math.PI / 2)); for (const y of [2.4, 5.6]) D.add(plaque(L - .9, .9, .6, L / 2, y, -.35, verre));
  [...'J’AI FAIM'].forEach((c, i) => { if (c === ' ') return; const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), tx = new T.CanvasTexture(k), col = ['#ffd23f', '#ffffff', '#7fe0d0', '#2b3fd1'][i % 4], f = () => { q.clearRect(0, 0, 128, 128); q.font = '400 104px Bowlby,Impact'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#0003'; q.fillText(c, 67, 72); q.fillStyle = col; q.fillText(c, 64, 66); tx.needsUpdate = true }; tx.colorSpace = T.SRGBColorSpace; f(); document.fonts.load('400 104px Bowlby', 'JAIFM').then(f); const p = new T.Mesh(new T.PlaneGeometry(1.35, 1.35), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .5 })), b = i > 4; p.position.set(b ? 1 + (i - 5) * 1.05 : .95 + i * .85, b ? 7.7 : 9.1, .64); p.rotation.z = (hasard() - .5) * .35; D.add(p) }); G.add(ombre(D));
  const sol = new T.Mesh(new T.PlaneGeometry(90, 50), mat('#1c7a70', .7)); sol.rotation.x = -Math.PI / 2; sol.position.y = -.9; sol.receiveShadow = true; S.add(sol); const fond = pose(new T.Mesh(new T.PlaneGeometry(120, 60), mat('#14645d', 1)), 0, 20, -P / 2 - .6); fond.receiveShadow = true; S.add(fond);
  let force = 0, etat = 0; m.touche(e => { const v = m.avance(), h = etat > .7 && trouve(m.vise(e, l)?.object, l); if (h) { h.userData.saut = 1; choisit(h.userData.id) } else if (etat < .3) force = 1 });
  m.lance((d, t) => {
    const v = m.avance(), but = Math.max(force, entre(v, .06, .45)); etat += (but - etat) * (1 - Math.exp(-d * 4)); D.rotation.y = -etat * 2.05 + (calme || etat > .05 ? 0 : -(Math.max(0, Math.sin(t * 1.6)) ** 8) * .09); const j = borne(etat * 3 + (D.rotation.y < -.02 ? .12 : 0), 0, 1); lampe.intensity = j * 95; devant.intensity = etat * 160; amb.intensity = 1.25 + etat * .35; lune.intensity = 2.3 - etat * 1.1; S.background.copy(nuit).lerp(jour, etat); amp.visible = j > .05;
    for (const h of l) { const u = h.userData; u.saut = Math.max(0, u.saut - d * 1.3); const s = Math.sin(u.saut * Math.PI); h.position.z = u.z + s * 3.4; h.position.y = u.y + s * .6; h.rotation.y = u.saut * u.saut * 6.28 }
    const R = m.haut ? 37 - etat * 1.5 : 27, x = m.haut ? -etat * .55 : -4.6; C.position.set(x + 1.6 * (1 - etat), 6.6, R); C.lookAt(x, m.haut ? 6 : 5.2, 0); suit(v, etat)
  });
  return {}
}

/* ---------- 20. l'orchestre : chaque produit joue une note, la boucle garde ce qu'on aime */
function orchestre(section, toile, { frappe, tient }) {
  const m = socle(section, toile, { alpha: true, fov: 30 }); if (!m) return; const { S, C } = m; m.R.setClearColor('#000', 0); S.add(new T.HemisphereLight('#ffffff', '#b9a0ff', 1.9)); soleil(S, -7, 16, 9, '#fff4de', 2.7, 13); const G = new T.Group(); S.add(G);
  const sol = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: .2 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; S.add(sol);
  const IDS = ['pommes', 'citrons', 'camembert', 'citronnade', 'miel', 'glaces', 'baguette', 'tomates', 'oranges'], COUL = ['#ff5a4c', '#ffd23f', '#ff9ac8', '#3fc98a', '#ff9a3c', '#7fd0ff', '#ffb35c', '#ff6f91', '#8f7bff'];
  const l = IDS.map((id, i) => { const h = pieds(id, id === 'baguette' ? .42 : .68, id === 'baguette' ? [0, .4, 0] : null), x = (i % 3 - 1) * 3.7, z = (Math.floor(i / 3) - 1) * 3.7, p = groupe(pose(cyl(1.5, 1.6, .7, mat(COUL[i], .45), 48), 0, .35, 0)), g = new T.Group(), an = new T.Mesh(new T.RingGeometry(1.7, 1.95, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false })); an.rotation.x = -Math.PI / 2; an.position.y = .03; ombre(p); g.add(p, an); h.position.y = .72; p.add(h); g.position.set(x, 0, z); g.userData = { id, i, k: 0, p, h, an, on: false }; G.add(g); return g });
  const joue = i => { l[i].userData.k = 1; frappe(i) }; m.touche(e => { const o = trouve(m.vise(e, l)?.object, l); if (o) { const u = o.userData; u.on = !u.on; tient(u.i, u.on); if (u.on) u.k = 1 } });
  m.lance((d, t) => {
    l.forEach((g, i) => { const u = g.userData; u.k = Math.max(0, u.k - d * 2.6); const k = u.k, s = Math.sin(k * Math.PI); u.p.position.y = -.28 * k * (k > .7 ? (1 - k) / .3 : 1); u.h.position.y = .72 + s * 1.15; u.h.scale.set(1 + s * .1, 1 + s * .16 - (k > .85 ? .2 : 0), 1 + s * .1); u.h.rotation.y = (calme ? 0 : Math.sin(t * .6 + i) * .25) + k * k * 3.14; u.an.material.opacity += ((u.on ? 1 : 0) - u.an.material.opacity) * .15; u.an.scale.setScalar(1 + s * .22) });
    const D = m.haut ? 43 : 28; G.rotation.y = -.32 + (calme ? 0 : Math.sin(t * .3) * .07); const h = .92, x = m.haut ? 0 : -5.2; C.position.set(x, Math.sin(h) * D, Math.cos(h) * D); C.lookAt(x, .6, m.haut ? .6 : 0)
  });
  return { joue }
}
window.Mondes = { 19: frigo, 20: orchestre };
