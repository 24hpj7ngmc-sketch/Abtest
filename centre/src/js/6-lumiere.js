// Ce que la carte graphique dessine derrière et entre les panneaux (27/12) : la pluie de signes, la sphère, ses anneaux, et les courants
// qui partent des chantiers actifs. Un seul contexte WebGL, deux dessins par image (un fond, un nuage de points) : rien à calculer pour le
// téléphone, tout est dans les deux programmes ci-dessous. La sphère garde ses points ; dans un pack, une partie d'eux se rassemble en
// maquette au milieu d'elle (l'île, la ville), puis reprend sa place.
const LUM = { gl: null, k: 1, de: 0, vers: 0, intro: 0, onde: 9, dpr: 0, lent: 0, vifJusqua: 0, coul: [0.2, 0.88, 0.5] };
const N_COQUE = 3400,
  N_FORME = 5200,
  N_ANNEAU = 420,
  N_COURANT = 80;
const FOND_V = 'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
const FOND_F = `precision highp float;
uniform vec2 res,cen;uniform float R,t,en,vo,on,dp,ma;uniform vec3 ac;uniform sampler2D sig;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float pluie(vec2 p,float T,float g){vec2 c=floor(p/T),f=fract(p/T);float a=h(vec2(c.x,g)),y=c.y+t*(3.+a*7.)+a*90.,L=26.+a*22.,q=fract(y/L),v=pow(q,5.);
 float s=floor(h(c+floor(t*(1.+a*2.))*.37)*32.);return texture2D(sig,vec2((s+f.x)/33.,1.-f.y)).a*v*(.35+.65*step(.45,a))+0.;}
void main(){
 vec2 p=gl_FragCoord.xy,d=(p-cen)/R;float r=length(d);
 vec3 c=vec3(.006,.016,.014)+ac*.055*exp(-r*.75);
 float loin=smoothstep(1.05,2.1,r);
 c+=ac*(pluie(p,15.*dp,1.)*.62+pluie(p+7.,9.*dp,2.)*.3)*loin;
 // le socle : des cercles de lumière posés sous elle
 vec2 b=vec2(d.x,(d.y+1.2)*4.6);float br=length(b),an=atan(b.y,b.x);
 float so=exp(-pow((br-.62)*34.,2.))+.6*exp(-pow((br-.98)*42.,2.))*step(.32,fract(an*3.82+t*.12))+.35*exp(-pow((br-1.3)*50.,2.))*step(.6,fract(an*9.55-t*.2));
 c+=ac*so*(.34+en*.3)*step(1.,r)+ac*.12*exp(-br*2.2)*smoothstep(-.9,-1.15,d.y);
 // la boule de verre : le bord brille, un nuage lent bouge dedans
 if(r<1.){float z=sqrt(1.-r*r),bord=pow(1.-z,2.6);vec2 u=d*2.2+vec2(t*.1,-t*.06);float f=n(u+n(u*1.7+t*.2)*1.6)*.65+n(u*3.1-t*.15)*.35;
  c=mix(c,vec3(.004,.02,.016),.75);
  c+=ac*(bord*(.5+en*.5+vo*.5)+pow(f,3.)*(.5+en*.35)*(1.-ma*.8)+exp(-r*r*7.)*(.13+vo*.6+en*.12)*(1.-ma*.6));
  c+=vec3(1.)*pow(max(0.,dot(vec3(d,z),normalize(vec3(-.55,.72,.62)))),38.)*.16;}
 c+=ac*exp(-abs(r-1.)*(r>1.?9.:26.))*(.24+en*.22);
 // une onde part d'elle à chaque nouvelle
 c+=ac*exp(-pow((r-1.-on*1.7)*7.,2.))*.4*max(0.,1.-on*.8);
 vec2 e=p/res-.5;c*=1.-dot(e,e)*.7;
 gl_FragColor=vec4(c+(h(p+t)-.5)*.012,1.);}`;
