// Le bonhomme (28/12, « un petit bonhomme en 3D… qui contrôle le cerveau ») : Synapse lui-même, à la place du grand noyau. Son attitude est l'état réel
// de Claude : il réfléchit, tape le code, montre du doigt le fichier lu ou écrit (le faisceau part de sa main), fait signe quand une
// réponse est attendue, dort quand rien ne tourne. Une seule boule de 560 triangles, étirée dix-sept fois : presque rien pour le téléphone.
// Son repère : debout, haut de deux, z vers nous ; ses poses ne donnent que la place des mains, le bras suit tout seul.
const BON = { etat: 'repos', main: { px: 0, py: 0, f: 1, a: 1 }, v: null, geste: null, clin: 2, t: 0 };
const BON_V = `attribute vec3 n;uniform mat3 M,N;uniform vec3 A,B;uniform vec4 vue;uniform vec2 res,cen;uniform float q,H;varying vec3 vn,vl;
void main(){vec3 p=mix(A,B,step(0.,n.y))+M*n*mix(1.,q,step(0.,n.y));vn=N*n;vl=n;
 float x=p.x*vue.x+p.z*vue.y,z=p.z*vue.x-p.x*vue.y,y=p.y*vue.z-z*vue.w,Z=z*vue.z+p.y*vue.w;
 vec3 m=normalize(vn);float X=m.x*vue.x+m.z*vue.y,W=m.z*vue.x-m.x*vue.y;vn=vec3(X,m.y*vue.z-W*vue.w,W*vue.z+m.y*vue.w);
 float f=6./(6.-Z);gl_Position=vec4((cen+vec2(x,y)*H*f)/res*2.-1.,-Z*.3,1.);}`;
const BON_F = `precision highp float;varying vec3 vn,vl;uniform vec3 co,yc;uniform vec4 oe;uniform float ge,al,bo;
float el(vec2 p,vec2 r,float d){return smoothstep(d,-d,length(p/r)-1.);}
void main(){vec3 n=normalize(vn);float f=1.-max(n.z,0.),l=max(dot(n,normalize(vec3(-.45,.75,.6))),0.),s=pow(max(dot(n,normalize(vec3(-.3,.5,1.))),0.),40.);
 vec3 c=co*(.3+.62*l+.16*max(-n.y,0.))+vec3(.55,.7,1.)*pow(f,2.4)*.85+s*.35;
 // la tête : une vitre sombre, deux yeux, une bouche
 if(ge>.5&&ge<1.5&&vl.z>0.){vec2 v=vl.xy-vec2(0.,-.03);float w=smoothstep(1.03,.95,pow(abs(v.x)/.78,3.)+pow(abs(v.y)/.6,3.));
  vec3 g=vec3(.025,.04,.09)+vec3(.12,.18,.34)*pow(f,1.5)+s*.5+.05*smoothstep(.1,.5,v.y);
  vec2 e=vec2(abs(v.x-oe.x)-.29,v.y-oe.y-.04);e.y+=(1.-oe.z)*(e.x*e.x*7.-.03);
  float o=el(e,vec2(.1,max(.03,.17*oe.z)),.14),b=v.x-oe.x*.6,k=el(vec2(b,v.y+.29-(1.-min(1.,oe.w*5.))*b*b*4.-oe.y*.4),vec2(.1,.022+.11*oe.w),.25);
  g+=yc*(o+k*.8)+yc*.16*exp(-dot(e,e)*18.);c=mix(c,g,w);}
 if(ge>1.5)c=co*(.75+bo)+f*.3;
 float a=al*smoothstep(0.,.22,n.z);gl_FragColor=vec4(c*a,a*(ge>2.5?.2:1.));}`;
