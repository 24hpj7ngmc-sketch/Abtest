// La mer des ouvertures 5 et 6 : calculée en direct par le téléphone, pas un film.
import * as T from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import bateauGlb from './boat.glb';

const SOLEIL = new T.Vector3(-.16, .17, -1).normalize(), LONG = 250;
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V2 = (l) => l.map(([x, y]) => new T.Vector2(x, y));
const lisse = (l, n = 48) => new T.SplineCurve(V2(l)).getPoints(n).map(p => new T.Vector2(Math.max(0, p.x), p.y));
const mat = (color, roughness = .5, o = {}) => new T.MeshStandardMaterial({ color, roughness, ...o });
const tour = (l, m, n = 56) => new T.Mesh(new T.LatheGeometry(l, n), m);

function bruitNormales(n = 256) { // vaguelettes qui se répètent sans couture
  const h = new Float32Array(n * n), R = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(7), w = [];
  for (let i = 0; i < 90; i++) { const f = 1 + Math.floor(R() ** 1.6 * 15), a = R() * 6.283; w.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), R() * 6.283, 1 / (1 + f) ** 1.05]) }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (const [a, b, p, k] of w) s += Math.sin((a * x + b * y) / n * 6.2832 + p) * k; h[y * n + x] = s }
  const d = new Uint8Array(n * n * 4), at = (x, y) => h[((y + n) % n) * n + (x + n) % n];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = new T.Vector3((at(x - 1, y) - at(x + 1, y)) * 2.3, (at(x, y - 1) - at(x, y + 1)) * 2.3, 1).normalize(), i = (y * n + x) * 4; d[i] = v.x * 127 + 128; d[i + 1] = v.y * 127 + 128; d[i + 2] = v.z * 127 + 128; d[i + 3] = 255 }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t
}
function etiquette(lignes, fond, encre, w = 512, h = 300) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fond; g.fillRect(0, 0, w, h); g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h / (lignes.length + .55)}px Bricolage, sans-serif`;
  lignes.forEach((l, i) => g.fillText(l, w / 2, h * (i + .5 + .12) / (lignes.length + .12), w * .9)); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t
}
const colle = (r, h, y, tex, arc = 2.1) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 40, 1, true, -arc / 2, arc), new T.MeshStandardMaterial({ map: tex, roughness: .7 })); m.position.y = y; return m };
const peint = (geo, f) => { const p = geo.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(); for (let i = 0; i < p.count; i++) { k.set(f(p.getX(i), p.getY(i), p.getZ(i))); c.set([k.r, k.g, k.b], i * 3) } geo.setAttribute('color', new T.BufferAttribute(c, 3)); return geo };

const OBJETS = {
  tomates() { const g = new T.Group(), m = mat('#e2331c', .22), v = mat('#3f7d2a', .7); [[0, 0, 0, 1.25], [1.75, -.35, -.9, 1.02]].forEach(([x, y, z, r]) => { const a = new T.Group(), s = new T.SphereGeometry(r, 48, 32), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), q = 1 + .035 * Math.cos(5 * Math.atan2(Z, X)) * Math.hypot(X, Z) / r; p.setXYZ(i, X * q, Y * .84 - .16 * r * Math.exp(-(X * X + Z * Z) / (.12 * r * r)) * (Y > 0), Z * q) } s.computeVertexNormals(); a.add(new T.Mesh(s, m)); for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.ConeGeometry(.13 * r, .85 * r, 5), v); f.scale.z = .3; const h = new T.Group(); h.rotation.y = i * 1.047; f.rotation.x = 1.42; f.position.set(0, .73 * r, .36 * r); h.add(f); a.add(h) } const t = new T.Mesh(new T.CylinderGeometry(.06 * r, .08 * r, .42 * r, 8), v); t.position.y = .88 * r; a.add(t); a.position.set(x, y, z); a.rotation.set(.38, x, .12); g.add(a) }); return g },
  citrons() { const l = lisse([[0, -1.75], [.2, -1.62], [.42, -1.38], [.92, -.85], [1.13, 0], [.92, .85], [.36, 1.4], [.22, 1.62], [0, 1.72]]), geo = new T.LatheGeometry(l, 64), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = 1 + .012 * Math.sin(a * 23 + b * 17) * Math.sin(c * 21 - b * 13); p.setXYZ(i, a * q, b, c * q) } geo.computeVertexNormals(); const g = new T.Group(), a = new T.Mesh(geo, mat('#f6c51c', .38)); a.rotation.set(.5, .3, 1.25); g.add(a); return g },
  baguette() { const l = []; for (let i = 0; i <= 90; i++) { const t = i / 90 * 2 - 1; l.push(new T.Vector2(.62 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 5)), t * 3.6)) } const geo = new T.LatheGeometry(l, 56), p = geo.attributes.position, f = (x, y, z) => { const u = Math.abs(((y * .82 + x * 1.1) % 1 + 1) % 1 - .5) * 2; return z > 0 && Math.abs(x) < .5 && Math.abs(y) < 3.1 ? Math.max(0, 1 - u * 2.3) * Math.min(1, (.5 - Math.abs(x)) * 5) : 0 }; peint(geo, (x, y, z) => { const e = f(x, y, z); return new T.Color('#b8651f').lerp(new T.Color('#f3d49a'), Math.min(1, e * 1.4)) }); for (let i = 0; i < p.count; i++) { const e = f(p.getX(i), p.getY(i), p.getZ(i)), q = 1 + .16 * Math.sqrt(e); p.setXYZ(i, p.getX(i) * q, p.getY(i), p.getZ(i) * q) } geo.computeVertexNormals(); const g = new T.Group(), a = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); a.rotation.set(-.5, 0, 1.2); g.add(a); return g },
  camembert() { const l = lisse([[0, .55], [1.5, .55], [1.8, .47], [1.88, .25], [1.88, -.25], [1.8, -.47], [1.5, -.55], [0, -.55]], 60), g = new T.Group(), a = new T.Mesh(new T.LatheGeometry(l, 72, .45, 5.5), mat('#f7f3ea', .85)), s = new T.Shape(l), c = mat('#f6dd96', .55, { side: T.DoubleSide }); a.material.side = T.DoubleSide; for (const t of [.45, 5.95]) { const f = new T.Mesh(new T.ShapeGeometry(s), c); f.rotation.y = t - Math.PI / 2; a.add(f) } a.rotation.set(.85, -.3, 0); g.add(a); return g },
  jus() { const v = mat('#f08a12', .12), g = new T.Group(), a = new T.Group(); a.add(tour(lisse([[0, -2], [.78, -2], [.88, -1.85], [.88, .5], [.7, 1.05], [.36, 1.55], [.34, 1.95], [0, 1.95]], 70), v)); const b = new T.Mesh(new T.CylinderGeometry(.42, .42, .42, 32), mat('#fbfbf7', .4)); b.position.y = 2.1; a.add(b, colle(.9, 1.3, -.6, etiquette(['JUS', 'D’ORANGE'], '#fdfaf0', '#d8551a'))); a.rotation.set(-.25, -.1, .42); a.position.y = .75; g.add(a); return g },
  batonnets() { const g = new T.Group(), s = new T.Shape(), w = .8, h = 1.25; s.moveTo(-w, -h); s.lineTo(w, -h); s.lineTo(w, h * .5); s.absarc(0, h * .5, w, 0, Math.PI); s.lineTo(-w, -h); [['#ef5a5f', 0, -.32], ['#f7cf45', 1.7, .28]].forEach(([c, x, r], i) => { const a = new T.Group(), m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .3, bevelSize: .17, bevelThickness: .17, bevelSegments: 8, curveSegments: 28 }), mat(c, .28)), b = new T.Mesh(new T.CapsuleGeometry(.17, 1.3, 6, 16), mat('#e7c48f', .8)); m.position.z = -.15; b.position.y = 2.2 + h * .5; b.scale.z = .5; m.rotation.z = 0; a.add(m); b.position.y = -2.1; a.add(b); a.position.set(x, 1.15, -i); a.rotation.set(-.15, r * -.8, r); g.add(a) }); return g },
  miel() { const g = new T.Group(), a = new T.Group(); a.add(tour(lisse([[0, -1.45], [1, -1.45], [1.2, -1.28], [1.24, 0], [1.2, .85], [1.02, 1.05], [0, 1.05]], 60), mat('#d98a12', .1)), tour(lisse([[0, 1.72], [.95, 1.72], [1.1, 1.62], [1.12, 1.35], [1.12, 1.02], [0, 1]], 50), mat('#f3dfa6', .45)), colle(1.26, 1.25, -.22, etiquette(['MIEL'], '#fff8e2', '#7a4310'), 2.2)); a.rotation.set(.12, 0, -.3); a.position.y = .55; g.add(a); return g },
  bouee() { const geo = peint(new T.TorusGeometry(1.7, .62, 32, 120), (x, y) => Math.sin(Math.atan2(y, x) * 4 + .3) > 0 ? '#e2482f' : '#fdfbf5'), g = new T.Group(), a = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: .25 })); a.rotation.x = -1.02; a.position.y = .55; g.add(a); return g }
};
const ROUTE = [['citrons', -5, -34], ['baguette', 5.4, -58], ['tomates', -5.2, -82], ['jus', 5, -106], ['camembert', -5.2, -130], ['batonnets', 4.6, -154], ['miel', -5, -178], ['bouee', 5, -200]];

function mouette() {
  const g = new T.Group(), b = mat('#ffffff', .8, { side: T.DoubleSide, emissive: '#c9d4d6', emissiveIntensity: .55 }), n = mat('#46505c', .8, { side: T.DoubleSide }); g.add(tour(lisse([[0, -.62], [.05, -.55], [.15, -.1], [.13, .3], [.09, .5], [0, .62]], 24), b, 16)); g.children[0].rotation.x = -Math.PI / 2;
  g.ailes = [-1, 1].map(s => { const h = new T.Group(), f = (l, c0, c1, bal, m) => { const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute([0, 0, -c0 / 2, 0, 0, c0 / 2, s * l, 0, -c1 / 2 + bal, s * l, 0, c1 / 2 + bal], 3)); o.setIndex([0, 1, 2, 1, 3, 2]); o.computeVertexNormals(); return new T.Mesh(o, m) }, a = f(.75, .38, .3, -.08, b), k = f(.8, .3, .05, .3, b), z = f(.22, .1, .02, .07, n), c = new T.Group(); c.position.set(s * .75, 0, -.08); z.position.set(s * .62, .01, .24); c.add(k, z); h.add(a, c); h.bout = c; g.add(h); return h }); return g
}

window.Mer = function (section, toile, { choisit, suit }) {
  let R; try { R = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }) } catch { section.classList.add('sans3d'); return }
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.12;
  const S = new T.Scene(), C = new T.PerspectiveCamera(46, 1, .3, 1400), horloge = new T.Clock();
  // le ciel et son soleil
  const ciel = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { s: { value: SOLEIL }, j: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 s;uniform float j;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float b(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.03+7.;a*=.5;}return r;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 bas=mix(vec3(.98,.56,.22),vec3(.80,.80,.62),j),mil=mix(vec3(.42,.62,.62),vec3(.24,.58,.72),j),haut=mix(vec3(.035,.20,.34),vec3(.02,.21,.44),j);vec3 c=mix(bas,mil,smoothstep(0.,.20,y));c=mix(c,haut,smoothstep(.14,.72,y));float a=max(dot(v,s),0.);c+=vec3(1.,.58,.18)*(pow(a,22.)*.22+pow(a,260.)*.45);c=mix(c,vec3(1.,.93,.66),smoothstep(.99905,.99935,a));
    vec2 q=v.xz/(y+.12);float k=smoothstep(.52,.86,b(q*vec2(.75,2.1)+3.))*smoothstep(.03,.2,y)*(1.-smoothstep(.45,.9,y));c=mix(c,mix(vec3(1.,.90,.72),vec3(1.),y*2.),k*.62);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }` })); S.add(ciel);
  S.fog = new T.Fog('#e6c795', 70, 520);
  const dir = new T.DirectionalLight('#fff0cf', 3.1); dir.position.set(-26, 34, 14); S.add(dir, dir.target, new T.HemisphereLight('#cfeaf5', '#2b8a90', 1.75)); const contre = new T.DirectionalLight('#ffc46b', 1.6); contre.position.copy(SOLEIL).multiplyScalar(50); S.add(contre);
  // l'eau
  const eau = new Water(new T.PlaneGeometry(1600, 1600), { textureWidth: 512, textureHeight: 512, waterNormals: bruitNormales(), sunDirection: SOLEIL.clone(), sunColor: '#ffd99a', waterColor: '#0f7f8c', distortionScale: 2.1, fog: true, alpha: 1 });
  eau.rotation.x = -Math.PI / 2; S.add(eau);
  eau.material.fragmentShader = `uniform sampler2D mirrorSampler;uniform float time;uniform sampler2D normalSampler;uniform vec3 sunColor;uniform vec3 sunDirection;uniform vec3 eye;varying vec4 mirrorCoord;varying vec4 worldPosition;
    #include <common>
    #include <packing>
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    vec2 t(vec2 p){return texture2D(normalSampler,p).xy*2.-1.;}
    void main(){
      #include <logdepthbuf_fragment>
      vec2 p=worldPosition.xz;vec3 E=eye-worldPosition.xyz;float D=length(E);vec3 V=E/D;float l=smoothstep(12.,230.,D);
      vec2 g=t(p/41.+vec2(time*.012,time*.02))*.55+t(p.yx/17.+vec2(-time*.03,time*.022))*.6;vec2 f=t(p/6.1+vec2(time*.05,-time*.06))*.55+t(p.yx/2.7+vec2(time*.09,time*.04))*.38*(1.-l);
      vec2 n=g*mix(.13,.05,l)+f*mix(.17,.05,l);vec3 N=normalize(vec3(n.x,1.,n.y));
      float F=.025+.975*pow(1.-max(dot(V,N),0.),5.);F=min(F,.86);
      vec2 uv=mirrorCoord.xy/mirrorCoord.w+n*vec2(.42,.9)*(.12+1.1/(1.+D*.06))*.34;vec3 r=texture2D(mirrorSampler,uv).rgb;
      float crete=clip(.5+(g.x+g.y)*.55+(f.x)*.3);vec3 c=mix(vec3(.004,.115,.165),vec3(.012,.36,.39),crete);c+=vec3(.05,.42,.36)*pow(clip(dot(V,-normalize(vec3(sunDirection.x,-.12,sunDirection.z)))),3.)*crete*.38;
      vec3 q=reflect(-V,normalize(vec3(n.x*1.35,1.,n.y*1.35)));float a=max(dot(q,sunDirection),0.);vec3 o=mix(c,r,F)+sunColor*(pow(a,900.)*9.+pow(a,90.)*.55);
      gl_FragColor=vec4(o,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`.replace(/clip\(/g, 'saturate(');
  // la promo du moment, peinte sur la grande voile
  let grande; const toileV = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return { c, t } })();
  const voile = mot => { const g = toileV.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffc62e'; g.fillRect(0, 0, 512, 1024); if (mot) { g.translate(512, 0); g.scale(-1, 1); g.fillStyle = '#0b3d3a'; g.textAlign = 'center'; g.font = '800 178px Bricolage, sans-serif'; g.fillText(mot.replace(' ', ''), 262, 880, 400) } toileV.t.needsUpdate = true }; voile('');
  // le bateau
  const bateau = new T.Group(); S.add(bateau); const coque = new T.Group(); bateau.add(coque);
  new GLTFLoader().parse(bateauGlb.buffer.slice(bateauGlb.byteOffset, bateauGlb.byteOffset + bateauGlb.byteLength), '', g => {
    const M = { coque: mat('#fbfaf4', .22), 'liseré': mat('#0b3d3a', .4), teck: mat('#a8743f', .7), inox: mat('#d8dde0', .3, { metalness: .6 }), voile: mat('#ffc62e', .8, { side: T.DoubleSide, emissive: '#f09a00', emissiveIntensity: .5 }) };
    g.scene.traverse(o => { if (o.isMesh) { const n = (o.name + ' ' + (o.parent?.name || '')).toLowerCase(), k = n.includes('voile') ? 'voile' : n.includes('coque') ? 'coque' : n.includes('pont') ? 'teck' : n.startsWith('t') ? 'inox' : 'coque'; o.material = M[k]; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); if (k === 'coque') o.material.side = T.DoubleSide } }); g.scene.traverse(o => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (o.material === M.voile || (b.min.x < -2.3 && b.max.y < 2 && b.min.y > 1.1)) { const p = o.geometry.attributes.position, an = b.max.x > 1 ? .34 : .62, co = Math.cos(an), si = Math.sin(an); for (let i = 0; i < p.count; i++) { const X = p.getX(i) - .45, Z = p.getZ(i); p.setX(i, .45 + X * co - Z * si); p.setZ(i, X * si + Z * co) } o.geometry.computeVertexNormals() } }); g.scene.traverse(o => { if (!o.isMesh || o.material !== M.voile) return; o.geometry.computeBoundingBox(); if (grande && grande.b.max.y > o.geometry.boundingBox.max.y) return; grande = { o, b: o.geometry.boundingBox.clone() } });
    if (grande) { const { o, b } = grande, p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2), L_ = Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z); for (let i = 0; i < p.count; i++) { uv[i * 2] = Math.hypot(p.getX(i) - .45, p.getZ(i)) / L_; uv[i * 2 + 1] = (p.getY(i) - b.min.y) / (b.max.y - b.min.y) } o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2)); o.material = M.voile.clone(); o.material.color.set('#fff'); o.material.map = o.material.emissiveMap = toileV.t; o.material.emissive.set('#fff'); o.material.emissiveIntensity = .3 }
    g.scene.rotation.y = Math.PI / 2; coque.add(g.scene) }, () => {});
  // le sillage
  const cs = document.createElement('canvas'); cs.width = 128; cs.height = 512; { const g = cs.getContext('2d'); for (let i = 0; i < 1500; i++) { const y = Math.random() ** 1.25, e = 5 + y * 50, s = Math.random() < .5 ? -1 : 1, x = 64 + s * e * (.72 + Math.random() * .3) * (Math.random() < .8 ? 1 : Math.random()), a = (1 - y) ** 1.5 * .42; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y * 512, 1 + Math.random() * 3.2, .8 + Math.random() * 5, 0, 0, 7); g.fill() } }
  const sill = new T.Mesh(new T.PlaneGeometry(6.4, 21), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cs), transparent: true, depthWrite: false, fog: false })); sill.rotation.x = -Math.PI / 2; sill.position.set(0, .06, 10.2); bateau.add(sill);
  // les produits, au bord de la route
  const L = ROUTE.map(([id, x, z], i) => { const g = OBJETS[id](), t = new T.Group(); t.add(g); t.position.set(x, 0, z); t.scale.setScalar(id === 'baguette' ? .95 : 1.05); S.add(t); g.traverse(o => o.userData.id = id); return { id, t, g, x, z, i, saut: 0 } });
  // l'arrivée : la dune, le phare, le ponton
  const ile = new T.Group(); ile.position.set(0, 0, -LONG - 40); S.add(ile);
  { const s = new T.SphereGeometry(1, 96, 40), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setY(i, y * (1 + .22 * Math.sin(x * 7 + z * 3) * Math.cos(z * 5))) } s.computeVertexNormals(); const d = new T.Mesh(s, mat('#f0d6a2', .95)); d.scale.set(27, 3, 11); const v = new T.Mesh(s, mat('#7f9f55', .95)); v.scale.set(15, 3.6, 5.5); v.position.set(7, .5, -4); ile.add(d, v);
    const ph = new T.Group(); ph.position.set(8, 3, -3); ph.add(tour(V2([[2.1, 0], [1.35, 12]]), mat('#fdfbf3', .6))); [[2.4, 2.4], [6.8, 2.2]].forEach(([y, h]) => { const r = q => 2.12 - q * .0625, a = tour(V2([[r(y), y], [r(y + h), y + h]]), mat('#ffc62e', .55)); ph.add(a) }); const gal = new T.Mesh(new T.CylinderGeometry(1.9, 1.7, .35, 40), mat('#0b3d3a', .5)), lan = new T.Mesh(new T.CylinderGeometry(.95, .95, 1.7, 24), new T.MeshBasicMaterial({ color: '#fff3c4' })), toit = new T.Mesh(new T.ConeGeometry(1.35, 1.3, 32), gal.material); gal.position.y = 12.1; lan.position.y = 13.1; toit.position.y = 14.6; ph.add(gal, lan, toit); ile.add(ph);
    const bois = mat('#b98a56', .85); for (let i = 0; i < 34; i++) { const q = new T.Mesh(new T.BoxGeometry(3, .16, .52), bois); q.position.set(-5, 1.05, 6 + i * .62); ile.add(q); if (i % 5 === 0) for (const x of [-6.35, -3.65]) { const k = new T.Mesh(new T.CylinderGeometry(.14, .14, 3, 10), bois); k.position.set(x, .4, 6 + i * .62); ile.add(k) } }
    [[-11, '#e2482f'], [-1.2, '#ffc62e']].forEach(([x, c], j) => { const g = peint(new T.ConeGeometry(2.3, 1.05, 48, 1, true).toNonIndexed(), () => '#fff'), q = g.attributes.position, k = g.attributes.color, a = new T.Color(c); for (let i = 0; i < q.count; i += 3) { const t = Math.atan2((q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)), (q.getX(i) + q.getX(i + 1) + q.getX(i + 2))); if (Math.floor((t + 3.1416) / .7854) % 2) for (let m = 0; m < 3; m++) k.setXYZ(i + m, a.r, a.g, a.b) } const u = new T.Group(), o = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })), b = new T.Mesh(new T.CylinderGeometry(.06, .06, 3.6, 8), bois); o.position.y = 3.2; b.position.y = 1.7; u.add(o, b); u.position.set(x, 2, 4 - j); u.rotation.z = .12 - j * .22; ile.add(u) }) }
  const oiseaux = [0, 1, 2, 3].map(i => { const m = mouette(); m.scale.setScalar([1.5, 1.05, .9, .8][i]); S.add(m); return m });

  let W = 1, H = 1, haut = false; const taille = () => { const r = toile.getBoundingClientRect(); W = r.width; H = r.height; R.setPixelRatio(Math.min(devicePixelRatio || 1, W * H > 6e5 ? 1.25 : 1.75)); R.setSize(W, H, false); C.aspect = W / H; haut = W / H < .9; C.fov = haut ? 50 : 38; C.updateProjectionMatrix() }; addEventListener('resize', taille); taille();
  // la barre : on glisse à gauche ou à droite, le bateau suit
  let barre = 0, but = 0, prise = null, x = 0, v = 0, bouge = 0; const cible = new T.Vector3();
  toile.addEventListener('pointerdown', e => { prise = { x: e.clientX, y: e.clientY, b: but, t: performance.now() } });
  addEventListener('pointermove', e => { if (!prise) return; const d = (e.clientX - prise.x) / W; if (Math.abs(d) > .02) { but = Math.max(-1, Math.min(1, prise.b + d * 2.6)); bouge = 1; section.classList.add('conduit') } });
  const lache = e => { if (prise && e.type === 'pointerup' && Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 9 && performance.now() - prise.t < 450) { const r = toile.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2), C); const t = rc.intersectObjects(L.map(o => o.t), true)[0]; if (t && t.distance < 60) choisit(t.object.userData.id) } prise = null }; addEventListener('pointerup', lache); addEventListener('pointercancel', lache);
  const ajoute = id => { const o = L.find(o => o.id === id); if (o && !o.saut) o.saut = .001 };
  const avance = () => { const r = section.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) };
  const etiq = o => { cible.set(o.t.position.x, 3.3, o.t.position.z).project(C); return { id: o.id, x: (cible.x + 1) / 2 * W, y: (1 - cible.y) / 2 * H, d: C.position.z - o.t.position.z } };
  let ecart = 1.2, premier = true, temps = 0;
  const image = (dt) => {
    temps += dt; const but_v = avance(); v += (but_v - v) * (calme || premier ? 1 : 1 - Math.exp(-dt * 5)); premier = false; const z = -v * (LONG - 6), t = temps;
    { const p = L.find(o => o.z < z - 6) || { x: 1 }; ecart += ((p.x < 0 ? 1.5 : -1.3) - ecart) * (calme ? 1 : 1 - Math.exp(-dt * .9)) } barre += (but - barre) * (1 - Math.exp(-dt * 3)); const xb = barre * 3.1 + ecart * (1 - bouge * .5), vx = (xb - x) / Math.max(dt, .001); x = xb;
    const houle = .11 * Math.sin(t * 1.1) + .05 * Math.sin(t * 1.9 + 1); bateau.position.set(x, houle - .06, z); bateau.rotation.y = T.MathUtils.lerp(bateau.rotation.y, T.MathUtils.clamp(-vx * .09, -.5, .5) - .22, .08); coque.rotation.z = .085 + .03 * Math.sin(t * .9) - bateau.rotation.y * .12; coque.rotation.x = .025 * Math.sin(t * 1.3); sill.material.opacity = .75;
    L.forEach(o => { const k = t + o.i * 1.7; o.g.position.y = .12 * Math.sin(k * 1.2) - .1; o.g.rotation.set(.06 * Math.sin(k), .25 * Math.sin(k * .35), .07 * Math.sin(k * .8 + 1)); if (o.saut) { o.saut = Math.min(1, o.saut + dt / .85); const e = o.saut, q = e * e * (3 - 2 * e); o.t.position.set(o.x + (x - o.x) * q, Math.sin(e * Math.PI) * 5 + q * .6, o.z + (z + .8 - o.z) * q); o.t.scale.setScalar(1.05 * (1 - q * .93)); o.t.rotation.y = q * 6; if (e >= 1) { o.t.visible = false; o.fin = (o.fin || 0) + dt; if (o.fin > 1.6) { o.saut = 0; o.fin = 0; o.t.visible = true; o.t.position.set(o.x, 0, o.z); o.t.scale.setScalar(1.05); o.t.rotation.y = 0 } } } });
    oiseaux.forEach((m, i) => { const k = t * .32 + i * 1.6, f = Math.sin(t * (5.2 + i * .5) + i * 2) * (Math.sin(t * .6 + i) > -.2 ? .5 : .08); m.position.set(Math.sin(k) * (6 + i * 2.4) + (i ? 1 : 2.5), 7.6 + i * 1.5 + Math.sin(k * 1.7) * .9, z - 10 - i * 7 + Math.cos(k) * 5); m.rotation.set(0, Math.atan2(-Math.cos(k), 3) , -.35 * Math.cos(k)); m.ailes.forEach((a, s) => { const g = s ? 1 : -1; a.rotation.z = g * (.16 + f); a.bout.rotation.z = g * (-.22 + f * .55) }) });
    const fin = T.MathUtils.smoothstep(v, .86, 1), dep = 1 - T.MathUtils.smoothstep(v, 0, .1);
    C.position.set(x * .55 + (haut ? 1.1 : 3.2) + dep * -1.6 + fin * 2.5, (haut ? 5.0 : 4.0) + .12 * Math.sin(t * .7) - dep * 2.5 + fin * .8, z + (haut ? 18 : 15.5) - dep * 2); cible.set(x * .7 + (haut ? 0 : -2.6), (haut ? 4.1 : 3.6) + dep * .9 + fin * 1.4, z - 10); C.lookAt(cible);
    ciel.position.set(C.position.x, 0, C.position.z); ciel.material.uniforms.j.value = T.MathUtils.smoothstep(v, .1, .8); eau.position.set(0, 0, C.position.z - 300); dir.position.set(x - 26, 34, z + 14); dir.target.position.set(x, 0, z - 8); eau.material.uniforms.time.value = t; eau.material.uniforms.eye.value.setFromMatrixPosition(C.matrixWorld);
    R.render(S, C); suit(v, L.filter(o => !o.saut).map(etiq), H)
  };
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(section);
  if (calme) { const f = () => image(.016); f(); setTimeout(f, 300); addEventListener('scroll', () => vis && requestAnimationFrame(f), { passive: true }) }
  else { let lent = 0, nb = 0, cran = 0; R.setAnimationLoop(() => { const e = horloge.getDelta(), d = Math.min(.05, e); if (!vis || document.hidden || window.REPOS) return; image(d); // un téléphone qui peine : on allège l'image plutôt que de saccader
    if (e < .3) { lent += e; nb++ } if (nb > 45) { if (lent / nb > .027 && cran < 2) { cran++; R.setPixelRatio(R.getPixelRatio() * .75); R.setSize(W, H, false) } lent = nb = 0 } }) }
  return { ajoute, image, voile }
};
