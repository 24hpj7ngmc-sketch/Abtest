// Synapse (28/12, « une espèce d'être gazeux ») : un petit esprit de gaz lumineux au milieu du cerveau. Son attitude est l'état réel de Claude : il
// réfléchit, tape le code, dirige à la baguette chaque lecture et chaque écriture, fait signe quand une réponse est attendue, dort quand
// rien ne tourne. Tout le gaz est calculé par la carte graphique dans un seul petit carré, à sa taille : rien d'autre n'est redessiné.
// Autour de lui, un vide (ecarter) : ni bulle, ni fil, ni nom ne le traverse, quel que soit l'angle ou le zoom.
const BON = { etat: 'repos', H: 0, vide: 0, main: { px: 0, py: 0, f: 1, a: 1 }, v: null, clin: 2, t: 0, traine: 0, points: [], bat: null };
const GAZ_F = `precision highp float;uniform vec2 cen;uniform float H,t,al,cl,tr,vif,ty,ye;uniform vec4 te,ma,oe;uniform vec3 co,ba,fe,gc;uniform vec4 go;uniform float bo;uniform vec2 ro;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float n(vec2 p){return b(p)*.6+b(p*2.1+7.)*.4;}
float u(float a,float c,float k){float q=clamp(.5+.5*(c-a)/k,0.,1.);return mix(c,a,q)-k*q*(1.-q);}
// un bras, une queue : un trait qui change d'épaisseur
float s(vec2 p,vec2 a,vec2 c,float r,float e){vec2 d=c-a;float q=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*q)-mix(r,e,q);}
float el(vec2 p,vec2 r,float d){return smoothstep(d,-d,length(p/r)-1.);}
void main(){vec2 p=(gl_FragCoord.xy-cen)/H;p=vec2(ro.x*p.x+ro.y*p.y,ro.x*p.y-ro.y*p.x);p*=vec2(1.+fe.z*.7,1.-fe.z*.8);vec2 m=vec2(n(p*2.3+vec2(t*.13,-t*.55)),n(p*2.3+vec2(9.-t*.1,-t*.45)))-.5;
 // le gaz ondule à peine en haut, s'effiloche en bas
 float bas=smoothstep(-.1,-1.15,p.y);vec2 w=p+m*(.13+.42*bas);
 float c=cos(te.z),i=sin(te.z);vec2 v=mat2(c,-i,i,c)*(p-te.xy),g=mat2(c,-i,i,c)*(w-te.xy);
 float d=(length(g/vec2(.5,.43))-1.)*.43,y=clamp((-.02-w.y)/1.1,0.,1.),x=w.x-te.x*(1.-y)*.4-tr*y*y-sin(t*1.7-y*4.5)*.13*y;
 float k=max(abs(x)-mix(.23,.015,pow(y,.8)),max(w.y-.1,-1.12-w.y));d=u(d,k,.16);
 d=u(d,min(s(w,vec2(.17,-.06),ma.xy,.085,.06),length(w-ma.xy)-.1),.09);
 d=u(d,min(s(w,vec2(-.17,-.06),ma.zw,.085,.06),length(w-ma.zw)-.1),.09);
 // le signe d'un chef, en vapeur, sur sa tête (6-chefs.js) : des oreilles, une casquette, une pousse, un bonnet, deux antennes, une mèche
 if(ty>.5){vec2 o=vec2(abs(g.x),g.y);float A;
  if(ty<1.5)A=s(o,vec2(.27,.24),vec2(.45,.62),.14,.015);
  else if(ty<2.5)A=min(s(g,vec2(-.24,.36),vec2(.22,.37),.13,.13),s(g,vec2(.2,.27),vec2(.76,.22),.075,.03));
  else if(ty<3.5)A=min(s(g,vec2(0.,.38),vec2(.03,.66),.05,.035),s(vec2(abs(g.x-.03),g.y),vec2(.04,.66),vec2(.33,.84),.1,.01));
  else if(ty<4.5)A=min(s(g,vec2(0.,.34),vec2(.1,.74),.25,.09),s(g,vec2(.1,.74),vec2(.34,.82),.09,.015));
  else if(ty<5.5)A=min(s(o,vec2(.13,.36),vec2(.27,.7),.035,.03),length(o-vec2(.29,.76))-.09);
  else A=s(g,vec2(0.,.4),vec2(.16,.66),.09,.015);
  d=u(d,A,.05);}
 // le feu du travail (Synapse seul) : une couronne de vapeur monte de sa tête
 else if(fe.x>.02){float F=fe.x,o1=sin(t*5.)*.07,o2=sin(t*6.3+2.)*.06;
  float A=min(s(g,vec2(0.,.3),vec2(o1,.38+.5*F),.2,.015),min(s(g,vec2(-.2,.24),vec2(-.3+o2,.3+.36*F),.15,.012),s(g,vec2(.2,.24),vec2(.3+o1,.3+.34*F),.15,.012)));
  d=u(d,A+m.y*.16*F+(1.-F)*.05,.09);}
 // la goutte qu'il envoie : la même matière que lui, à la couleur du projet, soudée tant qu'elle est proche
 float gd=9.;if(go.z>.004){gd=length(w-go.xy)-go.z;d=u(d,gd,go.w);}
 float gt=smoothstep(.22,-.02,gd)*.85;vec3 co2=mix(co,gc,gt);
 float q=n(p*4.2+m*2.+vec2(0.,-t*.8)),e=smoothstep(.07,-.13,d)*(1.-.75*bas*(1.-q)),r=exp(-pow((d+.035)*13.,2.)),a=exp(-max(d,0.)*6.5);
 vec3 z=co2*e*(.26+.62*q)+mix(co2,vec3(1.),.5)*r*(.34+.5*q)*(1.-.5*bas)+co2*a*(.12+.12*vif)*(1.-e);
 // son cœur : il se charge pendant l'élan, puis bat ; de fins filets de lumière tournent dedans
 if(fe.x+fe.y>.02){vec2 C=p-vec2(0.,-.2);float D=length(C),V=.5+.5*sin(atan(C.y,C.x)*3.+D*22.-t*7.);z+=mix(mix(co,gc,fe.y),vec3(1.),.35)*(exp(-D*D*(26.-14.*fe.y))*(.12*fe.x+.62*fe.y)+e*V*exp(-D*4.5)*.3*max(fe.x,fe.y))+co*a*(1.-e)*.3*(fe.x+fe.y);}
 // la lumière vient d'en haut à gauche, comme sur les bulles
 z+=vec3(.75,.85,1.)*e*.3*smoothstep(.75,0.,length(g-vec2(-.2,.2)));
 // le fichier : une bulle de verre, la même que celles de l'arbre
 float bi=0.;if(go.z>.004){vec2 N=(p-go.xy)/go.z;float L=length(N);bi=smoothstep(1.,.86,L);vec3 G=gc*(.34+.5*smoothstep(1.1,-.9,N.y-N.x)+.55*pow(min(L,1.),4.))+mix(gc,vec3(1.),.6)*.8*exp(-dot(N-vec2(.3,-.42),N-vec2(.3,-.42))*5.)+vec3(1.)*exp(-dot(N-vec2(-.36,.42),N-vec2(-.36,.42))*26.);z=mix(z,G,bi)+gc*exp(-max(L-1.,0.)*3.4)*(1.-bi)*.55;}
 // deux yeux, une bouche ; fermés, ils font deux petits arcs
 vec2 E=vec2(abs(v.x-oe.x)-.18*mix(1.,ye,.35),v.y-oe.y)/ye;E.y+=(1.-oe.z)*(E.x*E.x*7.-.02);
 float o=el(E,vec2(.074,max(.026,.13*oe.z)),.2),f=v.x-oe.x*1.1,M=el(vec2(f,v.y-oe.y*.5+.2-f*f*4.),mix(vec2(.07,.02),vec2(.055,.065),bo),.3);
 z=mix(z,vec3(.02,.05,.13),.62*el(E,vec2(.13,.07+.13*oe.z),.45)*e);z+=vec3(1.)*(o+M*.75);
 // sa baguette de chef d'orchestre : un trait de lumière au bout de la main
 if(ba.z>.01){float B=s(p,ma.xy,ma.xy+ba.xy,.02,.007);z+=ba.z*(vec3(1.,.98,.92)*smoothstep(.022,-.004,B)+mix(co,vec3(1.),.5)*exp(-max(B,0.)*20.)*.4+vec3(1.,.93,.78)*exp(-length(p-ma.xy-ba.xy)*15.)*.9);}
 // le code qu'il tape : une nappe de lumière sous ses mains
 z+=vec3(.35,.85,1.)*cl*exp(-abs(p.y+.37+m.y*.05)*34.)*smoothstep(.5,.1,abs(p.x))*(.55+.45*sin(p.x*46.+t*14.));
 float l=ty>.5?smoothstep(1.62,1.45,length(p)):smoothstep(1.95,1.5,length(p));gl_FragColor=vec4(z*al*l,max(bi,min(.9,e*.8+o))*al*l);}`;
