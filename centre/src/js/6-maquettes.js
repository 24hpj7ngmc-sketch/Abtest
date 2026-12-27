// Les deux maquettes de points des packs, dans une boule de rayon 1 (27/12) : une liste de points [x, y, z, rouge, vert, bleu]. Elles sont
// posées une fois dans la carte graphique, qui les fait tourner seule (6-lumiere.js) ; sans sphère autour, à sa demande.
// une île qui flotte : l'herbe et sa colline, la roche dessous, la tour, les arbres, la cascade et quatre îlots
function formeIle(n) {
  const h = auHasard(7),
    P = [],
    sol = (x, z) => 0.05 + 0.2 * Math.exp(-((x + 0.18) ** 2 + (z + 0.16) ** 2) * 14) + 0.025 * Math.sin(x * 11) * Math.cos(z * 9),
    bord = a => 0.6 + 0.045 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7),
    A = Array.from({ length: 15 }, () => {
      const a = h() * 6.28,
        r = 0.24 + h() * 0.28;
      return [Math.cos(a) * r, Math.sin(a) * r, 0.09 + h() * 0.06];
    }),
    ILOTS = [[0.74, 0.12, 0.22], [-0.72, -0.1, 0.3], [0.2, 0.2, -0.78], [-0.3, -0.12, 0.74]];
  while (P.length < n) {
    const u = h(),
      a = h() * 6.2832;
    if (u < 0.27) {
      const r = Math.sqrt(h()) * bord(a),
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      P.push([x, sol(x, z), z, 0.25 + h() * 0.15, 0.85, 0.42]);
    } else if (u < 0.33) {
      const r = bord(a);
      P.push([Math.cos(a) * r, 0.045, Math.sin(a) * r, 0.9, 1, 0.75]);
    } else if (u < 0.58) {
      const v = Math.pow(h(), 0.8),
        r = bord(a) * Math.pow(1 - v, 0.62) * (0.9 + 0.12 * Math.sin(a * 9 + v * 8));
      P.push([Math.cos(a) * r, 0.03 - v * 0.62, Math.sin(a) * r, 0.62, 0.42 + v * 0.1, 0.95]);
    } else if (u < 0.74) {
      const [x, z, t] = A[(h() * A.length) | 0],
        v = h(),
        r = (1 - v) * t * 0.42;
      P.push([x + Math.cos(a) * r, sol(x, z) + 0.03 + v * t * 1.3, z + Math.sin(a) * r, 0.15, 0.95, 0.55]);
    } else if (u < 0.86) {
      // la tour sur la colline, son toit et ses créneaux
      const v = h(),
        toit = v > 0.72,
        r = toit ? 0.085 * (1 - (v - 0.72) / 0.28) : 0.055;
      P.push([-0.18 + Math.cos(a) * r, 0.23 + v * 0.42, -0.16 + Math.sin(a) * r, 1, toit ? 0.5 : 0.86, toit ? 0.75 : 0.6]);
    } else if (u < 0.91) {
      const v = h();
      P.push([0.5 + v * 0.05 + h() * 0.02, 0.05 - v * v * 0.6, 0.3 + (h() - 0.5) * 0.08, 0.6, 0.9, 1]);
    } else {
      const [x, y, z] = ILOTS[(h() * 4) | 0],
        haut = h() < 0.5,
        v = h(),
        r = 0.095 * (haut ? Math.sqrt(h()) : Math.sqrt(1 - v));
      P.push([x + Math.cos(a) * r, y - (haut ? 0 : v * 0.13), z + Math.sin(a) * r, haut ? 0.35 : 0.65, haut ? 0.95 : 0.45, haut ? 0.5 : 0.95]);
    }
  }
  return P;
}
// une ville : les immeubles et leurs fenêtres, les rues, la route du livreur et son repère
function formeVille(n) {
  const h = auHasard(7),
    P = [],
    B = [],
    pas = 0.17;
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const x = i * pas,
        z = j * pas,
        d = Math.hypot(x, z);
      if (d > 0.72 || (i === 1 && j > -3) || (j === -2 && i < 2 && i > -4)) continue;
      B.push([x, z, 0.07 + 0.62 * Math.exp(-d * d * 8) * (0.45 + h()) + h() * 0.09]);
    }
  const R = [[-0.51, -0.34], [0.17, -0.34], [0.17, 0.66]];
  while (P.length < n) {
    const u = h();
    if (u < 0.7) {
      const [x, z, t] = B[(h() * B.length) | 0],
        c = 0.058,
        toit = h() < 0.2,
        // des étages réguliers : c'est ce qui fait lire des fenêtres
        y = toit ? t : Math.ceil(h() * (t / 0.034)) * 0.034,
        q = (Math.round(h() * 5) / 5) * 2 - 1,
        f = (h() * 4) | 0,
        v = h() < 0.22;
      if (y > t + 0.01) continue;
      const [dx, dz] = toit ? (h() < 0.5 ? [q, h() < 0.5 ? 1 : -1] : [h() < 0.5 ? 1 : -1, q]) : f < 2 ? [q, f ? 1 : -1] : [f > 2 ? 1 : -1, q];
      P.push([x + dx * c, y - 0.2, z + dz * c, v ? 1 : 0.35, v ? 0.82 : 0.72, v ? 0.45 : 1]);
    } else if (u < 0.82) {
      const l = (((h() * 10) | 0) - 4.5) * pas,
        m = Math.sqrt(Math.max(0, 0.6 - l * l)),
        v = (h() * 2 - 1) * m,
        w = h() < 0.5;
      P.push([w ? l : v, -0.2, w ? v : l, 0.2, 0.42, 0.85]);
    } else if (u < 0.92) {
      const v = h() * 1.68,
        a = v < 0.68;
      P.push([a ? R[0][0] + v : 0.17, -0.185 + h() * 0.012, a ? -0.34 : -0.34 + (v - 0.68), 1, 0.35, 0.38]);
    } else {
      // le repère, planté au bout de la route
      const a = h() * 6.2832,
        v = h(),
        g = v > 0.35,
        b = Math.acos(2 * h() - 1),
        r = g ? 0.095 * Math.sin(b) : (v / 0.35) * 0.07;
      P.push([0.17 + Math.cos(a) * r, g ? 0.12 + 0.095 * Math.cos(b) : -0.17 + (v / 0.35) * 0.23, 0.6 + Math.sin(a) * r, 1, 0.45, 0.48]);
    }
  }
  return P;
}
const N_FORME = 6400;
// chaque point garde deux places (l'île, la ville) : en changeant de pack, il va de l'une à l'autre
function nuageMaquettes() {
  const h = auHasard(11),
    I = formeIle(N_FORME),
    V = formeVille(N_FORME),
    D = [];
  for (let i = 0; i < N_FORME; i++) D.push(...I[i].slice(0, 3), ...V[i].slice(0, 3), ...I[i].slice(3), ...V[i].slice(3), h(), h());
  return new Float32Array(D);
}
const MAQ_V = `precision highp float;attribute vec3 b,c,cb,cc;attribute vec2 s;uniform vec2 res,cen;uniform float R,t,vo,k,ma,ra,re;varying vec4 co;
void main(){float g=smoothstep(0.,1.,clamp(k*1.55-s.y*.55,0.,1.)),z=sin(g*3.1416),v=smoothstep(0.,1.,clamp(ma*1.5-s.y*.5,0.,1.));
 vec3 p=mix(b,c,g);p*=1.+z*(.2+s.x*.5)+(1.-v)*(.8+s.x*2.2);float w=z*(1.6+s.y*2.)+(1.-v)*2.4;p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz;
 float ca=cos(ra),sa=sin(ra),ce=cos(re),se=sin(re);p=vec3(p.x*ca+p.z*sa,p.y,p.z*ca-p.x*sa);p=vec3(p.x,p.y*ce-p.z*se,p.z*ce+p.y*se);
 float f=3.8/(3.8-p.z),sc=step(.985,fract(s.x*7.+t*.17));
 gl_Position=vec4((cen+p.xy*R*f)/res*2.-1.,0.,1.);gl_PointSize=max(1.4,R*(.0145+sc*.012+vo*.004)*f);
 co=vec4(mix(mix(cb,cc,g),vec3(1.),sc*.7),v*mix(.16,.95,smoothstep(-.8,.7,p.z)));}`;
const MAQ_F = 'precision mediump float;varying vec4 co;void main(){float a=smoothstep(1.,.3,length(gl_PointCoord-.5)*2.)*co.a;gl_FragColor=vec4(co.rgb*a,a*.35);}';
