// Le monde 37 : une goutte de verre glisse sur de grandes lettres et montre les produits.
import * as T from 'three';
import { calme, borne, socle } from './socle.js';
function verre(section, toile, { choisit, liste, pret }) {
  const m = socle(section, toile, { ombres: false }); if (!m) return;
  const U = { a: { value: null }, b: { value: null }, R: { value: new T.Vector2(1, 1) }, g: { value: [...Array(5)].map(() => new T.Vector3(0, 0, .1)) }, e: { value: 0 } };
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
varying vec2 u;uniform sampler2D a,b;uniform vec2 R;uniform vec3 g[5];uniform float e;
float ch(vec2 p){float s=0.;for(int i=0;i<5;i++){vec2 d=p-g[i].xy;s+=g[i].z*g[i].z/(dot(d,d)+1e-4);}return s;}
void main(){float mn=min(R.x,R.y);vec2 p=u*R/mn;float s=ch(p);vec3 fond=texture2D(a,u).rgb;
float w=.02;float dedans=smoothstep(1.-w,1.+w,s);
float z=sqrt(max(0.,1.-1./max(s,1.0001)));vec2 h=vec2(.004,0.);vec2 gr=vec2(ch(p+h.xy)-ch(p-h.xy),ch(p+h.yx)-ch(p-h.yx));vec2 n=-gr/(length(gr)+1e-3)*(1.-z);
vec2 k=n*.2*vec2(mn)/R;vec3 v;v.r=texture2D(b,u-k*.86).r;v.g=texture2D(b,u-k).g;v.b=texture2D(b,u-k*1.15).b;
float bord=pow(1.-z,3.);vec3 N=normalize(vec3(n,z+.12));float sp=pow(max(dot(N,normalize(vec3(-.5,.62,.6))),0.),70.)*1.1+pow(max(dot(N,normalize(vec3(.6,-.62,.42))),0.),22.)*.32;
v=v*(1.-bord*.24)+sp+bord*vec3(.1,.13,.2);float om=smoothstep(.45,1.,ch(p+vec2(.012,.045)))*(1.-dedans)*.2;
vec3 c=mix(fond*(1.-om),v,dedans);gl_FragColor=vec4(c,1.);}` })); q.frustumCulled = false; m.S.add(q);
  const imgs = Promise.all(liste.map(([id]) => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `f/${id}.webp` }))), COUL = ['#ff5a3c', '#ffd23f', '#2f8fe0', '#ff8fc0', '#28b487', '#ff9f43', '#7a5cff']; let W, H, L = [];
  const peins = async () => { const im = await imgs; await document.fonts?.load('700 80px Gloock').catch(() => 0); W = m.W; H = m.H; const d = Math.min(devicePixelRatio || 1, 2), haut = m.haut, n = haut ? liste.length : 5, y0 = haut ? 74 : 70, y1 = H - (haut ? 132 : 40), l = (y1 - y0) / n, x0 = haut ? 0 : W * .36; L = [];
    const cartes = [0, 1].map(c => { const k = document.createElement('canvas'); k.width = W * d; k.height = H * d; const g = k.getContext('2d'); g.scale(d, d); g.fillStyle = c ? '#fff' : '#f4f1ea'; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { const [id, nom] = liste[i], y = y0 + i * l, w = W - x0; if (c) { g.fillStyle = COUL[i % 7]; g.fillRect(x0, i ? y : 0, w, i ? l + (i === n - 1 ? H : 1) : y + l); const s = Math.min(l * 1.42, w * .5), nb = Math.ceil(w / (s * .8)) + 1; for (let j = 0; j < nb; j++) if (im[i]) { g.save(); g.translate(x0 + (j + (i % 2 ? .1 : .5)) * s * .82, y + l / 2); g.rotate((j % 2 ? -1 : 1) * .16); g.beginPath(); g.drawImage(im[i], -s / 2, -s / 2, s, s); g.restore() } } else { let t = l * 1.02; g.font = `400 ${t}px Gloock, Georgia, serif`; const lg = g.measureText(nom).width; t = Math.min(l * 1.22, t * (w - 30) / lg); g.font = `400 ${t}px Gloock, Georgia, serif`; g.fillStyle = '#15130f'; g.textBaseline = 'alphabetic'; const q = g.measureText(nom); g.fillText(nom, x0 + (haut ? 14 : 14), y + l / 2 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); L[i] = { id, y0: y, y1: y + l } } } const t = new T.CanvasTexture(k); t.minFilter = T.LinearFilter; t.generateMipmaps = false; return t }); U.a.value?.dispose(); U.b.value?.dispose(); [U.a.value, U.b.value] = cartes; pret() };
  const G = [.17, .1, .075, .055, .045].map((r, i) => ({ r, x: .5, y: .9, vx: 0, vy: 0, i })); let cx = .5, cy = 1, main = 0, bat = 0;
  const lieu = e => { const r = toile.getBoundingClientRect(), n = Math.min(m.W, m.H); return [(e.clientX - r.left) / n, (m.H - e.clientY + r.top) / n] };
  toile.addEventListener('pointerdown', e => { [cx, cy] = lieu(e); main = 3 }); toile.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') { [cx, cy] = lieu(e); main = 3 } });
  m.touche(e => { const y = e.clientY - toile.getBoundingClientRect().top, x = e.clientX, o = L.find(o => y >= o.y0 && y < o.y1); if (o && (m.haut || x > m.W * .36)) { bat = 1; choisit(o.id) } });
  m.lance((d, t) => { if (Math.abs(m.W - (W || 0)) > 1 || Math.abs(m.H - (H || 0)) > 1) { W = m.W; H = m.H; peins() } const n = Math.min(m.W, m.H), A = m.W / n, B = m.H / n; U.R.value.set(m.W, m.H); main -= d; if (main < 0) { cx = A * (m.haut ? .5 : .68) + Math.sin(t * .52) * A * (m.haut ? .3 : .22); cy = B * .54 + Math.sin(t * .37 + 1.4) * B * .27 } bat = Math.max(0, bat - d * 1.4);
    const s = calme ? 1 : 0; for (const o of G) { const a = t * (.7 + o.i * .23) + o.i * 1.9, l = o.i ? .13 + o.i * .035 : 0, X = cx + Math.cos(a) * l, Y = cy + Math.sin(a) * l, k = o.i ? 26 - o.i * 4 : 60; if (s) { o.x = X; o.y = Y } else { o.vx += (X - o.x) * k * d; o.vy += (Y - o.y) * k * d; const f = Math.pow(.004, d); o.vx *= f; o.vy *= f; o.x += o.vx * d * 6; o.y += o.vy * d * 6 } U.g.value[o.i].set(o.x, o.y, o.r * (m.haut ? 1.12 : 1) * (1 + Math.sin(bat * 18) * bat * .16)) } });
  return {}
}
window.Mondes = { 37: verre };