function allumerBonhomme(gl, prog) {
  const p = prog(FOND_V, GAZ_F, ['q']);
  p.U = Object.fromEntries(['cen', 'H', 't', 'al', 'cl', 'tr', 'vif', 'te', 'ma', 'oe', 'co', 'ty', 'ye', 'ba', 'fe', 'go', 'gc', 'bo', 'ro'].map(n => [n, p.u(n)]));
  return p;
}
// ce que Claude fait vraiment, en ce moment
function attitude() {
  const s = sessionMoi(),
    f = s && champChantier(s, 'fiche');
  if (f && f.etat === 'attend') return 'attend';
  if ((BON.bat && performance.now() - BON.bat.t < 1500) || BON.envoi) return 'dirige';
  // au repos, il fait signe si un autre chantier attend une réponse
  // un autre chantier travaille : il est debout et le mène, même entre deux fichiers (30/12, « mon Synapse, il bouge pas »)
  if (!f || FINIS.includes(f.etat) || Date.now() - Date.parse(f.heure) > 12e5) return SPH.attend ? 'attend' : ARB.projets.some(p => p.etat === 'travaille' || p.etat === 'sent') ? 'veille' : 'repos';
  return rythmeChantier(s) === 'Écrit le code' ? 'code' : 'pense';
}
// chef d'orchestre (29/12, « à chaque veine qui traverse, on les voit bouger ») : chaque éclair qui entre dans un vaisseau est un temps de la mesure. La baguette
// frappe (en bas, dedans, dehors, en haut), l'autre main montre le vaisseau, la tête et le corps suivent. Sans vraie lecture ni écriture, pas de mesure.
const MESURE = [[0.46, -0.22], [0.14, 0.3], [0.88, 0.2], [0.62, 0.9]];
function dirige(P, qui, x, y) {
  const b = qui.bat,
    age = (performance.now() - b.t) / 1000,
    f = Math.exp(-age * 5),
    A = MESURE[b.n % 4],
    B = MESURE[(b.n + 1) % 4],
    k = Math.min(1, Math.max(0, (age - 0.09) / 0.5)),
    l = Math.hypot(b.p.px - x, b.p.py - y) || 1,
    dx = (b.p.px - x) / l,
    dy = (b.p.py - y) / l,
    // un vaisseau à sa droite : c'est la baguette qui le montre
    v = Math.max(0, dx) * 0.4;
  P.d = [0, 1].map(i => (A[i] + (B[i] - A[i]) * k * k * (3 - 2 * k) * 0.5) * (1 - v) + [dx * 0.95, dy * 0.85][i] * v);
  P.g = dx < -0.2 ? [Math.min(-0.55, dx * 0.98), dy * 0.85] : [-0.6, 0.12 + (b.n % 2) * 0.34 - f * 0.3];
  P.tete = [dx * 0.08, 0.45 - f * 0.06, -dx * 0.12 + (b.n % 2 ? 1 : -1) * 0.1 * f];
  P.yeux = [dx * 0.12, dy * 0.09, 1.15];
  P.y = 0.1 - f * 0.16;
  P.baton = 1;
}
// la baguette suit la main, un peu en retard ; sa pointe laisse un ruban de lumière
function baguette(gl, U, qui, x, y, H, r) {
  const v = qui.v,
    l = Math.hypot(v.d[0], v.d[1] + 0.35) || 1,
    bx = (v.d[0] / l) * 0.3 + 0.08,
    by = ((v.d[1] + 0.35) / l) * 0.3 + 0.2;
  gl.uniform3f(U.ba, bx, by, v.baton);
  const R = (qui.ruban = (qui.ruban || []).filter(q => performance.now() - q[2] < 420));
  if (v.baton > 0.4) R.push([x + (v.d[0] + bx) * H, y + (v.d[1] + by) * H, performance.now(), r]);
}
function dessinerBaguettes(S, som) {
  for (const q of [BON, ...ARB.projets]) {
    const R = q.ruban || [];
    for (let i = 1; i < R.length; i++) {
      const [x, y, , r] = R[i],
        [X, Y] = R[i - 1],
        n = Math.min(8, Math.ceil(Math.hypot(x - X, y - Y) / Math.max(1, r)));
      for (let j = 0; j < n; j++) {
        const k = Math.max(0, 1 - (performance.now() - R[i][2]) / 420);
        som(X + ((x - X) * j) / n, Y + ((y - Y) * j) / n, r * (1.2 + 2.6 * k), 3, q === BON ? [0.62, 0.78, 1] : q.c, k * k * 0.42);
      }
    }
  }
}
// mains (x, y, dans sa taille), tête (x, y, penchée), yeux (x, y, ouverts), clavier, sa hauteur
function poseBonhomme(t, S) {
  const s = Math.sin,
    e = BON.etat,
    // il suit un peu le cerveau qui tourne, mais nous montre toujours son visage
    r = Math.sin(S.ra) * 0.1,
    P = { d: [0.4, -0.36 + s(t * 1.1) * 0.04], g: [-0.4, -0.36 + s(t * 1.1 + 1) * 0.04], tete: [r * 0.4, 0.44, s(t * 0.5) * 0.05], yeux: [r, 0.02, 1], clavier: 0, baton: 0, bouche: 0, y: s(t * 1.3) * 0.05 };
  if (e === 'repos') {
    // rien ne tourne : il ne dort pas pour autant. Il se balance, et son regard passe d'un chef à l'autre ; parfois il ferme les yeux, le temps d'un soupir
    const L = ARB.projets,
      q = L[Math.floor(t / 4.3) % (L.length || 1)] || { px: BON.cx, py: BON.cy + 1 },
      l = Math.hypot(q.px - BON.cx, q.py - BON.cy) || 1,
      vx = (q.px - BON.cx) / l,
      doux = s(t * 0.21) > 0.86;
    P.d = [0.36 + s(t * 0.9) * 0.07, -0.3 + s(t * 1.1) * 0.07];
    P.g = [-0.36 + s(t * 0.9) * 0.07, -0.3 + s(t * 1.1 + 1.4) * 0.07];
    P.tete = [vx * 0.07 + s(t * 0.9) * 0.05, 0.42 + s(t * 0.8) * 0.03, -vx * 0.07 + s(t * 0.9 + 0.6) * 0.07];
    P.yeux = [vx * 0.1, ((q.py - BON.cy) / l) * 0.06, doux ? 0 : 0.92];
    P.y = s(t * 0.8) * 0.09;
  } else if (e === 'veille') {
    // quelqu'un travaille : il le regarde, et bat doucement la mesure pour lui
    const q = ARB.projets.find(p => p.etat === 'travaille') || ARB.projets.find(p => p.etat === 'sent') || { px: BON.cx + 1, py: BON.cy },
      l = Math.hypot(q.px - BON.cx, q.py - BON.cy) || 1,
      vx = (q.px - BON.cx) / l,
      vy = (q.py - BON.cy) / l;
    P.d = [0.56 + s(t * 2.1) * 0.2, 0.2 + Math.abs(s(t * 2.1)) * 0.26];
    P.g = [-0.42 + s(t * 1.05) * 0.08, -0.06 + s(t * 2.1 + 1) * 0.1];
    P.tete = [vx * 0.08 + s(t * 1.05) * 0.03, 0.44 + Math.abs(s(t * 2.1)) * 0.02, s(t * 1.05) * 0.09];
    P.yeux = [vx * 0.11, vy * 0.07, 1.05];
    P.baton = 0.85;
    P.y = Math.abs(s(t * 2.1)) * 0.07;
  } else if (e === 'pense') {
    P.d = [0.2, 0.02 + s(t * 2.2) * 0.015];
    P.g = [-0.05, -0.32];
    P.tete = [0.02, 0.45, -0.1 + s(t * 0.7) * 0.05];
    P.yeux = [0.08 + s(t * 0.55) * 0.05, 0.09, 0.95];
  } else if (e === 'code') {
    P.d = [0.23 + s(t * 7) * 0.05, -0.27 + Math.max(0, s(t * 19)) * 0.07];
    P.g = [-0.23 + s(t * 6 + 2) * 0.05, -0.27 + Math.max(0, s(t * 17 + 2)) * 0.07];
    P.tete = [s(t * 1.1) * 0.03, 0.41, s(t * 1.1) * 0.04];
    P.yeux = [s(t * 2.3) * 0.07, -0.06, 0.8];
    P.clavier = 1;
  } else if (e === 'dirige') {
    if (BON.envoi) poseEnvoi(P);
    else if (BON.bat) dirige(P, BON, BON.cx, BON.cy);
    if (BON.charge) {
      // l'élan : les mains ramassent la lumière contre son cœur, les yeux fermés
      P.d = [0.26, -0.12];
      P.g = [-0.26, -0.12];
      P.tete = [0, 0.37, 0];
      P.yeux = [0, -0.05, 0.1];
      P.y = -0.08;
    }
  } else if (e === 'attend') {
    P.d = [0.62 + s(t * 7) * 0.12, 0.5];
    P.tete = [0, 0.45, s(t * 1.6) * 0.08];
    P.yeux = [0, 0.03, 1.15];
  }
  // il écoute celui qui lui parle, et répond d'un geste (6-vie.js)
  if (PAROLE.aQui === null && PAROLE.qui && (e === 'repos' || e === 'veille' || e === 'pense')) {
    const q = PAROLE.qui,
      l = Math.hypot(q.px - BON.cx, q.py - BON.cy) || 1;
    P.yeux = [((q.px - BON.cx) / l) * 0.11, ((q.py - BON.cy) / l) * 0.07, 1];
  }
  if (e !== 'dirige') jouerGeste(BON, P);
  if (BON.jeu) BON.jeu(P);
  return P;
}
function animerBonhomme(S, dt) {
  const B = BON,
    t = (B.t += dt),
    [cx, cy] = S.cen;
  if (!isFinite(B.cx + B.cy)) (B.cx = cx), (B.cy = cy);
  const avant = B.etat;
  B.etat = B.force || attitude();
  // pour les tests : ce qu'il fait
  if (B.etat !== avant) $('#sphere').dataset.synapse = B.etat;
  // à l'échelle du cerveau, posé au milieu : lui ne tourne pas autour, c'est tout le reste qui tourne
  animerSpectacle(dt);
  // il grandit avec le travail
  B.H = S.R * 0.235 * (1 + 0.17 * B.feu + 0.35 * Math.max(0, B.res)) * (1 + 0.34 * Math.max(B.grand || 0, B.vol ? B.vol.g * 0.7 : 0));
  // (en scène, il quitte sa place : 6-scenes.js)
  B.cx = cx + (B.vol ? B.vol.x : 0);
  const P = poseBonhomme(t, S),
    k = 1 - Math.exp(-dt * (B.etat === 'code' || B.etat === 'attend' || B.envoi ? 42 : B.jeu ? 13 : B.etat === 'dirige' ? 10 : 6));
  if (!B.v) B.v = P;
  // d'une attitude à l'autre, il glisse ; une valeur abîmée ne reste jamais (il perdrait son visage)
  const vers = (a, b) => (isFinite(b) ? (isFinite(a) ? a + (b - a) * k : b) : isFinite(a) ? a : 0);
  for (const n in P) B.v[n] = Array.isArray(P[n]) ? P[n].map((x, i) => vers(B.v[n][i], x)) : vers(B.v[n], P[n]);
  B.cy = cy + B.v.y * B.H + (B.vol ? B.vol.y : 0);
  if ((B.clin -= dt) < 0) B.clin = 2 + Math.random() * 3.5;
  // sa queue reste en arrière quand on fait tourner le cerveau
  B.traine += (Math.max(-0.7, Math.min(0.7, -SPH.va * 0.12)) - B.traine) * Math.min(1, dt * 4);
  const c = B.v.d[0] > -B.v.g[0] ? B.v.d : B.v.g;
  Object.assign(B.main, { px: B.cx + c[0] * B.H, py: B.cy + c[1] * B.H });
  // il réfléchit : trois bouffées montent de sa tête
  B.points = B.etat === 'pense' ? [0, 1, 2].map(i => ((k = (t * 0.32 + i / 3) % 1) => [B.cx + (0.34 + k * 0.3 + Math.sin(t * 1.3 + i * 2) * 0.05) * B.H, B.cy + (0.78 + k * 0.62) * B.H, (0.16 + k * 0.3) * B.H, Math.sin(k * 3.1416) * 0.75])()) : [];
}
// le vide autour de lui : r, le rayon de ce qui passe. Ce qui s'approche glisse sur le côté, sans saut
function ecarter(x, y, r) {
  const m = BON.vide + r,
    dx = x - BON.x0,
    dy = y - BON.y0,
    d = Math.hypot(dx, dy),
    L = m * 2.3;
  if (d >= L) return [x, y];
  const k = (m + d * (1 - m / L)) / (d || 1);
  return d < 0.01 ? [x, BON.y0 - m] : [BON.x0 + dx * k, BON.y0 + dy * k];
}
function dessinerBonhomme(gl, p, q, c, S) {
  const U = p.U,
    B = BON,
    v = B.v,
    r = Math.ceil(B.H * (1.5 + 0.55 * Math.min(1, B.feu * 1.6 + Math.abs(B.res) * 3)));
  if (!v) return;
  gl.useProgram(p.p);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(Math.floor(B.cx - r), Math.floor(B.cy - r), 2 * r, 2 * r);
  gl.bindBuffer(gl.ARRAY_BUFFER, q);
  gl.disableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(U.cen, B.cx, B.cy);
  gl.uniform1f(U.H, B.H);
  gl.uniform1f(U.ty, 0);
  gl.uniform1f(U.ye, 1);
  tourner(gl, U, B);
  gl.uniform3f(U.fe, B.feu, B.charge, B.res + (B.vol ? B.vol.w * 0.13 : 0));
  gl.uniform4f(U.go, ...B.go);
  gl.uniform3fv(U.gc, B.gc);
  gl.uniform1f(U.bo, v.bouche || 0);
  baguette(gl, U, B, B.cx, B.cy, B.H, 2.6 * S.dp);
  gl.uniform1f(U.t, B.t % 1000);
  gl.uniform1f(U.al, Math.min(1, S.vu * 1.2) * Math.min(1, S.t0));
  gl.uniform1f(U.cl, v.clavier);
  gl.uniform1f(U.tr, B.traine);
  gl.uniform1f(U.vif, (B.etat === 'repos' ? 0.35 : 0.5) * (1 + Math.sin(B.t * (B.etat === 'repos' ? 1.3 : 2.4))));
  gl.uniform4f(U.te, v.tete[0], v.tete[1], v.tete[2], 0);
  gl.uniform4f(U.ma, v.d[0], v.d[1], v.g[0], v.g[1]);
  gl.uniform4f(U.oe, v.yeux[0], v.yeux[1], v.yeux[2] * (B.clin < 0.13 ? 0.08 : 1), 0);
  // ambre quand on l'attend, plus sombre quand il dort
  const but = B.etat === 'attend' ? [1, 0.72, 0.3] : B.etat === 'repos' ? [0.45, 0.58, 0.94] : [0.5, 0.72, 1];
  B.co = (B.co || but).map((x, i) => x + (but[i] - x) * 0.08);
  gl.uniform3fv(U.co, B.co);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);
}
// couché dans le vol : tout son corps tourne
const tourner = (gl, U, q) => gl.uniform2f(U.ro, Math.cos(q.vol ? q.vol.ro : 0), Math.sin(q.vol ? q.vol.ro : 0));
// le doigt est-il sur lui ? (x, y dans l'écran) ; le toucher ouvre son direct
function surBonhomme(x, y) {
  const d = LUM.dpr;
  return !CC.pack && BON.H > 0 && Math.hypot(BON.x0 / d - x, ($('#sphere canvas').height - BON.y0) / d - y) < Math.max(24, (BON.vide * 0.95) / d);
}
// la place d'un nom, large de l, sous sa bulle (au-dessus si elle est au-dessus de lui) ; il s'écarte plutôt que de couvrir Synapse
function placeNom(p, l, H, dpr) {
  const x0 = BON.x0 / dpr,
    y0 = (H - BON.y0) / dpr,
    v = BON.vide / dpr,
    x = p.px / dpr - l / 2,
    y = (H - p.py) / dpr,
    haut = y < y0 - v * 0.55 && Math.abs(x + l / 2 - x0) < v + l / 2,
    Y = haut ? y - p.ry - 23 : y + p.ry;
  if (Y > y0 + v || Y + 23 < y0 - v || x > x0 + v * 0.8 || x + l < x0 - v * 0.8) return [x, Y];
  return [x + l / 2 < x0 ? x0 - v * 0.8 - l : x0 + v * 0.8, Y];
}