const PTS_V = `precision highp float;
attribute vec3 a,b,c,cb,cc;attribute vec4 s;
uniform vec2 res,cen;uniform float R,t,en,vo,on,dp,k,de,vers,ra,re,intro,ma;uniform vec3 ac;uniform vec4 pan[6];
varying vec4 co;varying float si;
vec3 ici(float i){return i<.5?a:i<1.5?b:c;}
vec3 cou(float i,vec3 x){return i<.5?x:i<1.5?cb:cc;}
void main(){
 vec3 p;float al=1.,ta=1.;si=-1.;vec3 x=ac;
 if(s.w>2.5){ // un courant : d'un panneau à la sphère
  vec4 q=pan[int(s.z)];float u=fract(s.x+t*(.16+q.w*.22)*(.7+s.y*.6)),e=u*u*(3.-2.*u);
  vec2 v=normalize(cen-q.xy),f=cen-v*R*.98,m=vec2(mix(q.x,f.x,.55),q.y);
  vec2 g=mix(mix(q.xy,m,e),mix(m,f,e),e);g.y+=sin(u*9.+s.y*6.28+t)*R*.035*sin(u*3.14)*(1.+s.y);
  gl_Position=vec4(g/res*2.-1.,0.,1.);
  si=s.y>.6?floor(fract(s.y*77.)*32.):-1.;
  gl_PointSize=(si<0.?2.6+s.y*2.4:9.)*dp;
  co=vec4(mix(ac,vec3(1.),u*u*.7),q.z*sin(u*3.14)*(si<0.?.95:.8)*intro);return;}
 if(s.w>1.5){ // un anneau, avec sa tête brillante
  float an=s.x*6.2832,r=1.22+s.z*.13+(s.y-.5)*.02;p=vec3(cos(an)*r,(s.y-.5)*.015,sin(an)*r);
  float i=s.z<.5?.5:s.z<1.5?-.85:1.25,ci=cos(i),sn=sin(i);p=vec3(p.x*ci-p.y*sn,p.x*sn+p.y*ci,p.z);
  float q=fract(s.x-t*(.05+s.z*.022)*(s.z>.5&&s.z<1.5?-1.:1.));if(s.z>.5&&s.z<1.5)q=1.-q;
  al=.26+pow(q,5.)*1.1;ta=.7+pow(q,14.)*1.7;x=mix(ac,vec3(1.),pow(q,20.));
 }else{
  float d=s.w>.5?s.y*.55:0.,g=smoothstep(0.,1.,clamp(k*1.55-d,0.,1.)),z=sin(g*3.1416);
  if(s.w>.5){p=mix(ici(de),ici(vers),g);p*=1.+z*(.25+s.x*.45);float w=z*(1.6+s.y*2.);p.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*p.xz;
   x=mix(cou(de,ac),cou(vers,ac),g);}
  else{p=a*(1.+z*.05);if(s.z>=0.)si=floor(mod(s.z+floor(t*.5+s.x*9.),32.));}
  p*=1.+vo*.05*sin(a.y*14.-t*9.)+en*.015;
  float ba=exp(-pow((a.y-sin(t*.8)*1.15)*9.,2.)),sc=step(.985,fract(s.x*7.+t*(.15+en*.35)));
  float fo=s.w*ma;
  al=mix(si<0.?.42:.8,.95,fo)+(ba*.8+sc)*(1.-fo)*.8;ta=mix(si<0.?.85+ba*.6+sc*1.1:4.3,.95,fo);
  // dans un pack, la coque s'efface pour laisser voir la maquette
  if(s.w<.5)al*=1.-ma*.72;else ta+=ma*.35;
  x=mix(x,vec3(.92,1.,.96),(1.-fo)*min(1.,ba*.5+sc*.8+(si<0.?0.:.18)));
 }
 // l'arrivée : les points viennent de loin
 float ar=1.-pow(1.-clamp(intro*1.5-s.y*.5,0.,1.),3.);p*=1.+(1.-ar)*(2.+s.x*5.);al*=ar;
 float A=ra*(s.w>1.5?.25:1.),ca=cos(A),sa=sin(A),ce=cos(re),se=sin(re);
 p=vec3(p.x*ca+p.z*sa,p.y,p.z*ca-p.x*sa);p=vec3(p.x,p.y*ce-p.z*se,p.z*ce+p.y*se);
 float f=3.8/(3.8-p.z);
 al*=mix(.13,1.,smoothstep(-.85,.75,p.z));
 gl_Position=vec4((cen+p.xy*R*f)/res*2.-1.,0.,1.);
 gl_PointSize=max(1.,ta*R*.0215*f);co=vec4(x,al);}`;