function allumerBonhomme(gl, prog) {
  const P = [],
    I = [],
    U = 20,
    V = 14;
  for (let j = 0; j <= V; j++)
    for (let i = 0; i <= U; i++) {
      const a = (i / U) * 6.28319,
        // l'équateur en double : c'est là que la boule s'étire
        b = (j / V - 0.5) * 3.14159 + (j < V / 2 ? -1e-4 : 1e-4);
      P.push(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a));
      if (i < U && j < V) I.push(j * (U + 1) + i, (j + 1) * (U + 1) + i, j * (U + 1) + i + 1, j * (U + 1) + i + 1, (j + 1) * (U + 1) + i, (j + 1) * (U + 1) + i + 1);
    }
  const p = prog(BON_V, BON_F, ['n']),
    s = gl.createBuffer(),
    t = gl.createBuffer();
  p.U = Object.fromEntries(['M', 'N', 'A', 'B', 'vue', 'res', 'cen', 'q', 'H', 'co', 'yc', 'oe', 'ge', 'al', 'bo'].map(n => [n, p.u(n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, s);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  return { p, s, t, n: I.length };
}
// ce que Claude fait vraiment, en ce moment
function attitude() {
  const s = sessionMoi(),
    f = s && champChantier(s, 'fiche');
  if (f && f.etat === 'attend') return 'attend';
  if (BON.geste && performance.now() - BON.geste.t < 2300) return 'montre';
  // au repos, il fait signe si un autre chantier attend une réponse
  if (!f || FINIS.includes(f.etat) || Date.now() - Date.parse(f.heure) > 12e5) return SPH.attend ? 'attend' : 'repos';
  return rythmeChantier(s) === 'Écrit le code' ? 'code' : 'pense';
}
// un faisceau part : il tend la main vers la bulle
const montrer = p => (BON.geste = { p, t: performance.now() });
// mains, tête (tourne, penche, roule), yeux (x, y, ouverts), bouche, clavier
function poseBonhomme(t, S) {
  const s = Math.sin,
    e = BON.etat,
    P = { d: [0.34, -0.42, 0.1], g: [-0.34, -0.42, 0.1], tete: [s(t * 0.4) * 0.12, 0, 0], yeux: [0, 0, 1], bouche: 0, clavier: 0, y: s(t * 1.3) * 0.035, buste: 0 };
  if (e === 'repos') {
    // assis dans le vide, il dort
    P.d = [0.17, -0.36, 0.3];
    P.g = [-0.17, -0.36, 0.3];
    P.tete = [s(t * 0.3) * 0.1, 0.3 + s(t * 0.8) * 0.05, 0.1];
    P.yeux = [0, -0.03, 0];
    P.y = s(t * 0.8) * 0.045;
    P.assis = 1;
  } else if (e === 'pense') {
    P.d = [0.13, -0.05 + s(t * 2.2) * 0.012, 0.47];
    P.g = [0.08, -0.27, 0.32];
    P.tete = [0.16 + s(t * 0.5) * 0.14, -0.13, 0.13 + s(t * 0.7) * 0.04];
    P.yeux = [0.09 + s(t * 0.55) * 0.07, 0.11, 0.92];
  } else if (e === 'code') {
    P.d = [0.17 + s(t * 7) * 0.05, -0.13 + Math.max(0, s(t * 19)) * 0.06, 0.46];
    P.g = [-0.17 + s(t * 6 + 2) * 0.05, -0.13 + Math.max(0, s(t * 17 + 2)) * 0.06, 0.46];
    P.tete = [s(t * 1.1) * 0.09, 0.2, 0];
    P.yeux = [s(t * 2.3) * 0.1, -0.08, 0.85];
    P.clavier = 1;
  } else if (e === 'montre') {
    // vers la bulle, dans son repère à lui (il a pu tourner)
    const p = BON.geste.p,
      dx = p.px - BON.cx,
      dy = p.py - BON.cy,
      l = Math.hypot(dx, dy) || 1,
      x = (dx / l) * Math.cos(S.ra),
      z = (dx / l) * Math.sin(S.ra) + 0.25,
      // à côté de sa tête, jamais caché derrière
      main = [(x < 0 ? -1 : 1) * Math.max(Math.abs(x) * 0.8, 0.62), -0.02 + (dy / l) * 0.6, Math.max(0.12, z * 0.6)];
    if (x >= 0) P.d = main;
    else P.g = main;
    P.tete = [Math.atan2(x, 1) * 0.8, (-dy / l) * 0.28, 0];
    P.yeux = [x * 0.12, (dy / l) * 0.1, 1.08];
    P.buste = x * 0.25;
  } else if (e === 'attend') {
    P.d = [0.52 + s(t * 7) * 0.13, 0.42, 0.16];
    P.g = [-0.31, -0.34, 0.1];
    P.tete = [-S.ra * 0.5, -0.03, s(t * 1.6) * 0.09];
    P.yeux = [0, 0.02, 1.1];
  }
  return P;
}
const tournerXYZ = ([a, b, c]) => {
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  // roule, penche, puis tourne ; en colonnes
  return [[ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc], [-ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc], [sa * cb, -sb, ca * cb]];
};
const vPlus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  vDans = (R, v) => [0, 1, 2].map(i => R[0][i] * v[0] + R[1][i] * v[1] + R[2][i] * v[2]);
// où tombe un point de lui à l'écran
function projeter(p, S) {
  const [cr, sr, ce, se] = BON.vue,
    x = p[0] * cr + p[2] * sr,
    z = p[2] * cr - p[0] * sr,
    f = 6 / (6 - (z * ce + p[1] * se));
  return [BON.cx + x * BON.H * f, BON.cy + (p[1] * ce - z * se) * BON.H * f];
}
function animerBonhomme(S, dt) {
  const N = LUM.noyaux[0],
    B = BON,
    t = (B.t += dt);
  B.etat = B.force || attitude();
  B.cx = N.px;
  B.cy = N.py;
  B.H = S.R * 0.36 * N.f;
  B.vue = [Math.cos(S.ra), Math.sin(S.ra), Math.cos(S.re * 0.7), Math.sin(S.re * 0.7)];
  const P = poseBonhomme(t, S),
    k = 1 - Math.exp(-dt * (B.etat === 'code' || B.etat === 'attend' ? 16 : 7));
  P.assis = P.assis || 0;
  if (!B.v) B.v = P;
  // d'une attitude à l'autre, il glisse
  for (const n in P) B.v[n] = Array.isArray(P[n]) ? P[n].map((x, i) => B.v[n][i] + (x - B.v[n][i]) * k) : B.v[n] + (P[n] - B.v[n]) * k;
  if ((B.clin -= dt) < 0) B.clin = 2 + Math.random() * 3.5;
  const v = B.v,
    O = [0, v.y, 0],
    Rb = tournerXYZ([v.buste, 0, 0]),
    Rt = tournerXYZ([v.tete[0] + v.buste, v.tete[1], v.tete[2]]),
    cou = [0, 0.08 + v.y, 0],
    tete = p => vPlus(cou, vDans(Rt, p)),
    L = [],
    BLANC = [0.93, 0.95, 1],
    CORAIL = [0.98, 0.52, 0.38],
    boule = (c, s, R, co, ge = 0, o) => L.push({ A: c, B: c, q: 1, M: R.flatMap((x, i) => x.map(y => y * s[i])), N: R.flatMap((x, i) => x.map(y => y / s[i])), co, ge, ...o }),
    tige = (a, b, r1, r2, co, ge = 0) => {
      const d = vPlus(b, a, -1),
        l = Math.hypot(...d) || 1,
        y = d.map(x => x / l),
        u = Math.abs(y[2]) < 0.9 ? [y[1], -y[0], 0] : [0, y[2], -y[1]],
        m = Math.hypot(...u) || 1,
        x = u.map(w => w / m),
        z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]],
        R = [...x, ...y, ...z];
      L.push({ A: a, B: b, q: r2 / r1, M: R.map(w => w * r1), N: R, co, ge });
    },
    I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  tige(vPlus(O, [0, -0.36, 0]), vPlus(O, [0, -0.04, 0]), 0.245, 0.17, BLANC);
  // la petite lumière sur sa poitrine bat quand ça travaille
  boule(vPlus(O, vDans(Rb, [0, -0.17, 0.2])), [0.06, 0.06, 0.035], Rb, B.etat === 'attend' ? [1, 0.75, 0.15] : [0.45, 0.85, 1], 2, { bo: B.etat === 'repos' ? 0 : 0.35 + 0.35 * Math.sin(t * 4) });
  for (const c of [1, -1]) {
    const ep = vPlus(O, vDans(Rb, [0.2 * c, -0.06, 0])),
      vise = vPlus(O, c > 0 ? v.d : v.g),
      d = vPlus(vise, ep, -1),
      l = Math.hypot(...d),
      u = Math.min(l, 0.55) / (l || 1),
      main = vPlus(ep, d, u),
      // le coude tombe vers le bas et l'extérieur
      h = Math.sqrt(Math.max(0, 0.28 * 0.28 - (l * u) ** 2 / 4)),
      coude = vPlus(vPlus(ep, d, u / 2), [0.5 * c * h, -0.8 * h, -0.25 * h]);
    tige(ep, coude, 0.075, 0.062, BLANC);
    tige(coude, main, 0.062, 0.055, BLANC);
    boule(main, [0.088, 0.088, 0.088], I3, CORAIL);
    if (c > 0 === (v.d[0] > -v.g[0])) B.mainP = main;
    // les jambes : pendantes, ou assises quand il dort
    const hanche = vPlus(O, [0.11 * c, -0.45, 0]),
      pied = vPlus(O, [0.14 * c, -0.76 + v.assis * 0.24 + Math.sin(t * 1.3 + c) * 0.02, 0.03 + v.assis * 0.32 + Math.sin(t * 1.1 + c * 2) * 0.03]);
    tige(hanche, pied, 0.09, 0.075, BLANC);
    boule(vPlus(pied, [0, -0.05, 0.05]), [0.095, 0.07, 0.14], I3, CORAIL);
  }
  const ouvert = v.yeux[2] * (B.clin < 0.13 && B.etat !== 'repos' ? 0.08 : 1);
  boule(tete([0, 0.4, 0]), [0.49, 0.42, 0.42], Rt, BLANC, 1, { oe: [v.yeux[0], v.yeux[1], ouvert, Math.min(1, v.bouche)] });
  for (const c of [1, -1]) boule(tete([0.48 * c, 0.4, 0]), [0.07, 0.14, 0.14], Rt, CORAIL);
  tige(tete([0, 0.8, 0]), tete([0, 0.96, 0]), 0.024, 0.018, BLANC);
  boule(tete([0, 0.99, 0]), [0.065, 0.065, 0.065], I3, B.etat === 'attend' ? [1, 0.75, 0.15] : [1, 0.6, 0.45], 2, { bo: 0.2 + 0.5 * S.en });
  if (v.clavier > 0.03) boule(vPlus(O, [0, -0.24, 0.5]), [0.36, 0.014, 0.13], tournerXYZ([0, 0.35, 0]), [0.35, 0.75, 1], 3, { al: v.clavier * 0.75, bo: 0.2 });
  B.L = L;
  [B.main.px, B.main.py] = projeter(B.mainP, S);
  B.main.a = N.a;
  // il réfléchit : trois petits points montent de sa tête
  B.points = B.etat === 'pense' ? [0, 1, 2].map(i => [...projeter(tete([0.42 + i * 0.16, 0.86 + i * 0.13, 0]), S), 0.05 + i * 0.022, 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 - i * 0.8))]) : [];
}
function dessinerBonhomme(gl, b, c, S) {
  const { p, s, t, n } = b,
    U = p.U,
    a = LUM.noyaux[0].a;
  if (!BON.L || a < 0.03) return;
  gl.useProgram(p.p);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.bindBuffer(gl.ARRAY_BUFFER, s);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, t);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.uniform2f(U.res, c.width, c.height);
  gl.uniform2f(U.cen, BON.cx, BON.cy);
  gl.uniform4fv(U.vue, BON.vue);
  gl.uniform1f(U.H, BON.H);
  gl.uniform3fv(U.yc, BON.etat === 'attend' ? [1, 0.76, 0.2] : [0.6, 0.9, 1]);
  for (const x of BON.L) {
    gl.uniformMatrix3fv(U.M, false, x.M);
    gl.uniformMatrix3fv(U.N, false, x.N);
    gl.uniform3fv(U.A, x.A);
    gl.uniform3fv(U.B, x.B);
    gl.uniform1f(U.q, x.q);
    gl.uniform3fv(U.co, x.co);
    gl.uniform1f(U.ge, x.ge);
    gl.uniform1f(U.al, Math.min(1, a * 1.3) * (x.al || 1));
    gl.uniform1f(U.bo, x.bo || 0);
    if (x.oe) gl.uniform4fv(U.oe, x.oe);
    gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0);
  }
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
}
// le doigt est-il sur lui ? (x, y dans l'écran) ; le toucher ouvre son direct
function surBonhomme(x, y) {
  const c = $('#sphere canvas'),
    d = LUM.dpr;
  return !CC.pack && BON.H > 0 && Math.abs(BON.cx / d - x) < (BON.H * 0.6) / d && Math.abs((c.height - BON.cy) / d - y) < (BON.H * 1.05) / d;
}
