// Le monde de l'ouverture 28 : la pâte à modeler, sur son tour de potier.
import * as T from 'three';
import { mat, pose, cyl, boiteR } from './objets.js';
import { calme, borne, ombre, produit, socle, soleil } from './socle.js';
const BRUIT = `float hp(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bp(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hp(i),hp(i+vec3(1,0,0)),f.x),mix(hp(i+vec3(0,1,0)),hp(i+vec3(1,1,0)),f.x),f.y),mix(mix(hp(i+vec3(0,0,1)),hp(i+vec3(1,0,1)),f.x),mix(hp(i+vec3(0,1,1)),hp(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const cran = { value: 0 };
// la matière : mate, bosselée au pouce, avec des empreintes ; elle bouge un peu à chaque image, comme dans un film animé à la main
const pate = (m, k = 1) => { const n = m.clone(); n.roughness = .92; n.metalness = 0; n.onBeforeCompile = s => { s.uniforms.cr = cran; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float cr;varying vec3 vq;${BRUIT}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvq=position;transformed+=normalize(normal+1e-5)*(bp(position*${(1.7 / k).toFixed(2)}+cr*3.7)-.5)*${(.13 * k).toFixed(3)};`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vq;${BRUIT}\nfloat relief(vec3 p){float e=bp(p*2.2),d=length(p.xy-vec2(floor(p.x*.9)+.5,floor(p.y*.9)+.5)/.9);return bp(p*3.5)*.10+bp(p*9.)*.03+sin((d+e*.25)*46.)*.007*smoothstep(.55,.75,bp(p*.9+4.));}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec3 qx=dFdx(-vViewPosition),qy=dFdy(-vViewPosition);float r0=relief(vq);vec2 dh=vec2(dFdx(r0),dFdy(r0));vec3 r1=cross(qy,normal),r2=cross(normal,qx);float de=dot(qx,r1);normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2)*1.6);`) }; n.customProgramCacheKey = () => 'pate' + k; return n };
const enPate = (o, k) => { o.traverse(m => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(x => pate(x, k)) : pate(m.material, k) }); return o };

function modele(section, toile, { liste, montre }) {
  const m = socle(section, toile, { alpha: true, fov: 28, expo: 1.05 }); if (!m) return; const { S, C } = m; m.R.setClearColor('#000', 0);
  S.add(new T.HemisphereLight('#fff4e6', '#c9736a', 1.5)); soleil(S, -7, 10, 8, '#fff0d6', 2.9, 9, 1536); const G = new T.Group(); S.add(G);
  const sol = new T.Mesh(new T.PlaneGeometry(90, 60), new T.ShadowMaterial({ opacity: .22 })); sol.rotation.x = -Math.PI / 2; sol.position.y = -2.75; sol.receiveShadow = true; S.add(sol);
  const tour = new T.Group(); tour.add(pose(cyl(3.6, 3.7, .5, pate(mat('#fff3e0'), 1), 80), 0, -.3, 0), pose(cyl(3.05, 3.05, .1, pate(mat('#ffd6a8'), 1), 80), 0, 0, 0)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; tour.add(pose(new T.Mesh(new T.SphereGeometry(.2, 16, 12), pate(mat(i % 2 ? '#2a6f97' : '#ffc23d'), 1)), Math.cos(a) * 3.66, -.3, Math.sin(a) * 3.66)) } G.add(ombre(tour), ombre(pose(cyl(.6, 1.5, 2.2, pate(mat('#2a6f97'), 1), 40), 0, -1.65, 0)));
  const L = liste.map(([id, c]) => { const o = enPate(produit(id), 1), b = new T.Box3().setFromObject(o), v = b.getSize(new T.Vector3()), k = Math.min(4.4 / v.y, 4.6 / Math.max(v.x, v.z)), q = b.getCenter(new T.Vector3()), h = new T.Group(); o.scale.multiplyScalar(k); o.position.set(-q.x * k, -b.min.y * k, -q.z * k); h.add(o); h.visible = false; tour.add(h); h.position.y = .08; return { id, h, c: new T.Color(c) } });
  const motte = ombre(new T.Mesh(new T.SphereGeometry(1.75, 64, 44), pate(mat('#ffffff'), 1))); tour.add(motte); let n = 0, u = 1, suiv = 0, vit = 0, tr = 0, der = -1, ap = 0; const col = motte.material.color; col.copy(L[0].c);
  const change = d => { if (u < 1) return; suiv = (n + d + L.length) % L.length; u = 0; montre(L[suiv].id) }; m.touche(() => change(1)); m.glisse(a => { vit = a * .06; ap = 1 }, () => ap = 0);
  m.lance((d, t) => {
    if (u < 1) u = Math.min(1, u + d / (calme ? .02 : 1.15)); if (!ap) vit += ((calme ? 0 : u < 1 ? 7 : .45) - vit) * Math.min(1, d * 3); tr += vit * d * (ap ? 8 : 1);
    const T_ = calme ? 0 : Math.floor(t * 12); if (T_ === der && !calme && !ap) return; der = T_; cran.value = T_ % 3; tour.rotation.y = tr;
    if (u >= .5 && n !== suiv) n = suiv; const a = u < .5 ? 1 - u * 2 : u * 2 - 1, e = a < 1 ? 1 - (1 - a) ** 3 : 1, reb = u > .5 ? 1 + Math.sin(a * 9) * (1 - a) * .22 : 1; L.forEach((o, i) => { o.h.visible = i === n && a > .02; if (i === n) o.h.scale.set(1.25 - .25 * e, Math.max(.02, e * reb), 1.25 - .25 * e) });
    const g = 1 - borne((a - .15) / .6, 0, 1); motte.visible = g > .02; col.copy(L[n].c); const y = g * (.72 + Math.sin(u * 22) * .16); motte.scale.set(g * (1.42 - y * .35), Math.max(.01, y), g * (1.42 - y * .35)); motte.position.y = 1.7 * motte.scale.y; 
    const X = m.haut ? 0 : -5; C.position.set(X, 8.2, m.haut ? 35 : 25); C.lookAt(X, m.haut ? -.3 : .6, 0)
  });
  return { change }
}
window.Mondes = { 28: modele };