const PTS_F = `precision mediump float;varying vec4 co;varying float si;uniform sampler2D sig;
void main(){vec2 q=gl_PointCoord;float a;if(si<0.){float d=length(q-.5)*2.;a=smoothstep(1.,.25,d);}else a=texture2D(sig,vec2((si+q.x)/33.,q.y)).a;
gl_FragColor=vec4(co.rgb,co.a*a);}`;
// ---------------------------------------------------------------- les deux maquettes de points, dans une boule de rayon 1
const auHasard = (() => {
  let g = 7;
  return () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
})();
// une île qui flotte : l'herbe et sa colline, la roche dessous, la tour, les arbres, la cascade et quatre îlots
function formeIle(n) {
  const h = auHasard,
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
  const h = auHasard,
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
function nuagePoints() {
  const D = [],
    h = auHasard,
    n = N_COQUE + N_FORME,
    I = formeIle(N_FORME),
    V = formeVille(N_FORME);
  let f = 0;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      p = [Math.cos(a) * r, y, Math.sin(a) * r],
      forme = Math.floor(((i + 1) * N_FORME) / n) > f && f < N_FORME;
    if (forme) {
      D.push(...p, ...I[f].slice(0, 3), ...V[f].slice(0, 3), ...I[f].slice(3), ...V[f].slice(3), h(), h(), -1, 1);
      f++;
    } else D.push(...p, ...p, ...p, 0, 0, 0, 0, 0, 0, h(), h(), i % 7 ? -1 : (h() * 32) | 0, 0);
  }
  const vide = Array(15).fill(0);
  for (let k = 0; k < 3; k++) for (let i = 0; i < N_ANNEAU; i++) D.push(...vide, i / N_ANNEAU, h(), k, 2);
  for (let k = 0; k < 6; k++) for (let i = 0; i < N_COURANT; i++) D.push(...vide, h(), h(), k, 3);
  return new Float32Array(D);
}
// ---------------------------------------------------------------- la mise en place, refaite si le téléphone reprend la carte graphique
function allumerLumiere(c) {
  const gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = (v, f, A) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('lumière : ' + gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    A.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
      const x = gl.getActiveUniform(p, i).name.replace('[0]', '');
      u[x] = gl.getUniformLocation(p, x);
    }
    return { p, u };
  };
  const fond = prog(FOND_V, FOND_F, ['q']),
    pts = prog(PTS_V, PTS_F, ['a', 'b', 'c', 'cb', 'cc', 's']),
    tampon = d => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    },
    q = tampon(new Float32Array([-1, -1, 3, -1, -1, 3])),
    d = (LUM.nuage = LUM.nuage || nuagePoints()),
    n = tampon(d);
  // les signes, dessinés une fois dans une image
  const T = 32,
    im = cree('canvas'),
    x = im.getContext('2d');
  im.width = T * 33;
  im.height = T;
  x.font = '600 25px ui-monospace,Menlo,monospace';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#fff';
  [...SIGNES].forEach((s, i) => x.fillText(s, T * (i + 0.5), T * 0.54));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  return { gl, fond, pts, q, n, total: d.length / 19 };
}
// S : où elle est et comment elle va (6-sphere.js)
function dessinerLumiere(c, S) {
  if (!LUM.gl) {
    if (LUM.rate) return;
    if (!(LUM.gl = allumerLumiere(c))) return void (LUM.rate = true);
    if (!LUM.ecoute) {
      LUM.ecoute = true;
      c.addEventListener('webglcontextlost', e => (e.preventDefault(), (LUM.gl = null), (LUM.rate = true)));
      c.addEventListener('webglcontextrestored', () => (LUM.rate = false));
    }
  }
  const { gl, fond, pts, q, n, total } = LUM.gl;
  gl.viewport(0, 0, c.width, c.height);
  const poser = o => {
    gl.useProgram(o.p);
    for (const k in o.u) {
      const v = k === 'res' ? [c.width, c.height] : k === 'sig' ? null : S[k];
      if (v == null) continue;
      if (k === 'pan') gl.uniform4fv(o.u[k], v);
      else if (v.length === 2) gl.uniform2fv(o.u[k], v);
      else if (v.length === 3) gl.uniform3fv(o.u[k], v);
      else gl.uniform1f(o.u[k], v);
    }
  };
  gl.disable(gl.BLEND);
  poser(fond);
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  for (let i = 1; i < 6; i++) gl.disableVertexAttribArray(i);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  poser(pts);
  gl.bindBuffer(gl.ARRAY_BUFFER, n);
  [3, 3, 3, 3, 3, 4].forEach((l, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, l, gl.FLOAT, false, 76, i * 12);
  });
  gl.drawArrays(gl.POINTS, 0, total);
}
