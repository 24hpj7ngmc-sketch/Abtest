(()=>{

const MODELS={};
const SH=(()=>{
const {PAL,EL,TAU}=K;
const at=(b,o,fn)=>b.group({p:o.p||[0,0,0],r:o.r||[0,0,0],s:o.s===undefined?1:o.s},fn);
const flame=(b,o={})=>at(b,o,b=>{const E=EL.feu;   // touffe de flammes : langues effilées, du rouge sombre au jaune
  [[0,0,0,1,0],[.16,0,.05,.68,.5],[-.15,0,-.04,.6,-.6],[.02,0,-.16,.5,1.4],[-.03,0,.17,.46,2.2]].forEach((q,i)=>{
    b.add(K.cone(.14,.62,5),{p:[q[0],.31*q[3],q[2]],r:[.12*Math.sin(q[4]),q[4],.16*Math.cos(q[4]*2)],s:[q[3],q[3],q[3]],c:i?E.main:E.dark,c2:E.glow,ch:'g',jit:0});});
  b.add(K.ico(.13,0),{p:[0,.08,0],c:E.dark,ch:'g',jit:.08});});
const drop=(b,o={})=>at(b,o,b=>{const E=EL.eau;    // goutte d'eau et bulles, brillantes
  b.add(K.lathe([[0,0],[.17,.1],[.21,.24],[.15,.4],[.05,.55],[0,.64]],7),{c:E.main,c2:E.glow,ch:'s',flat:false,jit:0});
  b.add(K.sph(.07,6,4),{p:[.2,.34,.06],c:E.light,ch:'s',flat:false,jit:0}).add(K.sph(.05,6,4),{p:[-.17,.2,-.1],c:E.glow,ch:'s',flat:false,jit:0}).add(K.sph(.035,5,3),{p:[.06,.56,.16],c:E.glow,ch:'s',flat:false,jit:0});});
const leaf=(b,o={})=>at(b,o,b=>{const E=EL.bois,L=[[0,-.5],[.16,-.18],[.13,.2],[0,.5],[-.13,.2],[-.16,-.18]]; // pousse : trois feuilles et un bourgeon
  b.add(K.cyl(.025,.04,.3,5),{p:[0,.15,0],c:PAL.barkD});
  [[0,.42,0,.25,0,.75],[.5,.3,.2,-.5,2.1,.62],[-.45,.28,-.15,-.55,4.2,.58]].forEach((q,i)=>b.group({p:[0,.26,0],r:[0,q[4],0]},b=>b.add(K.prism(L,.03),{p:[0,.24*q[5],.2*q[5]],r:[-1.05+q[0]*.2,0,0],s:[q[5],1,q[5]],c:i===1?E.main:i?E.light:E.glow})));
  b.add(K.ico(.06,0),{p:[0,.33,0],c:E.glow,ch:'g',jit:0});});
const crystal=(b,o={})=>at(b,o,b=>{const E=EL.terre; // éclats de roche et gemme d'ambre
  [[0,0,0,1,0,0],[.17,0,.04,.62,.35,-.5],[-.16,0,.06,.55,-.3,.55],[.02,0,-.17,.48,-.5,-.1]].forEach((q,i)=>b.group({p:[q[0],0,q[2]],r:[q[4],i*1.3,q[5]]},b=>{
    b.add(K.cyl(.1*q[3],.13*q[3],.34*q[3],5),{p:[0,.17*q[3],0],c:i%2?PAL.stoneD:PAL.dirt,c2:E.main});b.add(K.cone(.1*q[3],.22*q[3],5),{p:[0,.45*q[3],0],c:E.main,c2:E.light});}));
  b.add(K.oct(.09),{p:[.08,.2,.14],s:[1,1.5,1],c:0xffb347,ch:'s',jit:0});});
const bolt=(b,o={})=>at(b,o,b=>{const E=EL.elec;     // éclair en zigzag et sa bobine
  const Z=[[-.02,0],[.16,.26],[.05,.27],[.2,.62],[-.1,.3],[.03,.29],[-.14,0]];
  b.add(K.prism(Z,.07),{p:[0,.07,.035],r:[-Math.PI/2,0,0],c:E.main,c2:E.glow,ch:'g',jit:0});
  b.add(K.torus(.1,.03,5,8),{p:[0,.05,0],r:[Math.PI/2,0,0],c:PAL.bronze,ch:'s'}).add(K.cyl(.05,.07,.1,6),{p:[0,.05,0],c:PAL.iron});});
const gust=(b,o={})=>at(b,o,b=>{const E=EL.vent;     // rafale : trois anneaux qui montent en se resserrant, et une pointe (V12.1, Zéphyr)
  [[.15,.1,-.3],[.11,.28,.25],[.07,.44,-.2]].forEach((q,i)=>b.add(K.torus(q[0],.024,5,10),{p:[0,q[1],0],r:[Math.PI/2+q[2],0,0],c:i===1?E.main:E.light,c2:E.glow,ch:'g',jit:0}));
  b.add(K.cone(.05,.16,5),{p:[0,.6,0],c:E.glow,ch:'g',jit:0});});
const MOTIF={feu:flame,eau:drop,bois:leaf,terre:crystal,elec:bolt,vent:gust};
const motif=(b,el,o)=>(MOTIF[el]||flame)(b,o);
const eye=(b,o={})=>{const r=o.r||.15;at(b,{p:o.p,r:o.rot},b=>{if(o.glow!==undefined){b.add(K.sph(r,7,5),{c:o.glow,ch:'g',flat:false,jit:0});return;}
  b.add(K.sph(r,7,5),{c:0xf6f3ea,ch:'g',flat:false,jit:0}).add(K.sph(r*.5,6,4),{p:[0,0,r*.8],s:[1,1,.5],c:o.iris===undefined?0x14181c:o.iris,ch:'g',flat:false,jit:0});});};
const bricks=(b,o)=>{const rows=o.rows||3,n=o.n||10,h=o.h||1.5,rh=h/rows,y0=o.y||0,tp=o.taper===undefined?1:o.taper,cols=o.c?[o.c]:[PAL.stone,PAL.stoneL,PAL.stoneD,PAL.stone];
  for(let k=0;k<rows;k++){const r=o.r*(1+(tp-1)*(k+.5)/rows),w=TAU*r/n*.96,d=o.d||.42;for(let i=0;i<n;i++){const a=(i+(k%2)*.5)/n*TAU,j=b.rnd();
      b.add(K.box(w,rh*.94,d,1,.9),{p:[Math.sin(a)*(r-d/2),y0+(k+.5)*rh,Math.cos(a)*(r-d/2)],r:[0,a,0],c:K.shade(cols[Math.floor(j*cols.length)%cols.length],.92+j*.16),jit:.03});}}};
const blockWall=(b,o)=>at(b,o,b=>{const rows=o.rows||3,cols=o.cols||4,rh=o.h/rows,cw=o.w/cols,pal=o.c?[o.c]:[PAL.stone,PAL.stoneL,PAL.stoneD];
  for(let k=0;k<rows;k++){const off=k%2?cw/2:0;for(let i=-1;i<cols;i++){let x0=-o.w/2+i*cw+off,x1=x0+cw;x0=Math.max(x0,-o.w/2);x1=Math.min(x1,o.w/2);if(x1-x0<.05)continue;const j=b.rnd();
      b.add(K.box((x1-x0)*.97,rh*.95,o.d*(.94+j*.08)),{p:[(x0+x1)/2,(k+.5)*rh,0],c:K.shade(pal[Math.floor(j*pal.length)%pal.length],.92+j*.16),jit:.03});}}});
const planks=(b,o)=>at(b,o,b=>{const n=o.n||4;for(let i=0;i<n;i++){const j=b.rnd(),c=K.shade(o.c||PAL.wood,.88+j*.24);
    if(o.vertical)b.add(K.box(o.w/n*.93,o.h,o.d),{p:[-o.w/2+(i+.5)*o.w/n,0,0],c,jit:.03});else b.add(K.box(o.w,o.h/n*.93,o.d),{p:[0,-o.h/2+(i+.5)*o.h/n,0],c,jit:.03});}});
const banner=(b,o={})=>at(b,o,b=>{const h=o.h||2,w=o.w||.55,l=o.l||.9,c=o.c||PAL.cloth;
  b.add(K.cyl(.035,.045,h,5),{p:[0,h/2,0],c:PAL.woodD}).add(K.oct(.07),{p:[0,h+.05,0],c:PAL.gold,ch:'s'});
  b.add(K.prism([[0,0],[w,0],[w,l*.8],[w/2,l],[0,l*.8]],.03),{p:[.03,h-.08,-.015],r:[Math.PI/2,0,0],c,c2:K.shade(c,.72)});
  b.add(K.box(w*.9,.05,.035),{p:[.03+w/2,h-.3,-.025],c:PAL.gold,ch:'s'});});
const gem=(b,o={})=>at(b,o,b=>b.add(K.oct(.5),{s:[1,1.45,1],c:o.c===undefined?PAL.crystal:o.c,c2:0xffffff,ch:'s',jit:.1}));
return{at,flame,drop,leaf,crystal,bolt,motif,eye,bricks,blockWall,planks,banner,gem};
})();
{
const {PAL,TAU}=K,PI=Math.PI,mix=K.mix,shade=K.shade,sin=Math.sin,cos=Math.cos;
const mesh=(F,o={})=>{const v=[];for(let f of F){if(o.from){const a=f[0],b=f[1],c=f[2],q=o.from,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      if((uy*vz-uz*vy)*(a[0]-q[0])+(uz*vx-ux*vz)*(a[1]-q[1])+(ux*vy-uy*vx)*(a[2]-q[2])<0)f=f.slice().reverse();}
    for(const x of K.face(f,o).v)v.push(x);}return{v,n:null};};
const loft=(R,o={})=>{const F=[];for(let k=0;k<R.length-1;k++){const L=R[k],U=R[k+1],n=Math.max(L.length,U.length),m=o.open?n-1:n;for(let i=0;i<m;i++){const j=(i+1)%n;
      if(U.length===1)F.push([U[0],L[i],L[j]]);else if(L.length===1)F.push([U[i],L[0],U[j]]);else F.push([U[i],L[i],L[j]],[U[i],L[j],U[j]]);}}
  if(o.capT)F.push(R[R.length-1]);if(o.capB)F.push(R[0].slice().reverse());return mesh(F,o);};
const pol=(a,r,y)=>[sin(a)*r,y,cos(a)*r];                                    // point autour de l'axe Y (a = 0 → +Z)
const lp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);                                // point entre deux points
const stem=(rnd,seg,L,o={})=>loft(L.map((q,k)=>{const R=[];for(let i=0;i<seg;i++){const a=k*.4+i/seg*TAU,r=q[1]*(1+(rnd()-.5)*(o.w===undefined?.14:o.w));R.push([(q[2]||0)+sin(a)*r,q[0],(q[3]||0)+cos(a)*r]);}return R;}),o);
const roots=(b,n,r,h,len,c,c2,o={})=>{for(let i=0;i<n;i++){const a=(o.a0||0)+(i+(b.rnd()-.5)*.5)/n*TAU,l=len*(.65+b.rnd()*.7),hh=h*(.7+b.rnd()*.6),d=o.w||.5,da=(b.rnd()-.5)*.5,
    T=pol(a,r*.7,hh),M=pol(a+da*.4,r+l*.36,hh*.4),E=pol(a+da,r+l,-.07),BL=pol(a-d,r*1.02,-.05),BR=pol(a+d,r*1.02,-.05);
    b.add(mesh([[T,BL,M],[M,BL,E],[T,M,BR],[M,E,BR]],{from:pol(a,r+l*.3,-.3)}),{c,c2,jit:.07});}};
const tier=(rnd,n,R,h,dr,k,sh=0)=>{const A=[0,h,0],C=[0,h*.35,0],V=[],S=[],T=[],U=[];
  for(let i=0;i<2*n;i++){const tip=i%2===0,a=(i+(tip?(rnd()-.5)*.5:0))/(2*n)*TAU,r=tip?R*(.84+rnd()*.3):R*k*(.9+rnd()*.2);V.push(pol(a,r,tip?-dr*(.55+rnd()*.9):0));if(tip)S.push(pol(a,r*sh,h*.42));}
  for(let i=0;i<2*n;i++){const j=(i+1)%(2*n);U.push([C,V[j],V[i]]);if(!sh)T.push([A,V[i],V[j]]);}
  if(sh)for(let i=0;i<n;i++){const j=(i+1)%n,t0=V[2*i],va=V[2*i+1],t1=V[(2*i+2)%(2*n)];T.push([A,S[i],S[j]],[S[i],t0,va],[S[i],va,S[j]],[S[j],va,t1]);}
  return[mesh(T),mesh(U)];};
const blob=(seed,d=0,rough=.18,cut=-9,cap=true)=>{const v=(d==='o'?K.oct(1,1):K.ico(1,d)).v,rnd=K.rng(seed*31+7),m=K.trs([0,0,0],[rnd()*TAU,rnd()*TAU,rnd()*TAU]),P=[],F=[],C=[0,cut,0];
  for(let i=0;i<v.length;i+=3){const k=1+rough*K.hash3(Math.round(v[i]*1e3),Math.round(v[i+1]*1e3),Math.round(v[i+2]*1e3),seed),x=v[i]*k,y=v[i+1]*k,z=v[i+2]*k;
    P.push([m[0]*x+m[1]*y+m[2]*z,Math.max(cut,m[4]*x+m[5]*y+m[6]*z),m[8]*x+m[9]*y+m[10]*z]);}
  for(let i=0;i<P.length;i+=3){const T=[P[i],P[i+1],P[i+2]],lo=T.map(p=>p[1]<=cut);if(lo[0]&&lo[1]&&lo[2])continue;F.push(T);
    if(cap)for(let e=0;e<3;e++)if(lo[e]&&lo[(e+1)%3])F.push([T[(e+1)%3],T[e],C]);}
  return mesh(F);};
const stitch=(F,L,U,oL=0,oU=0)=>{const nL=L.length,nU=U.length;let i=0,j=0;while(i<nU||j<nL){const pu=(i+1+oU)/nU,pl=(j+1+oL)/nL;
    if(i>=nU||(j<nL&&pl<=pu)){F.push([U[i%nU],L[j%nL],L[(j+1)%nL]]);j++;}else{F.push([U[i%nU],L[j%nL],U[(i+1)%nU]]);i++;}}};
const puff=(seed,n1=5,n2=8,rough=.16,under=-.4,n3=0,fan=true)=>{const rnd=K.rng(seed*13+5),j=()=>1+(rnd()*2-1)*rough,A=rnd()*TAU,F=[],G=[],T=[(rnd()-.5)*.35,j(),(rnd()-.5)*.35],R1=[],R2=[],R3=[];
  for(let i=0;i<n1;i++)R1.push(pol(A+(i+(rnd()-.5)*.4)/n1*TAU,.68*j(),.66*j()));
  for(let i=0;i<n2;i++)R2.push(pol(A+(i-.5+(rnd()-.5)*.4)/n2*TAU,j(),(rnd()-.5)*.3));
  for(let i=0;i<n1;i++)F.push([T,R1[i],R1[(i+1)%n1]]);stitch(F,R2,R1,-.5,0);
  const B=[(rnd()-.5)*.2,under,(rnd()-.5)*.2];let L=R2;if(n3){for(let i=0;i<n3;i++)R3.push(pol(A+(i+(rnd()-.5)*.4)/n3*TAU,.62*j(),under*.62*j()));stitch(G,R3,R2,0,-.5);L=R3;}
  if(fan)for(let i=0;i<L.length;i++)G.push([B,L[(i+1)%L.length],L[i]]);
  return[mesh(F),mesh(G)];};
const hull=(V,noB)=>{const N=V.length,F=[],seen={},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){let n=cr(sub(V[j],V[i]),sub(V[k],V[i]));const l=Math.hypot(n[0],n[1],n[2]);if(l<1e-9)continue;n=n.map(x=>x/l);
    const d=dt(n,V[i]),on=[];let pos=0,neg=0;for(let q=0;q<N&&!(pos&&neg);q++){const e=dt(n,V[q])-d;if(e>1e-6)pos++;else if(e<-1e-6)neg++;else on.push(q);}
    if(pos&&neg)continue;if(pos)n=n.map(x=>-x);const key=on.join(',');if(seen[key])continue;seen[key]=1;if(noB&&n[1]<-.85)continue;
    const c=[0,0,0];for(const q of on)for(let a=0;a<3;a++)c[a]+=V[q][a]/on.length;const u=sub(V[on[0]],c),ul=Math.hypot(u[0],u[1],u[2]),ux=u.map(x=>x/ul),vx=cr(n,ux),ang=q=>Math.atan2(dt(sub(V[q],c),vx),dt(sub(V[q],c),ux)),P=on.slice().sort((p,q)=>ang(p)-ang(q)).map(q=>V[q]);
    for(let ch=true;ch&&P.length>3;){ch=false;for(let q=0;q<P.length;q++){const a=P[(q+P.length-1)%P.length],m=P[q],e=P[(q+1)%P.length];if(dt(cr(sub(m,a),sub(e,m)),n)<=1e-9){P.splice(q,1);ch=true;break;}}}   // sommets saillants seulement
    F.push(P);}
  return mesh(F);};
const cragPts=(seed,n,cuts=[],y0=-.5)=>{const rnd=K.rng(seed*17+3),V=[];
  for(let i=0;i<n;i++){const u=rnd()*2-1,a=rnd()*TAU,r=Math.sqrt(1-u*u),k=.84+rnd()*.3;let p=[cos(a)*r*k,u*k,sin(a)*r*k];
    for(const c of cuts){const l=Math.hypot(c[0],c[1],c[2]),e=(p[0]*c[0]+p[1]*c[1]+p[2]*c[2])/l-c[3];if(e>0)p=[p[0]-e*c[0]/l,p[1]-e*c[1]/l,p[2]-e*c[2]/l];}
    if(p[1]<y0)p[1]=y0;V.push(p);}
  return V;};
const crag=(seed,n,cuts,y0)=>hull(cragPts(seed,n,cuts,y0),true);
const tuft=(b,x,z,n,h,c,c2,sp=.5,y=-.03)=>{const F=[];for(let i=0;i<n;i++){const a=(i+b.rnd()*.7)/n*TAU,hh=h*(.55+.45*b.rnd()),l=hh*sp*(.4+b.rnd()),w=.02+.02*b.rnd(),r0=.02+.04*b.rnd(),sx=sin(a),cx=cos(a);
    F.push([[x+sx*r0+cx*w,y,z+cx*r0-sx*w],[x+sx*r0-cx*w,y,z+cx*r0+sx*w],[x+sx*(r0+l),y+hh,z+cx*(r0+l)]]);}
  b.add(mesh(F,{dbl:true}),{c,c2,jit:.14});};
const GRASS_D=mix(PAL.grass,PAL.leafD,.35),GRASS_L=mix(PAL.grassL,PAL.gold,.14);
const ROCK=shade(mix(PAL.stone,PAL.sand,.3),.86),ROCKD=mix(PAL.stoneD,PAL.dirt,.3),ROCKL=shade(mix(PAL.stone,PAL.sand,.38),.96),MOSS_D=mix(PAL.moss,PAL.leafD,.35),MOSS_L=mix(PAL.moss,PAL.leafL,.4);
const BARK=mix(PAL.bark,PAL.woodL,.5),BARKD=mix(PAL.barkD,PAL.bark,.75),PINE_D=mix(PAL.pineD,PAL.pine,.6),PINE_U=mix(PAL.pineL,PAL.bark,.4),PINE_UL=mix(PAL.pineL,PAL.leafL,.5);
const crown=(b,L,cD,cL,cU,o={})=>L.forEach((q,i)=>{const t=q[9]===undefined?.5:q[9],[top,und]=puff(q[6],q[7]||5,q[8]||8,o.rough===undefined?.16:o.rough,q[10]===undefined?-.4:q[10],q[11]||0),tr={r:[0,i*2.1,0],s:[q[3],q[4],q[5]]};
  b.group({p:[q[0],q[1],q[2]],r:[0,0,o.tilt||0]},b=>{b.add(top,Object.assign({c:shade(cD,.92+.16*t),c2:mix(mix(cD,cL,.55),cL,t),jit:o.jit||.11},tr));b.add(und,Object.assign({c:mix(cU,cD,.45),c2:cU,jit:.1},tr));});});
const pineTiers=(b,L,o={})=>{const N=L.length;L.forEach((q,i)=>{const t=N>1?i/(N-1):1,[top,und]=tier(b.rnd,q[4]||6,q[1],q[2],q[3],o.k||.6,o.sh||0),j=()=>(b.rnd()-.5)*.14,tr={p:[j(),q[0],j()],r:[j(),i*1.9,j()]};
    b.add(top,Object.assign({c:mix(PAL.pine,PAL.pineL,.45+.4*t),c2:mix(PINE_D,PAL.pine,.2+.8*t),jit:.12},tr));
    b.add(und,Object.assign({c:PINE_UL,c2:PINE_U,jit:.1},tr));});};
MODELS['nat.pin1']=()=>{const b=K.make(101);
  b.add(stem(b.rnd,5,[[-.06,.3],[.35,.2],[2.8,.16],[7.4,.05]]),{c:BARKD,c2:BARK});
  roots(b,4,.21,.5,.5,BARKD,BARK);
  pineTiers(b,[[2.75,1.75,1.75,.42,6],[3.75,1.55,1.65,.38,6],[4.75,1.3,1.55,.34,6],[5.7,1.05,1.45,.3,5],[6.6,.8,1.35,.26,5],[7.45,.55,1.1,.2,5]]);
  b.add(K.cone(.2,.95,4,{open:true}),{p:[0,8.52,0],c:PAL.pine,c2:PAL.pineL,jit:.1});   // flèche
  return b;};
MODELS['nat.pin2']=()=>{const b=K.make(102);
  b.add(stem(b.rnd,6,[[-.06,.46],[.4,.3],[2.6,.25],[5.4,.07]]),{c:BARKD,c2:BARK});
  roots(b,5,.31,.6,.7,BARKD,BARK);
  pineTiers(b,[[2.95,2.5,1.9,.7,7],[3.9,2.05,1.75,.6,7],[4.8,1.5,1.5,.5,6],[5.55,.9,1.15,.35,5]],{sh:.5,k:.74});
  return b;};
MODELS['nat.pin3']=()=>{const b=K.make(103);
  b.add(K.tube(K.curve([[0,-.1,0],[.28,1.3,.1],[-.2,2.7,0],[.3,4.1,-.15],[.75,5.2,-.1]],5),[.4,.3,.25,.22,.19,.15],5,{open:true}),{c:BARKD,c2:BARK,jit:.09});
  roots(b,4,.3,.65,.75,BARKD,BARK);
  b.add(K.tube([[.02,3.3,0],[-.9,4.15,.3],[-1.6,4.5,.45]],[.13,.1,.06],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[.45,4.5,-.1],[1.3,5.1,-.5],[1.9,5.4,-.6]],[.12,.09,.06],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[.75,5.2,-.1],[.95,6.2,.05],[.78,7.0,.1],[.95,7.7,.2]],[.14,.1,.06,0],4,{open:true}),{c:BARK,c2:PAL.boneD,jit:.08});
  b.add(K.tube([[.92,6.25,.05],[1.4,6.7,.3],[1.55,7.1,.35]],[.05,.035,0],3,{open:true}),{c:PAL.boneD,jit:.06});
  b.add(K.tube([[.2,2.75,.05],[.7,3.0,.75],[.9,3.45,1.15]],[.07,.045,0],3,{open:true}),{c:BARK,c2:PAL.boneD,jit:.06});     // branche morte basse
  crown(b,[[-1.65,4.45,.5,1.75,1.0,1.5,3,5,9,.4],[1.85,5.4,-.65,1.55,.95,1.35,5,5,9,.7],[.35,5.35,.05,1.5,1.05,1.4,8,5,9,1],[-.3,4.95,-1.2,1.15,.8,1.05,11,4,7,.2]],PINE_D,mix(PAL.pine,PAL.pineL,.75),PINE_UL);
  return b;};
const OAK_D=mix(PAL.leafD,PAL.leaf,.3),OAK_L=mix(PAL.leaf,PAL.leafL,.4),LEAF_U=mix(PAL.leafL,PAL.grassL,.3);
MODELS['nat.arbre1']=()=>{const b=K.make(111);
  b.add(stem(b.rnd,5,[[-.08,.66],[.4,.43],[1.4,.36,.03],[2.45,.33,.06,.03]]),{c:BARKD,c2:BARK,jit:.09});
  roots(b,5,.44,.7,.85,BARKD,BARK);
  b.add(K.tube([[0,2.2,0],[-1.05,3.2,.3],[-1.8,3.95,.5]],[.22,.15,.09],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[.08,2.3,0],[.9,3.4,-.5],[1.55,4.3,-.8]],[.2,.14,.09],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[.03,2.3,.05],[.25,3.5,.8],[.3,4.5,1.3]],[.19,.13,.08],4,{open:true}),{c:BARK,jit:.08});
  crown(b,[[.1,5.1,.05,2.25,2.0,2.1,21,6,10,1],[-2.0,3.95,.5,1.7,1.45,1.6,22,5,8,.45],[1.8,4.3,-.9,1.65,1.4,1.5,23,5,8,.6],[.4,4.15,1.7,1.5,1.35,1.4,24,5,8,.35],[-.75,4.4,-1.7,1.5,1.3,1.4,25,5,8,.5],[1.95,3.6,1.0,1.25,1.05,1.15,26,4,7,.15]],OAK_D,OAK_L,LEAF_U);
  return b;};
const frond=(L,w,up,dr,n=3,fold=.45)=>{const P=K.curve([[0,0,0],[0,up,L*.36],[0,up*.62,L*.74],[0,-dr,L]],n),R=[],U=[];
  for(let k=0;k<n;k++){const q=P[k],t=k/n,h=w*Math.pow(sin(PI*(.14+.86*t)),.7),a=[h,q[1]-h*fold,q[2]],c=[-h,q[1]-h*fold,q[2]];R.push([a,q,c]);U.push([c,a]);}
  R.push([P[n]]);U.push([P[n]]);return[loft(R,{open:true}),loft(U,{open:true})];};
MODELS['nat.arbre2']=()=>{const b=K.make(112),W=mix(PAL.bone,PAL.stoneL,.25),WD=mix(PAL.boneD,PAL.stone,.3),DK=mix(PAL.black,PAL.barkD,.5),
    L=[[-.08,.3,0,0],[.5,.17,.02,0],[2.4,.14,.12,.04],[4.4,.105,-.06,.0],[6.2,.07,.07,-.05],[7.5,.025,.02,0]],R=L.map(q=>[0,1,2,3,4].map(i=>[q[2]+sin(i/5*TAU)*q[1],q[0],q[3]+cos(i/5*TAU)*q[1]]));
  b.add(loft(R),{c:WD,c2:W,jit:.06});
  [[1,0,.35,.9],[1,2,.7,.7],[1,3,.2,.6],[2,1,.3,.8],[2,4,.62,.9],[3,0,.45,.8],[1,4,.12,.75]].forEach(q=>{const k=q[0],i=q[1],j=(i+1)%5,at=(u,v)=>{const pt=lp(lp(R[k][i],R[k][j],u),lp(R[k+1][i],R[k+1][j],u),v),ax=lp(L[k],L[k+1],v),d=Math.hypot(pt[0]-ax[2],pt[2]-ax[3]);
      return[pt[0]+(pt[0]-ax[2])/d*.012,pt[1],pt[2]+(pt[2]-ax[3])/d*.012];},w=q[3]*.42,h=.05+.04*q[3];
    b.add(mesh([[at(.5-w,q[2]),at(.5+w,q[2]-h*.3/1.5),at(.5+w*.1,q[2]+h)]],{from:[L[k][2],L[k][0]+1,L[k][3]]}),{c:DK,jit:0});});
  roots(b,3,.17,.32,.4,WD,W);
  [[.1,3.9,.03,-.95,4.5,-.35],[.0,3.4,0,.95,4.1,.5],[-.03,5.0,0,-.75,5.7,.3],[.03,4.3,.02,.1,4.85,.95]].forEach(q=>b.add(K.tube([[q[0],q[1],q[2]],[q[3],q[4],q[5]]],[.05,.025],3,{open:true}),{c:mix(DK,PAL.bark,.5),jit:.05}));
  crown(b,[[.02,6.55,0,.95,1.4,.95,31,5,8,1,-.55],[-.85,5.6,.3,.95,1.15,.9,32,5,8,.7,-.6,4],[.95,5.35,-.3,1.0,1.2,.9,33,5,8,.8,-.6,4],[-1.0,4.4,-.4,.9,1.05,.85,34,4,7,.35,-.7,4],[1.0,4.0,.5,.9,1.0,.85,35,4,7,.3,-.7,4],[.1,4.75,1.0,.8,.95,.75,36,4,7,.5,-.7,4]],
    mix(PAL.leaf,PAL.grassL,.45),mix(PAL.leafL,PAL.grassL,.3),mix(PAL.leafL,PAL.gold,.12),{jit:.12});
  return b;};
MODELS['nat.arbre3']=()=>{const b=K.make(113),G=mix(PAL.leaf,PAL.moss,.35);
  b.add(K.tube(K.curve([[0,-.1,0],[.22,1.0,.02],[.85,2.0,.08],[1.75,2.75,.1],[2.7,3.2,.02]],5),[.4,.3,.26,.22,.18,.13],5,{open:true}),{c:BARKD,c2:BARK,jit:.09});
  roots(b,4,.3,.55,.75,BARKD,BARK,{a0:-1.2});
  b.add(K.tube([[1.2,2.35,.08],[1.75,3.3,-.35],[2.2,3.9,-.5]],[.13,.09,.05],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[2.0,2.9,.1],[2.9,3.1,.8],[3.6,3.3,1.0]],[.11,.08,.05],4,{open:true}),{c:BARK,jit:.08});
  b.add(K.tube([[.85,2.0,.08],[.5,2.85,.3],[.45,3.4,.22]],[.065,.04,0],3,{open:true}),{c:BARK,c2:PAL.boneD,jit:.06});     // rameaux nus, au vent
  b.add(K.tube([[.5,1.55,.04],[.05,2.2,-.3],[-.1,2.6,-.35]],[.055,.035,0],3,{open:true}),{c:BARK,c2:PAL.boneD,jit:.06});
  crown(b,[[3.0,3.7,0,2.1,1.25,1.6,41,6,10,.9],[4.65,3.95,.25,1.45,.85,1.1,42,5,8,.6],[1.85,4.1,-.45,1.45,1.05,1.25,43,5,8,1],[3.75,3.3,-.95,1.3,.8,1.0,44,4,7,.3],[3.45,3.35,1.15,1.25,.8,1.0,45,4,7,.4]],
    mix(PAL.leafD,G,.5),mix(G,PAL.leafL,.45),mix(PAL.leafL,PAL.grassL,.3),{tilt:.2});
  return b;};
MODELS['nat.palmier']=()=>{const b=K.make(114),TR=mix(PAL.bark,PAL.sand,.45),TRD=mix(PAL.barkD,PAL.dirt,.6),P=K.curve([[0,-.15,0],[.5,1.2,.05],[1.15,2.6,.08],[1.5,4.0,.05],[1.55,5.25,0]],7),C=P[7],
    GD=mix(PAL.leafD,PAL.leaf,.5),GL=mix(PAL.leaf,PAL.leafL,.55),GU=mix(PAL.leafL,PAL.grassL,.4);
  b.add(K.tube(P,[.38,.27,.21,.235,.19,.21,.165,.18],5,{open:true}),{c:TRD,c2:TR,jit:.11});
  b.add(K.lathe([[0,-.32],[.23,0],[0,.4]],5),{p:C,c:TR,c2:GD,jit:.08});                     // cœur du bouquet
  [[.2,2.7,.46,.75,1.1],[1.25,2.9,.48,.7,1.5],[2.3,2.6,.45,.85,.9],[3.3,2.9,.48,.65,1.4],[4.35,2.65,.46,.8,1.0],[5.35,2.8,.47,.7,1.3],[.8,1.9,.34,1.3,-.3],[2.9,1.8,.33,1.4,-.4],[4.9,1.85,.33,1.25,-.2]].forEach((q,i)=>{const[top,und]=frond(q[1],q[2],q[3],q[4]);
    b.add(top,{p:C,r:[0,q[0],0],c:i<6?GD:mix(GD,GL,.4),c2:GL,jit:.1});b.add(und,{p:C,r:[0,q[0],0],c:mix(GU,GD,.4),c2:GU,jit:.08});});
  {const[top,und]=frond(2.3,.4,.25,2.3),D=mix(PAL.woodL,PAL.sand,.3);b.add(top,{p:C,r:[0,3.85,0],c:PAL.wood,c2:D,jit:.1});b.add(und,{p:C,r:[0,3.85,0],c:D,jit:.08});}   // palme sèche qui pend
  [[.17,-.3,.12],[-.16,-.34,.1],[.02,-.36,-.19]].forEach(q=>b.add(K.sph(.145,5,3),{p:[C[0]+q[0],C[1]+q[1],C[2]+q[2]],r:[q[0],q[1]*9,q[2]],c:PAL.woodD,c2:mix(PAL.wood,PAL.moss,.35),jit:.08}));   // noix de coco
  return b;};
const onLump=(q,a,t,k=.9)=>[q[0]+q[3]*sin(t)*sin(a)*k,q[1]+q[4]*cos(t)*k,q[2]+q[5]*sin(t)*cos(a)*k];
MODELS['nat.buisson1']=()=>{const b=K.make(121),D=mix(PAL.leafD,PAL.leaf,.4),L=mix(PAL.leaf,PAL.leafL,.5),M=[[0,.52,0,.72,.68,.68,61],[.58,.02,.3,.5,.55,.46,62],[-.5,.02,-.32,.46,.5,.44,63]],
    lump=(q,n1,n2,n3,t)=>{const[top,und]=puff(q[6],n1,n2,.17,-1,n3,false),tr={p:[q[0],q[1],q[2]],r:[0,q[6],0],s:[q[3],q[4],q[5]]};
      b.add(top,Object.assign({c:shade(D,.95+.1*t),c2:mix(D,L,.5+.5*t),jit:.12},tr));if(n3)b.add(und,Object.assign({c:mix(PAL.leafD,PAL.barkD,.3),c2:D,jit:.1},tr));};
  lump(M[0],5,8,5,1);lump(M[1],4,6,0,.4);lump(M[2],4,6,0,.2);
  [[0,.4,.35],[0,1.9,.75],[0,3.3,.6],[0,4.6,.95],[0,5.6,1.25],[0,2.6,1.3],[1,.9,.7],[1,2.2,1.1],[2,3.9,.6],[2,5.3,1.05]].forEach((q,i)=>b.add(K.tet(.07),{p:onLump(M[q[0]],q[1],q[2]),r:[i,i*2.3,i*.7],c:PAL.clothD,c2:mix(PAL.cloth,PAL.gold,.25),jit:.06}));
  return b;};
MODELS['nat.buisson2']=()=>{const b=K.make(122),D=mix(PAL.pine,PAL.moss,.3),L=mix(PAL.pineL,PAL.moss,.5),M=[0,.42,0,.6,.5,.56];
  {const[top,und]=puff(71,4,7,.2,-1,4,false),tr={p:[0,.42,0],s:[.6,.5,.56]};b.add(top,Object.assign({c:D,c2:L,jit:.12},tr));b.add(und,Object.assign({c:mix(D,PAL.barkD,.4),c2:D,jit:.1},tr));}
  [[.3,.2,.75,.55],[1.5,.55,.7,.4],[2.6,.3,.85,.5],[3.7,.6,.65,.38],[4.8,.25,.8,.52],[5.6,.7,.6,.36],[.95,.95,.55,.3],[3.1,1.0,.55,.28],[4.3,-.05,.9,.6]].forEach((q,i)=>b.group({r:[0,q[0],0]},b=>{const y=q[3]+cos(q[1])*q[2]*.42,z=sin(q[1])*(q[2]*.42+.22);
    b.add(K.cone(.11,q[2],4,{open:true}),{p:[0,y,z],r:[q[1],0,0],c:D,c2:mix(L,PAL.leafL,.4),jit:.12});
    if(i%3!==2)b.add(K.tet(.065),{p:[.045,y+cos(q[1])*q[2]*.12,z+sin(q[1])*q[2]*.12+.04],r:[i,i*1.7,0],c:PAL.gold,c2:mix(PAL.gold,PAL.white,.3),jit:.05});}));
  [[.6,.9],[2.6,1.1],[4.6,.9]].forEach((q,i)=>b.add(K.tet(.065),{p:onLump(M,q[0],q[1],.97),r:[i*2,i,i*.6],c:PAL.gold,c2:mix(PAL.gold,PAL.white,.3),jit:.05}));
  return b;};
const stalk=(b,P,r=.011)=>b.add(K.tube(P,[r,r*.7],3,{open:true}),{c:GRASS_D,c2:PAL.grassL,jit:.08});
const leaves=(b,L)=>b.add(mesh(L.map(q=>[[q[0]*.12,-.02,q[1]*.12],[q[0]*.55-q[1]*.2,q[2]*.6,q[1]*.55+q[0]*.2],[q[0],q[2],q[1]]]),{dbl:true}),{c:GRASS_D,c2:PAL.leafL,jit:.12});
const corolla=(b,p,r,n,R,cup,c,c2)=>b.group({p,r},b=>{const F=[];for(let i=0;i<n;i++){const a=i/n*TAU,d=.5/n*TAU;F.push([pol(a-d,R*.5,0),pol(a+d,R*.5,0),pol(a,R,cup)]);}b.add(mesh(F,{dbl:true}),{c,c2,jit:.1});});
MODELS['nat.fleur1']=()=>{const b=K.make(125),Y=mix(PAL.gold,PAL.goldD,.25);
  stalk(b,[[0,-.02,0],[.03,.38,.02]]);stalk(b,[[.01,.12,.01],[-.1,.26,.06]],.008);leaves(b,[[.13,.05,.14],[-.1,-.1,.12]]);
  corolla(b,[.03,.385,.02],[.3,0,-.15],7,.125,.035,Y,mix(PAL.gold,PAL.white,.25));b.add(K.cone(.034,.035,4,{open:true}),{p:[.035,.4,.025],r:[.3,0,-.15],c:PAL.bronze,c2:PAL.lava,jit:.06});
  corolla(b,[-.1,.265,.06],[-.2,0,.5],3,.08,.025,Y,mix(PAL.gold,PAL.white,.25));
  return b;};
MODELS['nat.fleur2']=()=>{const b=K.make(126),PK=mix(mix(PAL.cloth,PAL.purple,.3),PAL.white,.42),PD=mix(PAL.cloth,PAL.purple,.4);
  stalk(b,[[0,-.02,0],[.04,.5,0]],.012);leaves(b,[[.15,.04,.12],[-.12,.1,.1],[.02,-.15,.13]]);
  [[.16,.9,.055],[.24,3.2,.05],[.31,5.3,.045],[.38,1.6,.038],[.44,4.0,.03]].forEach(q=>b.group({p:[.04*q[0]/.5,q[0],0],r:[0,q[1],0]},b=>b.add(K.cone(q[2],q[2]*2.1,4,{open:true}),{p:[0,0,q[2]*.9],r:[-.9,0,0],c:PK,c2:PD,jit:.08})));
  b.add(K.tet(.022),{p:[.042,.51,0],c:PD,jit:.05});
  return b;};
MODELS['nat.fleur3']=()=>{const b=K.make(127),IC=mix(PAL.ice,K.EL.eau.light,.35);
  stalk(b,[[0,-.02,0],[-.02,.33,.03]]);leaves(b,[[.12,-.06,.1],[-.11,.09,.13]]);
  b.add(blob(7,0,.16),{p:[-.02,.4,.03],s:.075,c:IC,c2:PAL.white,jit:.07});
  corolla(b,[-.02,.335,.03],[0,0,0],3,.075,-.025,PAL.grass,PAL.grassL);
  return b;};
const rock=(b,sh,o)=>b.add(sh,Object.assign({c:ROCKD,c2:ROCK,jit:.1},o));
const moss=(b,q)=>b.add(puff(q[6],4,6,.2)[0],{p:[q[0],q[1],q[2]],r:[q[7]||0,0,q[8]||0],s:[q[3],q[4],q[5]],c:MOSS_D,c2:MOSS_L,jit:.12});   // coussin de mousse [x,y,z, sx,sy,sz, graine, rx,rz]
MODELS['nat.rocher1']=()=>{const b=K.make(131);
  rock(b,crag(3,20,[[1,.25,.1,.55],[-.5,.8,.25,.6],[.1,.3,1,.6],[-1,.1,-.3,.7]]),{p:[0,.62,0],r:[0,.4,.08],s:[.72,1.2,.62],c2:ROCKL});
  rock(b,crag(8,13,[[.6,.7,0,.5],[0,.2,-1,.6]]),{p:[.62,.3,.28],r:[0,1.9,-.12],s:[.5,.62,.42]});
  rock(b,crag(12,9,[[0,1,.3,.5]]),{p:[-.55,.12,.5],r:[0,.7,0],s:[.26,.24,.2]});
  moss(b,[.66,.52,.3,.3,.14,.26,81,0,-.25]);tuft(b,-.25,.62,3,.34,GRASS_D,GRASS_L);
  return b;};
MODELS['nat.rocher2']=()=>{const b=K.make(132);
  rock(b,crag(5,22,[[0,1,0,.3],[1,.2,.2,.8],[-.3,0,1,.75]],-.3),{p:[0,.3,0],r:[.05,.3,.09],s:[.95,.62,.72],c2:ROCKL});
  rock(b,crag(9,11,[[0,1,.2,.45]]),{p:[.78,.14,-.42],r:[0,2.2,0],s:[.36,.3,.3]});
  rock(b,crag(14,9,[[.3,1,0,.4]]),{p:[-.7,.1,.52],r:[0,1.1,0],s:[.24,.2,.2]});
  moss(b,[-.3,.46,-.2,.34,.09,.26,82,.05,.09]);tuft(b,.55,.6,3,.3,GRASS_D,GRASS_L);
  return b;};
MODELS['nat.rocher3']=()=>{const b=K.make(133);
  rock(b,crag(21,17,[[.4,1,.1,.62],[1,.1,-.4,.7],[-.6,.3,.7,.7]]),{p:[-.22,.44,-.1],r:[0,.9,0],s:[.68,.88,.6],c2:ROCKL});
  rock(b,crag(24,14,[[-.2,1,.3,.55],[.2,.2,1,.65]]),{p:[.52,.3,.26],r:[0,2.7,.1],s:[.48,.6,.44]});
  rock(b,crag(27,11,[[.2,1,-.2,.5]]),{p:[.02,.18,.62],r:[0,4.1,0],s:[.3,.36,.28]});
  moss(b,[.5,.6,.24,.3,.11,.26,83,0,.1]);tuft(b,-.72,.42,3,.32,GRASS_D,GRASS_L);
  return b;};
MODELS['nat.champi']=()=>{const b=K.make(141),
    shroom=(x,z,h,R,ch,seg,rx,rz,spots)=>b.group({p:[x,-.02,z],r:[rx,0,rz]},b=>{
      b.add(K.cyl(R*.2,R*.32,h,seg>5?5:4,{open:true}),{p:[0,h/2,0],c:PAL.boneD,c2:PAL.cream,jit:.06});                             // pied
      b.add(K.lathe([[0,h-R*.25],[R,h]],seg),{c:PAL.boneD,c2:PAL.cream,jit:.05});                                                 // lamelles
      b.add(K.lathe([[R,h],[R*.62,h+ch*.7],[0,h+ch]],seg),{c:PAL.clothD,c2:mix(PAL.cloth,PAL.lava,.2),jit:.08});                  // chapeau
      spots.forEach(q=>{const k=q[0],A=pol(k/seg*TAU,R,h),B=pol((k+1)/seg*TAU,R,h),C=pol(k/seg*TAU,R*.62,h+ch*.7),D=pol((k+1)/seg*TAU,R*.62,h+ch*.7),
          at=(u,v)=>{const t=lp(lp(A,B,u),lp(C,D,u),v),d=Math.hypot(t[0],t[1]-h,t[2]);return[t[0]*(1+.008/d),t[1]+(t[1]-h)*.008/d+.002,t[2]*(1+.008/d)];},w=q[3]*.2;
        b.add(mesh([[at(q[1]-w,q[2]-w*.8),at(q[1]+w,q[2]-w*.5),at(q[1],q[2]+w*1.1)]],{from:[0,h,0]}),{c:PAL.white,ch:'g',jit:0});});});
  shroom(0,0,.27,.15,.1,6,.06,-.05,[[0,.5,.4,1],[2,.45,.55,.8],[3,.6,.3,.9],[5,.4,.5,1]]);
  shroom(.2,.1,.17,.105,.075,6,.1,-.3,[[1,.5,.45,1],[3,.5,.4,.9],[4,.55,.6,.8]]);
  shroom(-.14,.15,.1,.07,.06,5,.25,.3,[[0,.5,.45,1],[2,.5,.5,1],[3,.5,.4,.9]]);
  tuft(b,-.05,-.14,3,.2,GRASS_D,GRASS_L);
  return b;};
const CLOUD_T=shade(PAL.white,.93),CLOUD_S=mix(PAL.ice,PAL.stoneL,.3),CLOUD_U=mix(PAL.white,PAL.ice,.6);
const cloud=(seed,L)=>{const b=K.make(seed);L.forEach((q,i)=>{const[top,und]=puff(q[6],q[7]||6,q[8]||10,.13,-.14),tr={p:[q[0],q[1],q[2]],r:[0,i*1.7,0],s:[q[3],q[4],q[5]]};
    b.add(top,Object.assign({c:CLOUD_S,c2:CLOUD_T,jit:.035},tr));b.add(und,Object.assign({c:CLOUD_U,c2:CLOUD_S,jit:.03},tr));});return b;};
MODELS['nat.nuage1']=()=>cloud(171,[[0,0,0,5.2,4.6,4.2,1],[-5.4,-.15,.6,4.2,3.3,3.6,2],[5.2,.1,-.4,4.6,3.7,3.8,3],[-9.2,0,-.3,2.5,1.8,2.3,4],[9.3,.15,.5,2.3,1.6,2.1,5],[1.5,-.1,3.1,3.4,2.5,2.8,6],[-2.2,.1,-3,3.6,2.9,2.9,7],[1.9,2.9,.2,2.9,2.7,2.6,8]]);
MODELS['nat.nuage2']=()=>cloud(172,[[-7.6,0,0,3.6,2.3,3.0,11],[-3.3,.1,.5,4.5,3.5,3.6,12],[1.6,-.1,-.4,3.8,2.4,3.2,13],[6.1,.1,.3,4.3,3.1,3.4,14],[10,0,0,2.3,1.4,2.0,15],[-10.6,.1,.2,1.8,1.05,1.6,16],[-1,-.1,2.6,3.0,1.9,2.4,17],[4.2,0,-2.6,3.2,2.1,2.5,18]]);
}
{
const {PAL,EL,TAU}=K,PI=Math.PI,ELS=['feu','eau','bois','terre','elec'];
const SOL={ground:.18,groundH:.8};                                             // ombre de contact de tout ce qui est posé au sol
const fixe=b=>{const cuire=b.bake;b.bake=o=>cuire(Object.assign({},SOL,o));return b;};
const CALC=K.mix(PAL.stoneL,PAL.sand,.36),CALCD=K.mix(PAL.stone,PAL.sand,.24),PIERRES=[PAL.stone,PAL.stoneL,CALC,CALCD];   // couleur des runes d'un élément (l'ocre pur est trop terne)

const trait=(b,x0,y0,x1,y1,w,o)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ex=dx/l*w*.4,ey=dy/l*w*.4,nx=-dy/l*w/2,ny=dx/l*w/2;x0-=ex;y0-=ey;x1+=ex;y1+=ey;
  b.add(K.face([[x0-nx,y0-ny,0],[x1-nx,y1-ny,0],[x1+nx,y1+ny,0],[x0+nx,y0+ny,0]]),o);};
const GLY=[[[[0,-.5],[0,.5],[.34,.2]],[[0,.08],[.34,-.22]]],[[[-.28,-.5],[-.28,.5],[.28,.12],[.28,-.5]]],[[[-.2,-.5],[-.2,.5]],[[-.2,.32],[.26,0],[-.2,-.32]]],
  [[[.26,.5],[-.26,0],[.26,-.5]]],[[[-.3,-.5],[.3,.5]],[[-.3,.5],[.3,-.5]]],[[[0,-.5],[0,.5]],[[-.3,.5],[0,.1],[.3,.5]]],
  [[[0,.5],[.3,.15],[0,-.2],[-.3,.15],[0,.5]],[[-.3,-.5],[0,-.2],[.3,-.5]]],[[[0,-.5],[0,.5]],[[-.3,.18],[0,.5],[.3,.18]]],[[[-.28,-.5],[-.28,.5],[.28,-.5],[.28,.5]]],
  [[[-.3,-.5],[-.3,.5],[0,.12],[.3,.5],[.3,-.5]]],[[[0,.5],[.3,0],[0,-.5],[-.3,0],[0,.5]]],[[[-.3,.12],[0,.5],[.3,.12]],[[-.3,-.42],[0,-.04],[.3,-.42]]],
  [[[-.28,-.5],[-.28,.5]],[[.28,-.5],[.28,.5]],[[-.28,.25],[.28,-.25]]],[[[0,-.5],[0,.5]],[[-.3,-.1],[0,-.5],[.3,-.1]],[[-.22,.3],[.22,.3]]]];
const glyphe=(b,g,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{for(const L of(typeof g==='number'?GLY[g%GLY.length]:g))for(let k=0;k<L.length-1;k++)trait(b,L[k][0],L[k][1],L[k+1][0],L[k+1][1],o.w||.12,{c:o.c,ch:o.ch||'g',jit:0});});
const plat=(b,pts,y,o)=>{let s=0;const n=pts.length;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];s+=p[1]*q[0]-p[0]*q[1];}const P=s>0?pts:pts.slice().reverse();b.add(K.face(P.map(p=>[p[0],y,p[1]])),o);};
const taille=(prof,n,sel)=>{const v=[],P=(q,i)=>{const a=(i+(q[2]?.5:0))/n*TAU;return[q[0]*Math.sin(a),q[1],q[0]*Math.cos(a)];},T=(k,i,t,a,b,c)=>{if(!sel||sel(k,i,t))v.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);};
  for(let k=0;k<prof.length-1;k++){const A=prof[k],B=prof[k+1];for(let i=0;i<n;i++){
      if(A[0]<1e-6)T(k,i,0,P(B,i),P(A,0),P(B,i+1));else if(B[0]<1e-6)T(k,i,0,P(A,i),P(A,i+1),P(B,0));
      else if(!A[2]===!B[2]){T(k,i,0,P(B,i),P(A,i),P(B,i+1));T(k,i,1,P(A,i),P(A,i+1),P(B,i+1));}
      else if(B[2]){T(k,i,0,P(A,i),P(A,i+1),P(B,i));T(k,i,1,P(B,i),P(A,i+1),P(B,i+1));}
      else{T(k,i,0,P(A,i),P(A,i+1),P(B,i+1));T(k,i,1,P(B,i),P(A,i),P(B,i+1));}}}
  return{v,n:null};};
const cristal=(h,r,n=5)=>taille([[r*.55,0,0],[r,h*.16,0],[r*.82,h*.7,1],[0,h,0]],n);
const mousse=(b,p,s,g)=>b.add(K.rock(1,g||3,0,.3),{p,s:[s,s*.28,s*.8],r:[0,(g||3)*1.7,0],c:PAL.moss,c2:K.mix(PAL.moss,PAL.leafL,.5),jit:.08});

const bloc2=(b,poly,d,tp,o)=>{b.add(K.prism(poly.map(p=>[p[0],-p[1]]),d/2,{taper:tp}),Object.assign({r:[PI/2,0,0]},o));b.add(K.prism(poly,d/2,{taper:tp}),Object.assign({r:[-PI/2,0,0]},o));};
const bloc1=(b,poly,z0,d,tp,o)=>b.add(K.prism(poly.map(p=>[p[0],-p[1]]),d,{y0:z0,taper:tp}),Object.assign({r:[PI/2,0,0]},o));
const amas=(b,p,s,c,c2,ry)=>b.group({p,r:[0,ry||0,0],s},b=>{[[0,0,1,0,0],[.2,.05,.62,.5,-.35],[-.18,.08,.55,.35,.5],[.04,-.2,.5,-.6,.1],[-.1,.2,.4,.7,.3]].forEach((q,i)=>b.add(cristal(q[2],q[2]*.2),{p:[q[0],0,q[1]],r:[q[3],i*1.3,q[4]],c,c2,ch:'s',jit:.12}));});
const lierre=(b,pts,o={})=>{const P=K.curve(pts,o.n||10),r=o.r||.035,L=[[0,0,0],[.09,.08,0],[0,.22,0],[-.09,.08,0]];b.add(K.tube(P,P.map((p,i)=>r*(1-.8*i/(P.length-1))),4),{c:PAL.barkD,c2:PAL.leafD});
  P.forEach(p=>{for(let k=0;k<(o.k||2);k++){const s=(o.s||1)*(.7+b.rnd()*.7);b.add(K.face(L,{dbl:true}),{p:[p[0]+(b.rnd()-.5)*.24,p[1]+(b.rnd()-.5)*.24,p[2]+.03+b.rnd()*.05],r:[(b.rnd()-.5)*.9,(b.rnd()-.5)*.9,b.rnd()*TAU],s,c:[PAL.leaf,PAL.leafL,PAL.leafD,PAL.moss][Math.floor(b.rnd()*4)],jit:.06});}});};
MODELS['set.portail']=ctx=>{const b=K.make(61),fl=K.make(62),CY=3.2,RI=3.45,RO=4.35,D=1.4,N=15,A=118*PI/180,da=2*A/N,V=PAL.portal,VD=K.mix(PAL.portalD,PAL.portal,.45),VL=K.mix(PAL.portal,0xffffff,.45),
    pt=(r,a)=>[r*Math.sin(a),CY+r*Math.cos(a)],RS=3.47,xi=y=>Math.sqrt(RS*RS-(CY-y)*(CY-y));
  for(let i=0;i<N;i++){if(i===7)continue;const a0=-A+i*da,a1=a0+da,am=a0+da/2,j=b.rnd(),m=pt(3.92,am);
    bloc2(b,[pt(RI,a0),pt(RI,a1),pt(RO,a1),pt(RO,a0)],D+(i%2)*.1,.93,{c:K.shade(i%2?CALC:PAL.stoneL,.9+j*.16),jit:.04});
    glyphe(b,i*5+2,{p:[m[0],m[1],D/2+(i%2)*.05+.014],r:[0,0,-am],s:.46,c:V,w:.13});glyphe(b,i*3+1,{p:[m[0],m[1],-D/2-(i%2)*.05-.014],r:[0,PI,am],s:.46,c:V,w:.13});
    for(const sd of[1,-1])b.group({p:[0,CY,sd*(D/2+(i%2)*.05+.014)],r:[0,sd>0?0:PI,sd>0?-am:am]},b=>trait(b,-.33,RI+.1,.33,RI+.1,.05,{c:VL,ch:'g',jit:0}));}
  bloc2(b,[pt(RI,-da/2),pt(RI,da/2),pt(4.8,da/2),[0,8.2],pt(4.8,-da/2)],1.8,.9,{c:PAL.stone,jit:.04});
  b.add(K.box(1.02,.2,.3,.92,.6),{p:[0,7.74,.93],r:[.3,0,0],c:PAL.stoneD}).add(K.box(.2,.48,.26,.5,.5),{p:[0,7.38,.93],c:PAL.stoneL});                        // arcade et nez
  b.sym(sd=>{b.add(K.oct(1),{p:[sd*.25,7.55,.9],r:[0,0,sd*.38],s:[.17,.085,.07],c:VL,ch:'g',jit:0});b.add(K.box(.3,.36,.16,.7,.7),{p:[sd*.33,7.2,.88],r:[0,0,sd*.22],c:PAL.stoneD});
    b.add(K.tube(K.curve([[sd*.42,7.86,.5],[sd*.95,8,.56],[sd*1.24,8.3,.5],[sd*1.18,8.58,.44]],5),[.17,.15,.12,.09,.05,0],5),{c:PAL.boneD,c2:PAL.bone});});       // cornes
  b.add(taille([[0,-.2,0],[.13,-.04,0],[.13,.06,1],[0,.24,0]],6),{p:[0,7.97,.92],r:[.2,0,0],c:V,c2:VL,ch:'s',jit:.1});glyphe(b,6,{p:[0,7.45,-.914],r:[0,PI,0],s:.7,c:V,w:.12});
  b.sym(sd=>{const X=q=>[sd*q[0],q[1]];
    [[0,.6,[2.9,4],5],[.6,1.2,[3.45,4.3],4.95],[1.2,1.8,[3.9],4.9],[1.8,2.3,[4.2],4.85]].forEach((q,k)=>{const y0=q[0],y1=q[1],xs=q[2].concat([q[3]]);
      bloc1(b,[[xi(y0),y0],[xs[0],y0],[xs[0],y1],[xi(y1),y1],[xi((y0+y1)/2),(y0+y1)/2]].map(X),-1.05,2.1,.96,{c:K.shade(PIERRES[(k+1)%4],.92+b.rnd()*.14),jit:.04});
      for(let i=0;i<xs.length-1;i++)bloc1(b,[[xs[i],y0],[xs[i+1],y0],[xs[i+1],y1],[xs[i],y1]].map(X),-1.05,2.1+(i+k)%2*.06,.96,{c:K.shade(PIERRES[(k+i)%4],.92+b.rnd()*.14),jit:.04});});
    bloc1(b,[[3.37,2.3],[5.04,2.3],[5.04,2.52],[3.42,2.52]].map(X),-1.12,2.24,.97,{c:PAL.stoneL,jit:.04});                                                // couvertine
    glyphe(b,sd>0?9:5,{p:[sd*4.42,1.2,1.07],s:.78,c:V,w:.12});b.group({p:[sd*4.42,1.2,1.064]},b=>trait(b,0,-.52,0,.52,.8,{c:PAL.stoneDD,jit:0}));           // grande rune du socle
    amas(b,[sd*4.64,2.5,.25],.95,VD,VL,sd*.8);amas(b,[sd*5.25,0,.5],.7,VD,VL,sd*2.2);                                                                    // cristaux violets
    b.add(K.box(.56,1.5,.56,.62,.62),{p:[sd*3.7,.75,2.75],r:[0,sd*.3,0],c:CALCD,c2:CALC});b.add(K.box(.7,.14,.7,.9,.9),{p:[sd*3.7,.07,2.75],r:[0,sd*.3,0],c:PAL.stoneD});   // bornes du parvis
    glyphe(b,sd>0?3:12,{p:[sd*3.7-sd*.066,.82,2.75+.214],r:[-.07,sd*.3,0],s:.3,c:V,w:.15});});
  [[0,1.62,1.9,1.3],[-1.92,1.5,1.5,1.2],[1.95,1.55,1.6,1.1],[-.95,2.9,1.7,1.1],[1.02,2.95,1.8,1.2],[-2.75,2.75,1.3,1],[2.8,2.8,1.2,1],[0,-1.6,2,1.2],[-1.9,-1.5,1.4,1.1],[1.9,-1.55,1.5,1.1]].forEach((q,i)=>
    b.add(K.box(q[2],.09,q[3],.94,.94),{p:[q[0],.045,q[1]],r:[0,(b.rnd()-.5)*.16,0],c:K.shade(PIERRES[i%4],.95+b.rnd()*.12),jit:.04}));
  b.add(K.tube(K.curve([[-5.7,0,.9],[-5.15,.5,1.16],[-4.6,1.3,1.13],[-4.25,2.2,1.16],[-3.95,2.8,.95],[-3.7,3.5,.78]],8),[.17,.15,.13,.11,.1,.08,.06,.04,.015],5),{c:PAL.bark,c2:PAL.wood});
  b.add(K.tube(K.curve([[-3.1,0,1.7],[-3,.5,1.13],[-3.4,1.2,1.11],[-3.9,1.7,1.11],[-4.6,2.05,1.13],[-5,2.6,.9]],7),[.14,.12,.1,.09,.07,.05,.03,.012],5),{c:PAL.bark,c2:PAL.wood});
  lierre(b,[[5.05,.1,.7],[4.95,1.2,1.09],[4.55,2.45,1.15],[4.3,3.2,.76],[4.42,4.3,.78],[4.05,5.2,.78],[3.4,5.9,.78]],{n:12});
  mousse(b,[-4.2,2.52,-.3],.4,4);mousse(b,[3.9,2.52,-.5],.3,6);mousse(b,[-2.2,7.05,.2],.3,8);mousse(b,[1.5,7.42,-.2],.26,9);
  b.add(K.rock(.34,5,0,.3),{p:[-5.4,.2,-.7],c:PAL.stone}).add(K.rock(.22,7,0,.3),{p:[5.5,.12,-.4],c:CALCD}).add(K.rock(.26,9,0,.3),{p:[2.7,.14,-1.5],c:PAL.stoneL});
  [[0,9.02,1,0],[-.72,8.72,.6,.25],[.7,8.8,.52,-.3]].forEach((q,i)=>fl.group({p:[q[0],q[1],0],r:[0,i*.9,q[3]],s:q[2]},fl=>{const G=[[0,-.58,0],[.2,-.16,0],[.25,.1,1],[.13,.4,0],[0,.6,0]],W=(k,j,t)=>k===1&&t===1&&j%2===0;
    fl.add(taille(G,6,(k,j,t)=>!W(k,j,t)),{c:VD,c2:VL,ch:'s',jit:.12}).add(taille(G,6,W),{c:VL,c2:0xffffff,ch:'g',jit:0});}));
  return{parts:[{name:'base',b},{name:'crystals',b:fl,parent:'base',pivot:[0,8.9,0],anim:[{k:'pos',axis:'y',amp:.15,sp:2}]}],bake:SOL,center:[0,CY,0],rIn:3.4};};

const caisse=(b,o)=>b.group({p:o.p,r:o.r},b=>{const a=o.a||.6,h=o.h||a,t=a*.11;b.add(K.box(a*.92,h*.96,a*.92),{p:[0,h/2,0],c:o.c||PAL.wood,jit:.06});
  b.add(K.box(a,t,a),{p:[0,t/2,0],c:PAL.woodD}).add(K.box(a,t,a),{p:[0,h-t/2,0],c:PAL.plank});                                    // cadres du bas et du haut
  for(const sx of[-1,1])for(const sz of[-1,1])b.add(K.box(t,h-2*t,t),{p:[sx*(a-t)/2,h/2,sz*(a-t)/2],c:PAL.woodD});});             // montants
const tonneau=(b,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{b.add(K.lathe([[.27,0],[.34,.28],[.34,.56],[.27,.84],[.23,.84],[.23,.79],[0,.79]],8),{c:PAL.wood,c2:PAL.woodL,jit:.08});
  for(const y of[.15,.69])b.add(K.cyl(.325,.325,.07,8,{open:true}),{p:[0,y,0],c:PAL.ironL,ch:o.ch||'m'});});                      // cercles de fer
const sac=(b,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{b.add(K.lathe([[0,0],[.21,.03],[.26,.2],[.19,.42],[.07,.5],[.11,.58]],6,{capT:true}),{c:o.c||PAL.rope,c2:PAL.cream,jit:.08});
  b.add(K.cyl(.08,.08,.035,5,{open:true}),{p:[0,.5,0],c:PAL.dirt});});
const fiole=(b,o)=>b.group({p:o.p,s:o.s},b=>{b.add(K.lathe([[.045,0],[.056,.05],[.02,.12],[.021,.17]],5,{capB:true}),{c:o.c,c2:K.mix(o.c,0xffffff,.55),ch:o.ch||'s',jit:.06});b.add(K.cone(.027,.05,4),{p:[0,.185,0],c:PAL.plank});});
const lanterne=(b,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{b.add(K.torus(.03,.009,3,5),{p:[0,-.03,0],c:PAL.iron}).add(K.cyl(0,.15,.1,4,{a0:PI/4}),{p:[0,-.11,0],c:PAL.iron});
  b.add(K.box(.17,.22,.17,.9,.9),{p:[0,-.27,0],c:PAL.goldD,c2:PAL.cream,ch:'g',jit:.04}).add(K.box(.24,.03,.24),{p:[0,-.395,0],c:PAL.iron}).add(K.box(.2,.02,.2),{p:[0,-.155,0],c:PAL.ironL});
  for(const sx of[-1,1])for(const sz of[-1,1])b.add(K.cyl(.012,.012,.24,3,{open:true}),{p:[sx*.095,-.27,sz*.095],c:PAL.iron});});
MODELS['set.etal']=ctx=>{const b=K.make(71),TH=Math.atan2(.75,2.22),RAY=[PAL.cloth,PAL.cream];
  b.add(K.box(2.9,.024,2.46),{p:[0,.012,.02],c:PAL.clothD,jit:.03});plat(b,[[-1.32,-1.12],[1.32,-1.12],[1.32,1.16],[-1.32,1.16]],.03,{c:PAL.cloth,jit:.03});
  for(let i=-3;i<=3;i++)plat(b,[[i*.36,1.0],[i*.36+.1,1.08],[i*.36,1.16],[i*.36-.1,1.08]],.036,{c:i%2?PAL.gold:PAL.cream,jit:0});
  for(const sz of[-1,1])b.add(K.box(2.8,.016,.06),{p:[0,.008,.02+sz*1.25],c:PAL.cream});
  SH.planks(b,{p:[0,.5,.9],w:3.1,h:.88,d:.06,n:9,vertical:true,c:PAL.wood});
  for(const sd of[1,-1])SH.planks(b,{p:[sd*1.53,.5,.64],r:[0,PI/2,0],w:.52,h:.88,d:.05,n:2,vertical:true,c:PAL.wood});
  b.add(K.box(3.34,.07,.36),{p:[0,.975,.84],c:PAL.woodL,jit:.05}).add(K.box(3.34,.07,.35),{p:[0,.972,.5],c:PAL.plank,jit:.05});
  b.add(K.box(3.18,.09,.05),{p:[0,.1,.94],c:PAL.woodD}).add(K.box(3.18,.06,.05),{p:[0,.9,.94],c:PAL.woodD});
  b.add(K.box(.98,.02,.72),{p:[0,1.02,.67],c:PAL.purple});bloc1(b,[[-.49,1.03],[.49,1.03],[.49,.6],[0,.42],[-.49,.6]],1.014,.022,1,{c:PAL.purple,jit:.03});
  b.group({p:[0,0,1.04]},b=>{trait(b,-.49,.62,0,.44,.04,{c:PAL.gold,ch:'s',jit:0});trait(b,.49,.62,0,.44,.04,{c:PAL.gold,ch:'s',jit:0});});
  b.add(K.cyl(.12,.12,.02,8),{p:[0,.78,1.045],r:[PI/2,0,0],c:PAL.gold,ch:'s'});glyphe(b,10,{p:[0,.78,1.058],s:.13,c:PAL.goldD,ch:'s',w:.2});
  for(const sx of[-1,1]){b.add(K.cyl(.05,.06,2.27,6),{p:[sx*1.64,1.135,1.06],c:PAL.woodD}).add(K.cyl(.05,.06,3.02,6),{p:[sx*1.64,1.51,-1.16],c:PAL.woodD});
    b.add(K.box(.07,.07,2.5),{p:[sx*1.64,2.67,-.05],r:[TH,0,0],c:PAL.wood});}
  b.add(K.box(3.42,.08,.08),{p:[0,2.28,1.06],c:PAL.wood}).add(K.box(3.42,.08,.08),{p:[0,3.02,-1.16],c:PAL.wood});
  b.group({p:[0,2.72,0],r:[TH,0,0]},b=>{for(let i=0;i<9;i++)b.add(K.box(.392,.03,2.72),{p:[(i-4)*.4,0,0],c:RAY[i%2],jit:.04});});
  for(let i=0;i<9;i++)b.add(K.face([[-.2,0,0],[.2,0,0],[.2,-.15,0],[0,-.27,0],[-.2,-.15,0]],{dbl:true}),{p:[(i-4)*.4,2.262,1.292],c:RAY[(i+1)%2],jit:.04});
  SH.planks(b,{p:[0,1.64,-1.23],w:3.2,h:1.5,d:.05,n:5,c:PAL.wood});SH.planks(b,{p:[0,.44,-1.2],w:3.2,h:.86,d:.06,n:3,c:PAL.woodD});
  b.add(K.box(3.2,.05,.34),{p:[0,.885,-1.08],c:PAL.plank}).add(K.box(3.1,.045,.3),{p:[0,1.4,-1.07],c:PAL.woodL}).add(K.box(3.1,.045,.3),{p:[0,1.92,-1.07],c:PAL.woodL});
  ELS.forEach((el,i)=>{const x=[-1.32,-1,-.68,.68,1.0][i];fiole(b,{p:[x,1.943,-1.05],s:1.5,c:EL[el].main});SH.gem(b,{p:[[-1.3,-.95,.62,.96,1.3][i],1.52,-1.05],s:.17,c:EL[el].main});
    b.add(K.cyl(.05,.07,.04,5),{p:[[-1.3,-.95,.62,.96,1.3][i],1.44,-1.05],c:PAL.woodD});
    SH.gem(b,{p:[-1.36+i*.17,1.1,.74],s:.1,c:EL[el].main});});
  fiole(b,{p:[1.32,1.943,-1.05],s:1.5,c:PAL.portal});b.add(K.box(.84,.03,.2),{p:[-1.02,1.025,.74],c:PAL.woodD});                      // présentoir des gemmes
  fiole(b,{p:[-1.3,1.01,.5],s:1.25,c:EL.bois.main});fiole(b,{p:[-1.14,1.01,.46],s:1,c:EL.feu.main});fiole(b,{p:[-.62,.91,-1.05],s:1.6,c:EL.eau.main});fiole(b,{p:[.62,.91,-1.02],s:1.6,c:EL.elec.main});
  b.add(K.box(.3,.2,.2),{p:[-1.25,1.01,-1.06],c:PAL.wood}).add(K.box(.32,.07,.22,.8,.7),{p:[-1.25,1.14,-1.06],c:PAL.woodD}).add(K.box(.06,.07,.03),{p:[-1.25,1.08,-.95],c:PAL.gold,ch:'s'});   // coffret
  for(let k=0;k<3;k++)b.add(K.box(.07,.26,.2),{p:[-.62+k*.08,1.555,-1.07],r:[0,0,k===2?-.2:0],c:[PAL.clothD,PAL.leafD,PAL.purpleD][k]});                // livres
  for(let k=0;k<3;k++)b.add(K.cyl(.035,.035,.3,5),{p:[1.22,.94+k%2*.06,-1.12+k*.07],r:[0,0,PI/2],c:PAL.cream});                                         // rouleaux
  b.group({p:[1.02,1.01,.68],r:[0,-.35,0]},b=>{b.add(K.cyl(.07,.1,.03,6),{p:[0,.015,0],c:PAL.bronze,ch:'s'}).add(K.cyl(.014,.02,.38,5,{open:true}),{p:[0,.22,0],c:PAL.bronze,ch:'s'}).add(K.oct(.032),{p:[0,.43,0],c:PAL.gold,ch:'s'});
    b.group({p:[0,.39,0],r:[0,0,.13]},b=>{b.add(K.box(.54,.018,.018),{c:PAL.bronzeL,ch:'s'});
      for(const sd of[-1,1])b.group({p:[sd*.26,0,0],r:[0,0,-.13]},b=>{for(let k=0;k<3;k++)b.add(K.tube([[0,0,0],[.09*Math.sin(k*2.1),-.2,.09*Math.cos(k*2.1)]],.005,3,{open:true}),{c:PAL.bronzeL,ch:'s'});
        b.add(K.cyl(.1,.06,.03,6),{p:[0,-.215,0],c:PAL.bronze,ch:'s'});
        if(sd<0)SH.gem(b,{p:[0,-.15,0],s:.1,c:PAL.crystal});else for(let k=0;k<3;k++)b.add(K.cyl(.03,.03,.012,6),{p:[(k-1)*.03,-.195+k*.012,(k%2)*.03],c:PAL.gold,ch:'s'});});});});
  for(let k=0;k<4;k++)b.add(K.cyl(.035,.035,.014,6),{p:[.5+(k%2)*.012,1.017+k*.014,.82],c:PAL.gold,ch:'s'});b.add(K.cyl(.035,.035,.014,6),{p:[.6,1.017,.76],c:PAL.gold,ch:'s'});   // pile de pièces
  caisse(b,{p:[-1.24,0,-.4],a:.56,r:[0,.12,0]});caisse(b,{p:[-1.27,.56,-.42],a:.4,r:[0,-.3,0],c:PAL.plank});sac(b,{p:[-1.22,0,.1],s:.9});
  tonneau(b,{p:[1.22,0,-.38],s:.95});[[PAL.cloth,.1,.5],[PAL.purple,-.08,-.3],[PAL.cream,.04,1.9]].forEach((q,k)=>b.add(K.cyl(.06,.06,.95,6),{p:[1.22+q[1],1.1,-.38+(k-1)*.09],r:[.12*Math.cos(q[2]),0,.16*Math.sin(q[2])],c:q[0],jit:.06}));
  sac(b,{p:[1.26,0,.12],s:.75,r:[0,1,0],c:PAL.sand});
  lanterne(b,{p:[1.25,2.24,1.06]});lanterne(b,{p:[-1.25,2.24,1.06],s:.85});
  b.group({p:[0,2.58,1.1],r:[.1,0,0]},b=>{b.add(K.box(1.34,.46,.05),{c:PAL.woodL,jit:.05}).add(K.box(1.42,.06,.07),{p:[0,.23,0],c:PAL.woodD}).add(K.box(1.42,.06,.07),{p:[0,-.23,0],c:PAL.woodD});
    b.add(K.cyl(.15,.15,.03,8),{p:[0,0,.035],r:[PI/2,0,0],c:PAL.gold,ch:'s'});glyphe(b,6,{p:[0,0,.054],s:.17,c:PAL.goldD,ch:'s',w:.18});
    SH.gem(b,{p:[-.42,0,.03],s:.19,c:PAL.crystal});fiole(b,{p:[.42,-.13,.05],s:1.5,c:PAL.portal});
    for(const sx of[-1,1])b.add(K.box(.05,.34,.05),{p:[sx*.55,-.36,-.02],c:PAL.woodD});});
  return{parts:[{name:'body',b}],bake:SOL,npc:[0,-.3]};};
MODELS['set.marchand']=ctx=>{const b=K.make(81),hd=K.make(82),ar=K.make(83),V=PAL.purple,VD=PAL.purpleD,SK=PAL.skin;
  b.add(K.lathe([[.4,0],[.41,.05],[.36,.3],[.36,.62],[.37,.82],[.33,1.02],[.25,1.18],[.15,1.28],[.09,1.31]],9),{c:VD,c2:V,jit:.06});
  b.add(K.lathe([[.405,0],[.428,.06],[.398,.13]],9),{c:PAL.goldD,ch:'s'}).add(K.lathe([[.17,1.25],[.2,1.29],[.12,1.33]],9),{c:PAL.gold,ch:'s'});
  b.add(K.lathe([[.372,.7],[.392,.745],[.372,.79]],9),{c:PAL.dirtD}).add(K.box(.11,.11,.035),{p:[0,.745,.385],c:PAL.gold,ch:'s'}).add(K.box(.05,.05,.04),{p:[0,.745,.39],c:PAL.dirtD});
  [[-.16,.42,.33,.05],[.14,.24,.36,.04],[-.05,.56,.37,.035],[.2,.52,.31,.045]].forEach(q=>b.add(K.oct(1),{p:[q[0],q[1],q[2]],s:[q[3],q[3],.012],c:PAL.gold,ch:'s',jit:0}));
  b.sym(sd=>{b.add(K.box(.15,.09,.28,.8,.45),{p:[sd*.15,.045,.34],c:PAL.dirtD});b.add(K.cone(.04,.1,4),{p:[sd*.15,.1,.47],r:[-.6,0,0],c:PAL.dirtD});});       // souliers à pointe
  b.add(K.tube([[-.2,1.2,.15],[.03,1.02,.35],[.28,.84,.3],[.4,.72,.1]],.026,4),{c:PAL.dirt});
  b.group({p:[.43,.6,.1],r:[0,.45,-.08]},b=>{b.add(K.box(.26,.24,.12,.92,.9),{c:PAL.dirt,jit:.06}).add(K.box(.27,.11,.13),{p:[0,.085,.005],c:PAL.dirtD}).add(K.box(.055,.06,.02),{p:[0,.03,.07],c:PAL.gold,ch:'s'});});
  b.add(K.tube([[.25,1.19,0],[.43,.98,.06],[.36,.9,.3]],[.1,.1,.125],6),{c:VD,c2:V});b.add(K.cyl(.13,.13,.04,6),{p:[.355,.895,.31],r:[1.3,0,0],c:PAL.goldD,ch:'s'});
  b.add(K.ico(.075,0),{p:[.345,.89,.38],c:SK});b.add(K.cyl(.03,.03,.014,5,{open:true}),{p:[.4,.9,.42],r:[0,0,.6],c:PAL.gold,ch:'s'});
  b.add(K.lathe([[.04,0],[.052,.05],[.02,.11],[.02,.16]],5,{capB:true}),{p:[.33,.93,.4],c:PAL.crystalD,c2:PAL.rune,ch:'g',jit:.04});b.add(K.cone(.026,.05,4),{p:[.33,1.105,.4],c:PAL.plank});
  hd.add(K.ico(.215,1),{p:[0,1.5,.02],s:[1,1.02,.98],c:SK,c2:K.mix(SK,0xffffff,.18),jit:.03});
  hd.add(K.sph(.078,6,4),{p:[0,1.465,.235],s:[1,.95,1.15],c:K.mix(SK,PAL.cloth,.32),flat:false,jit:0});
  hd.add(K.box(.1,.03,.04),{p:[0,1.375,.2],c:PAL.clothD});                                                                             // sourire sous la moustache
  hd.sym(sd=>{SH.eye(hd,{p:[sd*.097,1.555,.178],r:.07,rot:[-.1,sd*.22,0]});
    hd.add(K.box(.14,.05,.07,.9,.8),{p:[sd*.105,1.645,.19],r:[.1,sd*.2,sd*.3],c:PAL.white});
    hd.add(K.cone(.075,.3,5),{p:[sd*.15,1.395,.2],r:[.25,0,-sd*1.9],c:PAL.white,c2:PAL.bone});
    hd.add(K.box(.05,.11,.07,.7,.7),{p:[sd*.215,1.5,.01],c:K.mix(SK,PAL.cloth,.15)});
    hd.add(K.cone(.11,.36,5),{p:[sd*.17,1.27,.1],r:[PI-.1,0,-sd*.28],c:PAL.white,c2:PAL.boneD});
    hd.add(K.ico(.1,0),{p:[sd*.17,1.47,-.1],s:[1,1.5,1],c:PAL.white});});
  hd.add(K.cone(.21,.66,7),{p:[0,1.1,.16],r:[PI+.14,0,0],s:[1,1,.72],c:PAL.white,c2:PAL.boneD});hd.add(K.cone(.13,.4,5),{p:[0,1.2,.25],r:[PI+.3,0,0],c:PAL.white,c2:PAL.bone});
  hd.add(K.lathe([[.2,1.63],[.44,1.6],[.46,1.635],[.225,1.705],[.17,1.87],[.1,1.99]],9),{c:VD,c2:V,jit:.06});
  hd.add(K.tube(K.curve([[0,1.96,0],[.02,2.08,-.03],[.1,2.15,-.08],[.21,2.12,-.11]],4),[.105,.08,.055,.03,0],5),{c:V});
  hd.add(K.lathe([[.228,1.7],[.24,1.735],[.205,1.77]],9),{c:PAL.goldD,ch:'s'}).add(K.box(.09,.085,.03),{p:[0,1.735,.225],r:[-.3,0,0],c:PAL.gold,ch:'s'});
  hd.add(K.oct(1),{p:[.13,1.88,.1],r:[-.3,.9,0],s:[.04,.04,.012],c:PAL.gold,ch:'s',jit:0}).add(K.oct(1),{p:[-.1,1.82,.14],r:[-.3,-.6,0],s:[.03,.03,.012],c:PAL.gold,ch:'s',jit:0});
  ar.add(K.tube([[-.25,1.19,0],[-.47,1.22,.04],[-.6,1.45,.1],[-.62,1.63,.12]],[.1,.1,.125,.15],6),{c:VD,c2:V});ar.add(K.cyl(.155,.15,.045,6),{p:[-.622,1.645,.122],r:[.1,0,.08],c:PAL.goldD,ch:'s'});
  ar.add(K.ico(.08,0),{p:[-.63,1.73,.13],s:[1,1.1,.55],c:SK});
  for(let k=0;k<4;k++)ar.add(K.box(.032,.1+(k===1||k===2?.02:0),.03,.8,.8),{p:[-.63+(k-1.5)*.04,1.83+(k===1||k===2?.01:0),.13],r:[0,0,-(k-1.5)*.13],c:SK});
  ar.add(K.box(.032,.085,.03,.8,.8),{p:[-.545,1.75,.14],r:[0,0,-1],c:SK});
  ar.add(K.cyl(.024,.024,.018,5,{open:true}),{p:[-.61,1.805,.13],c:PAL.gold,ch:'s'}).add(K.oct(.018),{p:[-.61,1.805,.155],c:PAL.cloth,ch:'s'});
  ar.add(K.cyl(.024,.024,.018,5,{open:true}),{p:[-.69,1.8,.13],r:[0,0,.2],c:PAL.gold,ch:'s'}).add(K.oct(.018),{p:[-.69,1.8,.155],c:PAL.crystal,ch:'s'});
  return{parts:[{name:'body',b},{name:'arm',b:ar,parent:'body',pivot:[-.26,1.2,0],anim:[{k:'rot',axis:'z',amp:.25,sp:3}]},{name:'head',b:hd,parent:'body',pivot:[0,1.3,0],anim:[{k:'rot',axis:'z',amp:.06,sp:1.5}]}],
    bake:{ground:.18,groundH:.8},scale:.9};};

MODELS['set.lanterne']=ctx=>{const b=K.make(95);
  b.add(K.cyl(.065,.09,2.6,6),{p:[0,1.3,0],r:[0,0,.02],c:PAL.woodD,c2:PAL.wood}).add(K.cone(.1,.13,4),{p:[-.05,2.66,0],c:PAL.woodD});
  b.add(K.box(.78,.07,.07),{p:[.3,2.44,0],c:PAL.wood}).add(K.box(.52,.05,.05),{p:[.17,2.22,0],r:[0,0,.8],c:PAL.wood});                                  // potence et jambe de force
  b.add(K.cyl(.09,.09,.08,6,{open:true}),{p:[-.045,2.3,0],c:PAL.rope}).add(K.cyl(.008,.008,.12,3,{open:true}),{p:[.6,2.35,0],c:PAL.iron});
  lanterne(b,{p:[.6,2.3,0],s:1.15});
  b.add(K.rock(.22,3,0,.3),{p:[.13,.08,.1],c:PAL.stone}).add(K.rock(.18,5,0,.3),{p:[-.14,.06,-.08],c:CALCD});
  return{parts:[{name:'body',b}],bake:SOL,lamp:[.6,1.99,0]};};
MODELS['set.statue']=ctx=>{const b=K.make(94),PA=K.mix(PAL.stone,PAL.moss,.2),PB=K.mix(PAL.stoneL,PAL.moss,.1),PD=K.mix(PAL.stoneD,PAL.moss,.2);
  b.add(K.box(1.75,.3,1.75,.95,.95),{p:[0,.15,0],c:PAL.stoneD}).add(K.box(1.42,.56,1.42,.97,.97),{p:[0,.58,0],c:PAL.stone}).add(K.box(1.58,.15,1.58,.94,.94),{p:[0,.93,0],c:PAL.stoneL});   // socle à trois assises
  for(let k=0;k<3;k++)glyphe(b,k*4+3,{p:[(k-1)*.38,.58,.705],s:.26,c:PAL.stoneDD,ch:'m',w:.15});
  b.add(K.lathe([[.64,1],[.57,1.3],[.48,2],[.46,2.6],[.54,3],[.44,3.24],[.2,3.4]],8),{s:[1,1,.8],c:PA,c2:PB,jit:.06});                                    // robe
  for(const q of[[-.26,.3],[.03,.42],[.3,.28]])b.add(K.box(.09,1.5,.09,.6,.6),{p:[q[0],1.76,q[1]],r:[.07,0,q[0]*.12],c:PD});                              // plis
  b.add(K.lathe([[.5,2.42],[.53,2.5],[.5,2.58]],8),{s:[1,1,.82],c:PD});                                                                                 // ceinture
  b.add(K.box(1.3,.34,.64,.72,.7),{p:[0,3.14,-.02],c:PB}).add(K.box(1.0,.9,.12,.8,.6),{p:[0,2.6,-.38],r:[.08,0,0],c:PD});                                // mantelet, cape
  b.sym(sd=>{b.add(K.box(.36,.2,.5,.8,.8),{p:[sd*.56,3.3,0],r:[0,0,-sd*.25],c:PA});                                                                    // épaulières
    b.add(K.tube([[sd*.56,3.12,.06],[sd*.5,2.62,.34],[sd*.13,2.36,.52]],[.2,.17,.14],6),{c:PA,c2:PB});});                                               // bras
  b.add(K.lathe([[.3,3.28],[.37,3.52],[.35,3.76],[.2,3.96],[0,4.02]],7),{s:[1,1,1.12],p:[0,0,.02],c:PA,c2:PB,jit:.06});                                  // capuchon
  b.add(K.box(.36,.4,.1,.8,1),{p:[0,3.56,.36],c:PAL.stoneDD}).add(K.box(.5,.1,.16,.9,.6),{p:[0,3.8,.36],r:[.3,0,0],c:PB});                               // visage dans l'ombre, bord du capuchon
  b.add(K.box(.36,.2,.24),{p:[0,2.34,.54],c:PB});                                                                                                       // mains jointes sur la garde
  bloc1(b,[[-.12,2.12],[.12,2.12],[.12,1.26],[0,1.02],[-.12,1.26]],.5,.07,1,{c:K.mix(PAL.stoneL,PAL.white,.4)});                                                            // épée : lame, garde, fusée, pommeau
  b.add(K.box(.74,.1,.14),{p:[0,2.16,.535],c:PD}).add(K.cyl(.05,.05,.3,5),{p:[0,2.52,.535],c:PD}).add(K.oct(.1),{p:[0,2.72,.535],c:PB});
  b.add(K.cyl(.13,.13,.05,6),{p:[0,2.92,.4],r:[PI/2-.12,0,0],c:PAL.bronze}).add(K.oct(1),{p:[0,2.92,.43],s:[.085,.11,.05],c:PAL.rune,ch:'g',jit:0});         // gemme lumineuse sertie
  mousse(b,[-.5,1,.45],.3,3);mousse(b,[.45,3.3,-.1],.22,5);mousse(b,[.62,.3,.6],.26,8);
  lierre(b,[[-.95,0,.5],[-.74,.5,.72],[-.5,1,.74],[-.42,1.6,.44],[-.5,2.2,.42]],{n:7});
  return fixe(b);};
MODELS['set.colonne']=ctx=>{const b=K.make(92);
  b.add(K.box(1.1,.2,1.1,.94,.94),{p:[0,.1,0],c:PAL.stoneD}).add(K.lathe([[.5,.2],[.52,.27],[.42,.36]],8),{c:PAL.stone});
  [[.4,.6],[.385,.6],[.37,.6],[.355,.52]].forEach((q,k)=>{const y=.36+k*.6,a0=k*.25,r=q[0];b.add(K.lathe([[r,y],[r-.012,y+q[1]]],8,{capT:true,a0}),{c:[CALC,PAL.stoneL,CALCD,PAL.stoneL][k],jit:.06});
    for(let i=0;i<8;i++)b.group({r:[0,a0+(i+.5)/8*TAU,0]},b=>b.group({p:[0,y+q[1]/2,r*.924+.004]},b=>trait(b,0,-q[1]*.4,0,q[1]*.4,.07,{c:PAL.stoneD,jit:0})));});    // cannelures
  b.add(K.cyl(.14,.33,.34,5),{p:[.05,2.86,-.04],r:[.1,.4,.12],c:CALCD});                                                                                  // cassure
  b.group({p:[1.05,.3,.45],r:[1.25,.5,.3]},b=>{b.add(K.box(.92,.16,.92),{p:[0,.2,0],c:PAL.stoneL});b.add(K.lathe([[.34,-.1],[.45,.12]],8),{c:CALC});});   // chapiteau tombé
  b.add(K.cyl(.34,.35,.5,8),{p:[-.95,.33,.6],r:[PI/2,0,.7],c:CALCD,jit:.06}).add(K.rock(.2,4,0,.3),{p:[.4,.1,.95],c:PAL.stone});
  return fixe(b);};
MODELS['set.arche']=ctx=>{const b=K.make(93);
  b.sym(sd=>{b.add(K.box(1.02,.3,1.02,.94,.94),{p:[sd*1.5,.15,0],c:PAL.stoneD});
    for(let k=0;k<4;k++)b.add(K.box(.8-k*.015,.74,.8-k*.015,.97,.97),{p:[sd*1.5+(b.rnd()-.5)*.04,.67+k*.75,(b.rnd()-.5)*.04],r:[0,(b.rnd()-.5)*.1,0],c:K.shade(PIERRES[(k+(sd>0?1:2))%4],.94+b.rnd()*.1),jit:.05});
    b.add(K.box(.72,.22,.72,1.3,1.3),{p:[sd*1.5,3.41,0],c:PAL.stoneL});glyphe(b,sd>0?5:2,{p:[sd*1.5,1.42,.41],s:.34,c:PAL.stoneDD,ch:'m',w:.15});});
  bloc2(b,[[-2.05,3.52],[.1,3.52],[.3,3.7],[.05,3.84],[.24,4.02],[-2.05,4.02]],.84,.95,{c:CALC,jit:.05});                                                // linteau : moitié gauche
  b.group({p:[1.9,3.52,0],r:[0,0,.09]},b=>bloc2(b,[[-1.42,0],[.15,0],[.15,.5],[-1.3,.5],[-1.52,.32],[-1.28,.2]],.84,.95,{c:PAL.stoneL,jit:.05}));          // moitié droite, affaissée
  for(let k=0;k<3;k++)glyphe(b,k*5+1,{p:[-1.5+k*.55,3.77,.436],s:.3,c:PAL.rune,w:.14});
  b.add(K.box(.8,.5,.74,.95,.95),{p:[.5,.2,1.25],r:[.25,.5,.12],c:CALCD}).add(K.rock(.3,5,0,.3),{p:[-.4,.14,.9],c:PAL.stone}).add(K.rock(.2,8,0,.3),{p:[1.1,.1,1.5],c:PAL.stoneL}).add(K.rock(.24,2,0,.3),{p:[2.3,.1,-.5],c:CALCD});
  mousse(b,[-1.5,4.02,.1],.34,3);mousse(b,[1.2,3.98,-.1],.26,6);mousse(b,[.55,.5,1.25],.24,9);
  lierre(b,[[-2.15,0,.3],[-1.98,.8,.43],[-1.7,1.7,.44],[-1.75,2.6,.44],[-1.4,3.4,.44],[-.8,3.8,.45]],{n:9});
  return fixe(b);};
MODELS['set.caisses']=ctx=>{const b=K.make(96);
  caisse(b,{p:[-.35,0,-.12],a:.8,r:[0,.2,0]});caisse(b,{p:[-.32,.8,-.14],a:.58,r:[0,-.35,0],c:PAL.plank});caisse(b,{p:[-.36,1.38,-.12],a:.42,r:[0,.5,0]});
  tonneau(b,{p:[.6,0,.22]});sac(b,{p:[.05,0,.62],s:1.05,r:[0,.6,.12]});sac(b,{p:[-.72,0,.56],s:.85,r:[.2,2,0],c:PAL.sand});
  return fixe(b);};
MODELS['set.barriere']=ctx=>{const b=K.make(97);
  [-1.86,0,1.86].forEach((x,i)=>{b.add(K.box(.14,1.18+i%2*.08,.14,.7,.7),{p:[x,.59+i%2*.04,0],r:[(i-1)*.04,i*.5,(1-i)*.05],c:PAL.woodD,c2:PAL.wood,jit:.06});
    b.add(K.cyl(.11,.11,.07,4,{open:true}),{p:[x,.88,.02],r:[0,PI/4,0],c:PAL.rope});});
  [[-.95,.45,.03,.02],[.93,.47,-.035,-.03],[-.93,.86,-.03,.03],[.95,.84,.045,.01]].forEach((q,i)=>b.add(K.box(2+i%2*.06,.11,.045),{p:[q[0],q[1],.085],r:[0,q[3],q[2]],c:i%2?PAL.plank:PAL.wood,jit:.06}));
  b.add(K.box(.9,.1,.04),{p:[.6,.3,.16],r:[.25,.1,.5],c:PAL.plank});                                                                                     // une lisse tombée
  return fixe(b);};
}
const CITPLAN = (n, evo) => {
  n = Math.max(0, Math.round(+n) || 0);
  evo = Math.max(1, Math.min(6, Math.round(+evo) || 1));
  const PI = Math.PI,
    s = 1 + (evo - 1) / 5,
    Rin = Math.round(19.5 * s * 10) / 10,
    Rout = Math.round((Rin + 9) * 10) / 10,
    cd = Math.round((Rin - 1.7) * 10) / 10, // la distance des colonnes de lumière au centre (dans la cour, contre le rempart)
    ca = Math.min(0.42, 7.3 / cd), // leur angle : ≈ 7,3 m de part et d'autre de l'axe de la porte
    er = Math.round((Rout + 2) * 10) / 10,
    eh = Math.asin(Math.min(0.9, 9.5 / er)), // le haut : à ≈ 9,5 m de l'axe (dégage l'arc de triomphe de la porte)
    eb = eh + 2 * Math.asin(Math.min(0.9, 7.2 / er)), // le bas : une corde de 14,4 m plus loin
    P = {
      n,
      evo,
      s, // l'échelle du cercle (1 à 2)
      Rc: Math.round(16 * s * 10) / 10, // la cour : le cercle des portails du rez-de-chaussée (centre des portails)
      Rr: Math.round((Rout - 2.5) * 10) / 10, // le chemin de ronde : le cercle des portails de l'étage (côté extérieur : on passe devant eux)
      Rin, // rayon intérieur du rempart (le bord du chemin de ronde côté cour)
      Rout, // rayon extérieur du rempart = la distance du centre à la porte
      H: 9.5, // hauteur du chemin de ronde (le sol de l'étage)
      porte: { a: 0, w: 6, h: 7 }, // la grande porte : dans l'axe avant, 6 m de large, 7 m sous l'arche ; le chemin de ronde passe au-dessus
      tour: { r: 10, h: [48, 56, 64, 72, 80, 88][evo - 1] }, // la tour du milieu : rayon au sol, hauteur du sommet du cristal (Frédéric, 5/12 : « Tour x2 »)
      colonnes: [
        { a: -ca, d: cd, r: 1.5 },
        { a: ca, d: cd, r: 1.5 }
      ],
      escaliers: [
        { bas: -eb, haut: -eh, r: er, l: 3.5 },
        { bas: eb, haut: eh, r: er, l: 3.5 }
      ],
      sol: Rout + 7.5, // rayon du sol aplani (sous tout le bâtiment, escaliers et pinacles compris)
      emprise: Rout + 8.5 // rayon de l'emprise : rien d'autre ne se bâtit ni ne pousse dedans (+ le rayon de l'autre objet)
    };
  const RDC = 8,
    ETG = 10,
    dR = (2 * PI - 2 * 0.86) / (RDC - 1), // 8 places de a = 0,86 à 2π − 0,86 (37,5° entre deux)
    dE = (2 * PI - 2 * 0.72) / (ETG - 1), // 10 places de a = 0,72 à 2π − 0,72 (≈ 30,8° entre deux) : loin des colonnes de lumière
    rang = (k, d) => {
      const o = [];
      for (let i = 0; i < k; i++) o.push(PI + (i - (k - 1) / 2) * d);
      return o;
    };
  const k0 = Math.min(n, RDC),
    k1 = Math.min(Math.max(0, n - RDC), ETG),
    A = rang(k0, dR)
      .map(a => ({ a, r: P.Rc, y: 0, etage: 0 }))
      .concat(rang(k1, dE).map(a => ({ a, r: P.Rr, y: P.H, etage: 1 })));
  for (let i = RDC + ETG; i < n; i++)
    A.push({ a: PI + (i - RDC - ETG - (n - RDC - ETG - 1) / 2) * 0.42, r: P.Rout - 1.2, y: P.H, etage: 1 });
  P.portails = A.map(p => ({
    x: Math.sin(p.a) * p.r,
    z: Math.cos(p.a) * p.r,
    y: p.y,
    ry: p.a + PI,
    a: p.a,
    etage: p.etage,
    reveil: {
      x: Math.sin(p.a) * (p.r - (p.etage ? 1.9 : 3.5)),
      z: Math.cos(p.a) * (p.r - (p.etage ? 1.9 : 3.5)),
      y: p.y
    }
  }));
  P.etages = k1 > 0 || n > RDC ? 2 : 1;
  {
    const TWO = 2 * PI,
      Rc = P.Rc,
      Rin = P.Rin,
      Rout = P.Rout,
      H = P.H,
      RIM = Rin - 1.8,
      NB = Math.round(36 * s),
      rngK = seed => {
        let q = (seed | 0) || 1;
        q = (q * 2654435761) >>> 0 || 1;
        return () => {
          q ^= q << 13;
          q >>>= 0;
          q ^= q >>> 17;
          q ^= q << 5;
          q >>>= 0;
          return q / 4294967296;
        };
      },
      rnd = rngK(501), // le même hasard que le constructeur du modèle (graine 501)
      PL = rang(8, dR).map(a => ({ a, x: Math.sin(a) * Rc, z: Math.cos(a) * Rc })),
      PE = rang(10, dE).map(a => ({ a, x: Math.sin(a) * P.Rr, z: Math.cos(a) * P.Rr })),
      cols = P.colonnes.map(c => [Math.sin(c.a) * c.d, Math.cos(c.a) * c.d]),
      I = { cypres: [], bancs: [], braseros: [], fontaines: [], statues: [], obelisques: [], mats: [], gardiens: [], cypresExt: [], rempart: [], balistes: [] },
      O = [],
      ob = (x, z, r, y0, y1) => O.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, r, y0, y1]);
    const ok = (x, z, m) => {
      const r = Math.hypot(x, z);
      if (r < 15.4 || r > RIM) return false;
      if (z > 0 && Math.abs(x) < 4.2 + m) return false;
      for (const c of cols) if (Math.hypot(x - c[0], z - c[1]) < 3.6 + m) return false;
      for (const p of PL) {
        const sa = Math.sin(p.a),
          ca = Math.cos(p.a),
          t = x * sa + z * ca,
          q = Math.abs(x * ca - z * sa);
        for (const rr of [Rc, Rc - 1.5, Rc - 3, Rc - 4.5]) if (Math.hypot(x - sa * rr, z - ca * rr) < (rr === Rc ? 4.2 : 3.4) + m) return false;
        if (t > 13.5 && t < Rc && q < 2.1 + m) return false;
      }
      return true;
    };
    const pair = (m, fn, rs) => {
      for (const r of rs)
        for (let t = 0.3; t < 1.25; t += 0.06) {
          const x = Math.sin(t) * r,
            z = Math.cos(t) * r;
          if (ok(x, z, m) && ok(-x, z, m)) return fn(x, z), fn(-x, z), true;
        }
      return false;
    };
    const step = 4.4;
    for (let r = 16; r < RIM; r += step) {
      const n = Math.floor((TWO * r) / step);
      for (let j = 0; j < n; j++) {
        const t = (j * TWO) / n + (r % 7) * 0.1,
          x = Math.sin(t) * r,
          z = Math.cos(t) * r,
          q = rnd();
        if (q < 0.42 && ok(x, z, 0.9)) {
          const sc = 0.9 + rnd() * 0.5;
          I.cypres.push({ x, z, s: sc });
          ob(x, z, 0.9 * sc, 0, 6);
        } else if (q < 0.5 && ok(x, z, 0.6)) {
          I.bancs.push({ x, z, ry: t + PI / 2 });
          ob(x, z, 1.3, 0, 0.7);
        } else if (q < 0.56 && ok(x, z, 0.5)) {
          I.braseros.push({ x, z });
          ob(x, z, 0.7, 0, 2.8);
        }
      }
    }
    const nf = [0, 2, 2, 2, 4, 4][evo - 1],
      ns2 = [2, 2, 4, 4, 6, 6][evo - 1],
      no = [0, 2, 2, 2, 4, 4][evo - 1],
      st = (x, z, ry) => (I.statues.push({ x, z, ry }), ob(x, z, 1.1, 0, 6.6));
    for (let i = 0; i < nf / 2; i++) pair(2.4, (x, z) => (I.fontaines.push({ x, z }), ob(x, z, 3.8, 0, 7)), [Rin - 4 - i * 6, Rin - 9 - i * 6, 19 + i * 5]);
    st(-6.2, 15.2, 0.2);
    st(6.2, 15.2, -0.2);
    for (let i = 0; i < (ns2 - 2) / 2; i++) pair(1.8, (x, z) => st(x, z, Math.atan2(-x, -z) + PI), [Rin - 3 - i * 4, Rin - 7 - i * 4]);
    for (let i = 0; i < no / 2; i++) pair(1.6, (x, z) => (I.obelisques.push({ x, z }), ob(x, z, 1.2, 0, 12.7)), [Rin - 3.5 - i * 5, Rin - 8 - i * 5]);
    for (let z = 20; z < RIM - 2; z += 14) for (const sd of [1, -1]) (I.mats.push({ x: sd * 4.2, z }), ob(sd * 4.2, z, 0.3, 0, 6.5));
    const D10 = TWO / NB;
    for (let m = 0; m < NB; m++) {
      const am = m * D10 + 0.05;
      if (Math.abs(((am + PI) % TWO) - PI) < 0.45) continue;
      if (m % 2 === 0) {
        const x = Math.sin(am) * (Rout + 2.4),
          z = Math.cos(am) * (Rout + 2.4);
        I.cypresExt.push({ x, z, s: 1.0 });
        ob(x, z, 0.9, 0, 6);
      }
    }
    for (const sd of [1, -1]) (I.gardiens.push({ x: sd * 14.5, z: Rout + 4.8 }), ob(sd * 14.5, Rout + 4.8, 1.1, 0, 6.6));
    const kinds = ['brasero', 'banc', 'mat', 'garde', 'bac', 'lanterne', 'banc', 'brasero', 'bac', 'mat', 'lanterne', 'garde'],
      hk = { brasero: [0.7, 2.8], banc: [1.3, 0.8], mat: [0.3, 6.2], garde: [0.9, 3.8], bac: [0.9, 2.4] },
      nI = Math.floor((TWO * (Rin + 1.4)) / 4.6);
    for (let i = 0; i < nI; i++) {
      const a = (i * TWO) / nI + 0.12,
        x = Math.sin(a) * (Rin + 1.5),
        z = Math.cos(a) * (Rin + 1.5);
      if (P.colonnes.some(c => Math.abs((((a - c.a + PI) % TWO) + TWO) % TWO - PI) < 3.2 / Rin + 0.1)) continue;
      const kd = kinds[i % kinds.length];
      I.rempart.push({ k: kd, a, x, z });
      if (hk[kd]) ob(x, z, hk[kd][0], H, H + hk[kd][1]);
    }
    for (const a of evo >= 5 ? [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4] : evo >= 3 ? [PI / 4, -PI / 4] : []) {
      const x = Math.sin(a) * (Rin + 2.4),
        z = Math.cos(a) * (Rin + 2.4);
      I.balistes.push({ a, x, z });
      ob(x, z, 1.4, H, H + 2);
    }
    const NT = [4, 4, 6, 6, 8, 8][evo - 1],
      rT = [3.5, 3.7, 4, 4.3, 4.7, 5][evo - 1],
      hT = [18, 20, 22, 25, 28, 30][evo - 1],
      eb = Math.abs(P.escaliers[0].bas),
      okT = a => {
        const x = Math.sin(a) * (Rout + 1),
          z = Math.cos(a) * (Rout + 1);
        if (Math.abs((((a + PI) % TWO) + TWO) % TWO - PI) < eb + 0.12 + rT / Rout) return false;
        for (const p of PE) if (Math.hypot(x - p.x, z - p.z) < 6 + rT) return false;
        return true;
      },
      tmin = eb + 0.25 + rT / Rout,
      half = NT / 2;
    P.tourelles = [];
    for (let j = 0; j < half; j++) {
      const t0 = tmin + ((j + 0.5) * (PI - tmin)) / half;
      for (let k = 0; k < 30; k++) {
        const t = t0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.02;
        if (t < tmin || t > PI - 0.05) continue;
        if (okT(t) && okT(-t)) {
          P.tourelles.push({ a: t, d: Rout + 1, r: rT, h: hT }, { a: -t, d: Rout + 1, r: rT, h: hT });
          break;
        }
      }
    }
    for (const q of P.tourelles) ob(Math.sin(q.a) * q.d, Math.cos(q.a) * q.d, q.r * 1.2, 0, q.h);
    O.unshift([0, 0, 10.9, 0, P.tour.h]); // la tour avec son socle
    P.items = I;
    P.obstacles = O;
    P.eau = { r0: 12.2, r1: 14.0, ponts: [0, 1, 2, 3].map(j => ({ a: (j * TWO) / 4, l: 2.7 })) };
  }
  return P;
};
{
  const { PAL } = K,
    PI = Math.PI,
    PIERRE = 0xa9aab8,
    PIERRED = 0x80818f,
    PIERREL = 0xc6c7d4,
    BLEU = 0x3f5d8a,
    BLEUD = 0x2c4468,
    VIOLET = 0xb07cff,
    ARETE = 0xeadcff,
    OR = 0xe3a92f,
    ORL = 0xffd25a,
    FEN = 0xffd36b;
  const secteur = (b, r0, r1, a0, a1, y0, h, o) =>
    b.add(
      K.prism(
        [
          [r0 * Math.sin(a0), r0 * Math.cos(a0)],
          [r1 * Math.sin(a0), r1 * Math.cos(a0)],
          [r1 * Math.sin(a1), r1 * Math.cos(a1)],
          [r0 * Math.sin(a1), r0 * Math.cos(a1)]
        ],
        h,
        { y0 }
      ),
      o
    );
  const bloc = (b, poly, z0, d, o) => b.add(K.prism(poly.map(p => [p[0], -p[1]]), d, { y0: z0 }), Object.assign({ r: [PI / 2, 0, 0] }, o));
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  const tourCoin = or => {
    const t = K.make(77),
      R = 3,
      HB = 14.5;
    t.add(K.cyl(R + 0.5, R + 0.7, 1.2, 14), { p: [0, 0.6, 0], c: PIERRED, jit: 0.04 });
    for (let k = 0; k < 6; k++) t.add(K.cyl(R - k * 0.03, R - k * 0.03 + 0.03, 2.2, 14), { p: [0, 1.2 + 1.1 + k * 2.2, 0], c: K.shade(k % 2 ? PIERRE : PIERRED, 0.95 + t.rnd() * 0.1), jit: 0.04 });
    for (const y of [5, 9.5]) for (let j = 0; j < 3; j++) {
      const a = (j * 2 * PI) / 3 + 0.5;
      t.group({ p: [Math.sin(a) * R * 0.97, y, Math.cos(a) * R * 0.97], r: [0, a, 0] }, t => {
        t.add(K.box(0.9, 1.6, 0.4), { c: PIERREL, jit: 0.03 });
        t.add(K.box(0.55, 1.2, 0.5), { p: [0, 0, 0.05], c: FEN, ch: 'g', jit: 0 });
      });
    }
    t.add(K.cyl(R + 0.8, R, 1.3, 14), { p: [0, HB, 0], c: PIERREL, jit: 0.03 }); // corbeau
    t.add(K.cone(R + 1.0, 5.6, 14), { p: [0, HB + 0.65 + 2.8, 0], c: BLEUD, c2: BLEU, jit: 0.05 }); // toit bleu
    t.add(K.cyl(R + 1.05, R + 1.05, 0.25, 14), { p: [0, HB + 0.8, 0], c: or ? OR : PIERRED, ch: or ? 's' : 'm' });
    if (or) {
      t.add(K.cone(0.28, 3.6, 6), { p: [0, HB + 6.25 + 1.8, 0], c: OR, c2: ORL, ch: 's', jit: 0 });
      t.add(K.sph(0.45, 8, 6), { p: [0, HB + 6.25, 0], c: ORL, ch: 's', flat: false, jit: 0 });
    }
    return t;
  };
  MODELS['set.citadelle'] = ctx => {
    if (ctx.style !== 'pierre') return celeste(ctx);
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      P = CITPLAN(2, lvl),
      { Rin, Rout, H, porte } = P,
      b = K.make(401),
      TWO = 2 * PI,
      N = Math.round(48 * P.s),
      da = TWO / N,
      HW = H - 0.12, // hauteur du mur sous les dalles
      NC = 6; // assises
    for (let c = 0; c < NC; c++)
      for (let i = 0; i < N; i++) {
        if (i < 2 || i > N - 3) continue;
        const k = (i + c) % 2 ? 0.05 : 0,
          h = HW / NC;
        secteur(b, Rin - k, Rout + k, i * da, (i + 1) * da, c * h, h, { c: K.mix(PIERRED, PIERRE, c / (NC - 1)), jit: 0.05, ao: 0.1 });
      }
    const aI = Math.asin(porte.w / 2 / Rin),
      aO = Math.asin(porte.w / 2 / Rout);
    for (const sd of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const a = aI + ((2 * da - aI) * i) / 3;
        pts.push([sd * Rin * Math.sin(a), Rin * Math.cos(a)]);
      }
      for (let i = 3; i >= 0; i--) {
        const a = aO + ((2 * da - aO) * i) / 3;
        pts.push([sd * Rout * Math.sin(a), Rout * Math.cos(a)]);
      }
      b.add(K.prism(pts, HW), { c: PIERRE, c2: PIERRE, jit: 0.05, ao: 0.1 });
    }
    const hw = porte.w / 2,
      cy = porte.h - hw; // centre de l'arc
    bloc(b, arc(0, cy, hw, PI, 0, 10).concat([[hw, HW], [-hw, HW]]), 19.2, 5.4, { c: PIERRE, jit: 0.05 });
    const or6 = lvl >= 6,
      cf = or6 ? OR : PIERREL,
      fr = arc(0, cy, hw + 0.7, PI, 0, 10).concat([[hw + 0.7, 0], [hw, 0]], arc(0, cy, hw, 0, PI, 10), [[-hw, 0], [-hw - 0.7, 0]]);
    bloc(b, fr, Rout - 0.6, 1.1, { c: cf, ch: or6 ? 's' : 'm', jit: 0.03 });
    bloc(b, fr, Rin - 0.6, 1.1, { c: cf, ch: or6 ? 's' : 'm', jit: 0.03 });
    b.add(K.box(1.2, 1.1, 1.2, 0.8, 0.8), { p: [0, porte.h + 0.9, Rout - 0.1], c: or6 ? ORL : PIERREL, ch: or6 ? 's' : 'm' }); // clef de voûte
    if (or6) {
      b.add(K.oct(0.5), { p: [0, porte.h + 1.9, Rout + 0.1], s: [0.8, 1.1, 0.8], c: VIOLET, ch: 's' });
      for (const sd of [1, -1]) b.add(K.box(0.5, 2.2, 0.5), { p: [sd * (hw + 1.4), 1.1, Rout - 0.3], c: OR, c2: ORL, ch: 's' }); // pilastres dorés
      bloc(b, [[-hw - 1.2, porte.h + 0.2], [hw + 1.2, porte.h + 0.2], [hw + 1.2, porte.h + 0.5], [-hw - 1.2, porte.h + 0.5]], Rout - 0.45, 0.8, { c: OR, ch: 's' }); // bandeau d'or
    }
    for (let i = 0; i < N; i++) {
      secteur(b, Rin, 22, i * da, (i + 1) * da, HW, 0.12, { c: K.shade(PIERREL, 0.9 + ((i * 7) % 5) * 0.03), jit: 0.03 });
      secteur(b, 22, Rout, i * da, (i + 1) * da, HW, 0.12, { c: K.shade(PIERREL, 0.88 + ((i * 3) % 5) * 0.03), jit: 0.03 });
    }
    const NI = Math.round(96 * P.s),
      di = TWO / NI,
      ouvert = a => P.colonnes.some(c => Math.abs((((a - c.a + PI) % TWO) + TWO) % TWO - PI) < 2.4 / Rin);
    for (let i = 0; i < NI; i++) {
      const am = (i + 0.5) * di;
      if (ouvert(am)) continue;
      secteur(b, Rin, Rin + 0.5, i * di, (i + 1) * di, H, 1, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
      secteur(b, Rin - 0.08, Rin + 0.58, i * di, (i + 1) * di, H + 0.95, 0.12, { c: PIERREL, jit: 0.02 });
    }
    if (lvl < 2) for (let i = 0; i < NI; i++) secteur(b, Rout - 0.55, Rout, i * di, (i + 1) * di, H, 1.1, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
    else {
      for (let i = 0; i < NI; i++) secteur(b, Rout - 0.55, Rout, i * di, (i + 1) * di, H, 0.75, { c: K.shade(PIERRE, 0.92 + ((i * 5) % 4) * 0.03), jit: 0.04 });
      const NM = Math.round(64 * P.s),
        dm = TWO / NM;
      for (let i = 0; i < NM; i++) secteur(b, Rout - 0.6, Rout + 0.05, i * dm + dm * 0.22, i * dm + dm * 0.78, H + 0.75, 0.75, { c: PIERREL, jit: 0.04 });
    }
    for (const c of P.colonnes) {
      const x = Math.sin(c.a) * c.d,
        z = Math.cos(c.a) * c.d,
        hc = H + 3 - 0.4;
      b.add(K.cyl(c.r + 0.5, c.r + 0.65, 0.4, 16), { p: [x, 0.2, z], c: OR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, 0.45, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r, c.r, hc, 16, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x30245f, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r * 0.5, c.r * 0.5, hc, 10, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x2c2060, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r + 0.35, c.r + 0.35, 0.3, 16), { p: [x, H - 0.15, z], c: OR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, H + 0.03, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r + 0.2, 0.7, 2.2, 12), { p: [x, H - 1.4, z], c: PIERRED, c2: PIERRE, jit: 0.04 });
      b.group({ r: [0, c.a, 0] }, b => {
        const L = Rin + 0.1 - c.d;
        b.add(K.box(2.6, 0.3, L), { p: [0, H - 0.27, c.d + L / 2], c: PIERRE, jit: 0.04 });
        b.add(K.box(2.6, 0.1, L), { p: [0, H - 0.07, c.d + L / 2], c: PIERREL, jit: 0.03 });
      });
    }
    const ra = (ys, ph) => {
      const m = K.make(402 + ph);
      for (const c of P.colonnes) for (const y of ys) m.add(K.torus(c.r + 0.02, 0.09, 4, 18), { p: [Math.sin(c.a) * c.d, y, Math.cos(c.a) * c.d], r: [PI / 2, 0, 0], c: 0xe6d8ff, ch: 'g', jit: 0 });
      return m;
    };
    const h = P.tour.h,
      cH = [5.0, 6.0, 7.0, 8.0, 9.2, 11.0][lvl - 1],
      yc = h - cH / 2,
      yb = h - cH - 8,
      rr = y => 9.4 - (1.7 * y) / yb,
      a0 = -PI / 16;
    b.add(K.cyl(10.4, 10.9, 1.2, 20, { a0 }), { p: [0, 0.6, 0], c: PIERRED, jit: 0.04 });
    b.add(K.cyl(9.9, 10.4, 1.0, 20, { a0 }), { p: [0, 1.7, 0], c: PIERRE, jit: 0.04 });
    const nb = Math.round((yb - 2.2) / 2.4),
      hb = (yb - 2.2) / nb;
    for (let k = 0; k < nb; k++) {
      const y0 = 2.2 + k * hb;
      b.add(K.cyl(rr(y0 + hb), rr(y0), hb, 20, { a0 }), { p: [0, y0 + hb / 2, 0], c: K.mix(PIERRED, PIERRE, (k % 2) * 0.5 + 0.25), jit: 0.05, ao: 0.1 });
    }
    for (const f of [0.38, 0.72]) b.add(K.cyl(rr(yb * f) + 0.5, rr(yb * f) + 0.5, 0.6, 20, { a0 }), { p: [0, yb * f, 0], c: PIERREL, jit: 0.03 });
    for (let k = 0, y = 8; y < yb - 4; k++, y += 6.6)
      for (let j = k % 2 ? 1 : 0; j < 20; j += 3) {
        if (j === 0 && k === 0) continue;
        const t = (j * TWO) / 20,
          ap = rr(y) * Math.cos(PI / 20);
        b.group({ p: [Math.sin(t) * ap, y, Math.cos(t) * ap], r: [0, t, 0] }, b => {
          b.add(K.box(1.9, 3.6, 0.6), { c: PIERREL, jit: 0.03 });
          b.add(K.box(1.2, 2.9, 0.8), { p: [0, 0, 0.05], c: FEN, ch: 'g', jit: 0 });
        });
      }
    b.group({ p: [0, 2.2, rr(2.5) * Math.cos(PI / 20) - 0.2] }, b => {
      b.add(K.box(5.0, 6.4, 1.0), { p: [0, 3.2, 0.3], c: PIERREL, jit: 0.03 });
      b.add(K.box(3.4, 5.4, 1.1), { p: [0, 2.7, 0.35], c: 0x3a4249, jit: 0 });
    });
    b.add(K.cyl(10.0, 7.6, 2.2, 20, { a0 }), { p: [0, yb + 1.1, 0], c: PIERREL, jit: 0.03 });
    b.add(K.cyl(10.0, 10.0, 0.5, 20, { a0 }), { p: [0, yb + 2.45, 0], c: PIERRE, jit: 0.03 });
    for (let j = 0; j < 20; j++) {
      const t = (j * TWO) / 20;
      b.add(K.box(2.2, 1.7, 1.2), { p: [Math.sin(t) * 9.5, yb + 3.55, Math.cos(t) * 9.5], r: [0, t, 0], c: PIERREL, jit: 0.04 });
    }
    b.add(K.cyl(2.8, 4.2, 1.6, 12), { p: [0, yb + 2.7 + 0.8, 0], c: PIERRE, jit: 0.04 });
    for (let j = 0; j < 4; j++) {
      const t = (j * TWO) / 4 + PI / 4;
      b.add(K.cone(0.6, 4.6, 5), { p: [Math.sin(t) * 3.0, yb + 4.3 + 2.3, Math.cos(t) * 3.0], c: OR, c2: ORL, ch: 's', jit: 0 });
    }
    if (lvl >= 5)
      for (let j = 0; j < 4; j++) {
        const t = (j * TWO) / 4 + PI / 4,
          yt = yb - 2,
          bh = 11,
          ap = rr(yt) * Math.cos(PI / 20) + 0.4,
          tilt = Math.atan(1.7 / yb);
        b.group({ p: [Math.sin(t) * ap, yt, Math.cos(t) * ap], r: [0, t, 0] }, b => {
          b.add(K.cyl(0.14, 0.14, 4.2, 5), { r: [0, 0, PI / 2], c: OR, ch: 's', jit: 0 });
          b.group({ r: [-tilt, 0, 0] }, b => {
            const pg = (w, y0, y1, yp) => [[-w, y0], [w, y0], [w, y1], [0, yp], [-w, y1]];
            bloc(b, pg(1.95, -0.1, -bh, -bh - 2.2).reverse(), 0, 0.15, { c: OR, ch: 's', jit: 0 });
            bloc(b, pg(1.6, -0.45, -bh + 0.3, -bh - 1.5).reverse(), 0.03, 0.22, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
            b.add(K.oct(0.5), { p: [0, -4.5, 0.3], s: [0.8, 1.3, 0.5], c: ORL, ch: 'g', jit: 0 });
          });
        });
      }
    if (lvl >= 3) {
      const tc = tourCoin(lvl >= 6);
      for (const a of [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4]) b.use(tc, { p: [Math.sin(a) * (Rout + 1.5), 0, Math.cos(a) * (Rout + 1.5)], r: [0, a, 0] });
    }
    const cr = K.make(403),
      w = cH * 0.27;
    cr.group({ p: [0, yc, 0] }, cr => {
    cr.add(K.oct(1), { s: [w, cH / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
    const V = [[0, cH / 2, 0], [w, 0, 0], [0, 0, w], [-w, 0, 0], [0, 0, -w], [0, -cH / 2, 0]];
    for (const [i, j] of [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]])
      cr.add(K.tube([V[i], V[j]], 0.05, 3), { c: ARETE, ch: 'g', jit: 0 });
    cr.add(K.oct(1), { s: [w * 1.35, cH * 0.62, w * 1.35], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
    });
    const parts = [
      { name: 'body', b, bake: { ground: 0.12, groundH: 0.8 } },
      { name: 'cristal', b: cr, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.18, sp: 1.1 }] },
      { name: 'monte1', b: ra([1.7, 8.1], 0), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0 }] },
      { name: 'monte2', b: ra([4.9, 11.3], 1), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0, ph: PI }] }
    ];
    let anneau = null;
    if (lvl >= 3) {
      const R = [0, 0, 2.7, 4.3, 5.0, 6.4][lvl - 1],
        an = K.make(404);
      an.group({ p: [0, yc, 0], r: [0.3, 0, 0.12] }, an => {
        an.add(K.torus(R, 0.13 + R * 0.02, 5, 28), { r: [PI / 2, 0, 0], c: OR, c2: ORL, ch: 's', jit: 0.03 });
        for (let j = 0; j < 8; j++) {
          const t = (j * TWO) / 8;
          an.add(K.oct(0.16 + R * 0.03), { p: [Math.sin(t) * R, 0, Math.cos(t) * R], c: 0xfff0b0, ch: 'g', jit: 0 });
        }
      });
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: lvl >= 4 ? -0.35 : -0.5 }] });
      anneau = { part: 'anneau', p: [0, yc, 0], R };
    }
    return { parts, lueur: [0, yc, 0], cristal: { part: 'cristal', p: [0, yc, 0], h: cH }, anneau, scale: 1 };
  };

  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff;
  const colonne = (b, p, h, r, or) => {
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.3, r * 2.7), { p: [0, 0.15, 0], c: MARD, jit: 0.02 });
      b.add(K.cyl(r * 0.86, r, h - 0.6, r < 0.9 ? 6 : 8, { open: true }), { p: [0, 0.3 + (h - 0.6) / 2, 0], c: MARD, c2: MAR, jit: 0.02 });
      b.add(K.box(r * 2.7, 0.3, r * 2.7), { p: [0, h - 0.15, 0], c: or ? DOR : MAR, ch: or ? 's' : 'm', jit: 0.02 });
    });
  };
  const tourelle = (r, ht, lvl, or) => {
    const T = K.make(601 + lvl),
      TWO = 2 * PI,
      R = 1.08 * r,
      f = R / 6.9,
      Q = 1.5 * f,
      ct = 0.15 * ht,
      y4 = ht - ct - 1.8 * f - 6.4 * Q,
      y0 = 0.7,
      h1 = 0.55 * (y4 - y0),
      y1 = y0 + h1,
      nw = lvl >= 3 ? 6 : 4,
      OSx = or ? 's' : 'm',
      aw = (hw, hh, n) => [[-hw, 0], [hw, 0]].concat(arc(0, hh, hw, 0, PI, n));
    T.add(K.cyl(r * 1.22, r * 1.26, 0.4, 12), { p: [0, 0.2, 0], c: MARD, jit: 0.02 });
    T.add(K.cyl(r * 1.1, r * 1.2, 0.3, 12), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
    T.add(K.cyl(r, r, h1, 12), { p: [0, y0 + h1 / 2, 0], c: MAR, jit: 0.02 });
    const hw = 0.2 * r,
      hh = h1 * 0.45,
      ap = r * Math.cos(PI / 12);
    for (let j = 0; j < nw; j++) {
      const t = (j * TWO) / nw + PI / nw;
      T.group({ p: [Math.sin(t) * ap, y0 + h1 * 0.28, Math.cos(t) * ap], r: [0, t, 0] }, T => {
        bloc(T, aw(hw + 0.12, hh + 0.1, 4), -0.05, 0.25, { c: MARD, jit: 0.02 });
        bloc(T, aw(hw, hh, 4), 0, 0.27, { c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
      });
    }
    T.add(K.cyl(r * 1.16, r * 1.16, 0.5, 12), { p: [0, y1 + 0.25, 0], c: MAR, jit: 0.02 });
    if (or) T.add(K.cyl(r * 1.18, r * 1.18, 0.14, 12), { p: [0, y1 + 0.4, 0], c: DOR, ch: 's', jit: 0 });
    const yl = y1 + 0.5,
      hl = y4 - 0.7 - yl,
      nc = lvl >= 3 ? 8 : 6;
    T.add(K.cyl(r * 0.6, r * 0.6, hl, 10), { p: [0, yl + hl / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < nc; j++) {
      const t = (j * TWO) / nc + PI / nc;
      colonne(T, [Math.sin(t) * r * 0.9, yl, Math.cos(t) * r * 0.9], hl, Math.max(0.26, 0.085 * r), or);
    }
    T.add(K.cyl(r * 1.04, r * 1.04, 0.7, 12), { p: [0, y4 - 0.35, 0], c: MAR, jit: 0.02 });
    if (or) T.add(K.cyl(r * 1.06, r * 1.06, 0.14, 12), { p: [0, y4 - 0.5, 0], c: DOR, ch: 's', jit: 0 });
    const prof = [[R, y4 - 0.1], [R * 0.99, y4 + 0.5 * Q], [R * 0.9, y4 + 1.5 * Q], [R * 0.7, y4 + 2.7 * Q], [R * 0.45, y4 + 3.5 * Q], [R * 0.2, y4 + 3.9 * Q], [0.2 * R, y4 + 4.0 * Q]];
    T.add(K.lathe(prof, 14), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    if (lvl >= 3)
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        T.add(K.tube(prof.slice(1).map(q => [Math.sin(t) * (q[0] * 1.03 + 0.05), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.05)]), 0.07, 3), { c: DORL, ch: 's', jit: 0 });
      }
    T.add(K.cyl(0.2 * R, 0.24 * R, 1.6 * Q, 8), { p: [0, y4 + 4.8 * Q, 0], c: MAR, jit: 0.02 });
    T.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y4 + 6.0 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    T.add(K.sph(0.07 * R, 6, 4), { p: [0, y4 + 6.55 * Q, 0], c: DORL, ch: 'g', flat: false, jit: 0 });
    return { T, yc: ht - ct / 2, ct };
  };
  const celeste = ctx => {
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      P = CITPLAN(2, lvl),
      { Rin, Rout, H, porte } = P,
      b = K.make(501),
      TWO = 2 * PI,
      NB = Math.round(36 * P.s), // nombre de travées : même largeur (≈ 4,3 m) à chaque niveau
      D10 = TWO / NB,
      HW = H - 0.12,
      or = lvl >= 2,
      E = 3 * D10 / 2 * 1; // 15° : bord de la masse de la porte
    const gold = (x, extra) => Object.assign({ c: DOR, c2: ORL, ch: 's', jit: 0.02 }, extra || {});
    for (let i = 0; i < NB - 3; i++) {
      const a0 = E + i * D10,
        a1 = a0 + D10;
      secteur(b, Rin - 0.2, Rout + 0.3, a0, a1, 0, 0.8, { c: MARD, jit: 0.03 });
      secteur(b, Rin, Rout, a0, a1, 0.8, 7.5, { c: MAR, jit: 0.02 });
      secteur(b, Rin - 0.12, Rout + 0.12, a0, a1, 8.3, HW - 8.3, { c: MAR, jit: 0.02 });
      if (or) secteur(b, Rin - 0.14, Rout + 0.14, a0, a1, 8.7, 0.14, gold(0));
      const am = (a0 + a1) / 2;
      for (const [R, sg, hw] of [[Rout, 1, 1.55]]) {
        const ap = R * Math.cos(D10 / 2) + 0.02 * sg;
        b.group({ p: [Math.sin(am) * ap, 0, Math.cos(am) * ap], r: [0, am + (sg > 0 ? 0 : PI), 0] }, b => {
          bloc(b, [[-hw, 1.2], [hw, 1.2]].concat(arc(0, 5.6, hw, 0, PI, 6)), 0, 0.08, { c: K.shade(MARD, 0.9), jit: 0.02 });
        });
      }
    }
    for (let j = 0; j <= NB - 3; j++) {
      const a = E + j * D10;
      colonne(b, [Math.sin(a) * (Rout - 0.2), 0.8, Math.cos(a) * (Rout - 0.2)], 7.5, 0.5, or);
    }
    const aI = Math.asin(porte.w / 2 / Rin),
      aO = Math.asin(porte.w / 2 / Rout);
    for (const sd of [1, -1]) {
      const pts = [];
      for (let i = 0; i <= 3; i++) {
        const a = aI + ((E - aI) * i) / 3;
        pts.push([sd * Rin * Math.sin(a), Rin * Math.cos(a)]);
      }
      for (let i = 3; i >= 0; i--) {
        const a = aO + ((E - aO) * i) / 3;
        pts.push([sd * Rout * Math.sin(a), Rout * Math.cos(a)]);
      }
      b.add(K.prism(pts, HW), { c: MARD, c2: MAR, jit: 0.03 });
    }
    const hw = porte.w / 2,
      cy = porte.h - hw;
    bloc(b, arc(0, cy, hw, PI, 0, 12).concat([[hw, HW], [-hw, HW]]), Rin - 0.3, Rout - Rin + 0.1, { c: MAR, jit: 0.03 });
    const or6 = lvl >= 6,
      fr = arc(0, cy, hw + 0.6, PI, 0, 12).concat([[hw + 0.6, 0], [hw, 0]], arc(0, cy, hw, 0, PI, 12), [[-hw, 0], [-hw - 0.6, 0]]);
    bloc(b, fr, Rout - 0.6, 1.1, or6 ? gold(0) : { c: MAR, jit: 0.02 });
    bloc(b, fr, Rin - 0.6, 1.1, or6 ? gold(0) : { c: MAR, jit: 0.02 });
    b.add(K.box(1.0, 1.4, 1.2, 0.7, 0.8), { p: [0, porte.h + 0.7, Rout - 0.1], c: DOR, c2: ORL, ch: 's', jit: 0 }); // clef dorée
    b.add(K.oct(0.5), { p: [0, porte.h + 1.9, Rout + 0.1], s: [0.7, 1.0, 0.7], c: VIOLET, ch: 's' });
    {
      const z0 = Rout - 1.5;
      bloc(b, [[-8, 0], [-3, 0]].concat(arc(0, 4, 3, PI, 0, 10), [[3, 0], [8, 0], [8, 10.4], [-8, 10.4]]), z0, 4.5, { c: MAR, jit: 0.02 });
      bloc(b, [[-8.6, 10.4], [8.6, 10.4], [8.6, 11.5], [-8.6, 11.5]], z0, 6.3, { c: MAR, jit: 0.02 });
      if (or) bloc(b, [[-8.7, 10.9], [8.7, 10.9], [8.7, 11.15], [-8.7, 11.15]], z0, 6.4, { c: DOR, ch: 's', jit: 0 });
      bloc(b, [[-8.8, 11.5], [8.8, 11.5], [0, 15.6]], Rout + 2.4, 2.4, { c: MAR, jit: 0.02 });
      bloc(b, [[-6.6, 11.9], [6.6, 11.9], [0, 14.6]], Rout + 2.2, 2.55, { c: MARD, jit: 0.02 });
      b.add(K.oct(1), { p: [0, 13.0, Rout + 5.0], s: [0.9, 1.5, 0.6], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.oct(1), { p: [0, 13.0, Rout + 5.15], s: [0.45, 0.9, 0.4], c: VIT, ch: 'g', jit: 0 });
      for (const x of [-6.9, -4.5, 4.5, 6.9]) colonne(b, [x, 0, Rout + 3.8], 10.4, 0.85, true);
      for (const sd of [1, -1]) {
        b.add(K.box(0.3, 6.3, 2.8), { p: [sd * 2.6, 3.3, Rout + 1.0], r: [0, sd * 0.9, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
        b.group({ p: [sd * 5.7, 10.2, Rout + 3.3] }, b => {
          b.add(K.cyl(0.1, 0.1, 1.8, 5), { r: [0, 0, PI / 2], c: DOR, ch: 's', jit: 0 });
          bloc(b, [[-0.8, 0], [0.8, 0], [0.8, -6.2], [0, -7.4], [-0.8, -6.2]].reverse(), 0, 0.12, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
        });
      }
    }
    for (const sd of [1, -1]) for (const [R, hh] of [[Rout - 0.3, 0.55], [Rin + 0.3, 0.45]]) colonne(b, [sd * 4.6, 0, Math.sqrt(R * R - 4.6 * 4.6)], 8.3, hh, or);
    bloc(b, [[-5.6, 8.4], [5.6, 8.4], [5.6, 8.9], [-5.6, 8.9]], Rout - 0.9, 1.3, or ? gold(0) : { c: MAR });
    const skip = [];
    for (let m = 0; m < NB; m++) {
      const a0 = -D10 / 2 + m * D10,
        a1 = a0 + D10;
      secteur(b, Rin, Rout, a0, a1, HW, 0.12, { c: K.shade(MAR, 0.94 + (m % 3) * 0.03), jit: 0.02 });
      const op = P.colonnes.some(c => ((((c.a - a0) % TWO) + TWO) % TWO) < D10 + 0.1 && ((((c.a - a0) % TWO) + TWO) % TWO) > -0.1 ? true : Math.abs(((((c.a - (a0 + a1) / 2) + PI) % TWO) + TWO) % TWO - PI) < D10 / 2 + 0.105);
      skip.push(op);
      const am_ = (a0 + a1) / 2,
        ope = P.escaliers.some(e => Math.abs((((am_ - e.haut + PI) % TWO) + TWO) % TWO - PI) < D10 / 2 + 2.8 / Rout);
      if (!op) secteur(b, Rin, Rin + 0.7, a0, a1, H + 0.95, 0.15, { c: MAR, jit: 0.02 });
      if (!ope) secteur(b, Rout - 0.7, Rout, a0, a1, H + 0.95, 0.15, { c: MAR, jit: 0.02 });
      if (!op) b.add(K.box(0.4, 1.0, 0.4), { p: [Math.sin(a0) * (Rin + 0.35), H + 0.5, Math.cos(a0) * (Rin + 0.35)], r: [0, a0, 0], c: MAR, jit: 0.02 });
      if (!ope) b.add(K.box(0.4, 1.0, 0.4), { p: [Math.sin(a0) * (Rout - 0.35), H + 0.5, Math.cos(a0) * (Rout - 0.35)], r: [0, a0, 0], c: MAR, jit: 0.02 });
      for (let k = 1; k < 2; k++) {
        const a = a0 + (k * D10) / 2;
        if (!op) b.add(K.cyl(0.08, 0.11, 0.75, 5, { open: true }), { p: [Math.sin(a) * (Rin + 0.35), H + 0.575, Math.cos(a) * (Rin + 0.35)], c: MAR, jit: 0.02 });
        if (!ope) b.add(K.cyl(0.08, 0.11, 0.75, 5, { open: true }), { p: [Math.sin(a) * (Rout - 0.35), H + 0.575, Math.cos(a) * (Rout - 0.35)], c: MAR, jit: 0.02 });
      }
    }
    for (const e of P.escaliers) {
      const A = [Math.sin(e.bas) * e.r, Math.cos(e.bas) * e.r],
        B = [Math.sin(e.haut) * e.r, Math.cos(e.haut) * e.r],
        Lh = Math.hypot(B[0] - A[0], B[1] - A[1]),
        ry = Math.atan2(B[0] - A[0], B[1] - A[1]),
        NS = 26,
        rs = H / NS;
      b.group({ p: [A[0], 0, A[1]], r: [0, ry, 0] }, b => {
        for (let k = 1; k <= NS; k++) b.add(K.box(e.l, k * rs, Lh / NS + 0.02), { p: [0, (k * rs) / 2, ((k - 0.5) * Lh) / NS], c: k % 2 ? MAR : 0xe6dfd0, jit: 0.015 });
        for (const sd of [1, -1]) {
          b.add(K.tube([[sd * (e.l / 2 + 0.1), 1.0, 0], [sd * (e.l / 2 + 0.1), H + 1.0, Lh]], 0.09, 4), { c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
          for (let k = 0; k <= NS; k += 5) b.add(K.box(0.22, 1.0, 0.22), { p: [sd * (e.l / 2 + 0.1), k * rs + 0.5, (k * Lh) / NS], c: MAR, jit: 0.02 });
        }
      });
      b.group({ r: [0, e.haut, 0] }, b => {
        const r0 = Rout - 1.5,
          r1 = e.r + 1.9;
        b.add(K.box(4.4, H - 0.1, r1 - r0), { p: [0, (H - 0.1) / 2, (r0 + r1) / 2], c: MAR, jit: 0.02 });
        b.add(K.box(4.6, 0.2, r1 - r0), { p: [0, H - 0.1, (r0 + r1) / 2], c: 0xe6dfd0, jit: 0.02 });
        for (const sd of [1, -1]) b.add(K.box(0.3, 1.0, r1 - Rout), { p: [sd * 2.2, H + 0.5, (Rout + r1) / 2], c: MAR, jit: 0.02 });
      });
    }
    {
      for (const it of P.items.rempart) {
        const { a, x, z, k: kd } = it;
        b.group({ p: [x, H, z], r: [0, a, 0] }, b => {
          if (kd === 'brasero') {
            b.add(K.cyl(0.2, 0.3, 1.1, 5), { p: [0, 0.55, 0], c: 0x4a4f5e, jit: 0.03 });
            b.add(K.cyl(0.7, 0.32, 0.45, 7), { p: [0, 1.3, 0], c: 0x5a6074, jit: 0.03 });
            b.add(K.cone(0.55, 1.4, 5), { p: [0, 2.2, 0], c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
          } else if (kd === 'lanterne') {
            b.add(K.cyl(0.1, 0.16, 2.6, 5), { p: [0, 1.3, 0], c: 0x4a4f5e, jit: 0.03 });
            b.add(K.oct(0.35), { p: [0, 2.9, 0], s: [0.8, 1.4, 0.8], c: 0xcfb5ff, ch: 'g', jit: 0 });
          } else if (kd === 'banc') {
            b.add(K.box(2.6, 0.2, 0.7), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
            for (const sd of [1, -1]) b.add(K.box(0.3, 0.5, 0.6), { p: [sd * 1.0, 0.25, 0], c: MARD, jit: 0.02 });
          } else if (kd === 'mat') {
            b.add(K.cyl(0.08, 0.08, 6.2, 5), { p: [0, 3.1, 0], c: DOR, ch: 's', jit: 0 });
            bloc(b, [[0.1, 5.9], [1.6, 5.9], [1.6, 2.4], [0.85, 1.7], [0.1, 2.4]].reverse(), 0, 0.1, { c: 0x6b3fc0, c2: 0x8a58e0, jit: 0.03 });
          } else if (kd === 'bac') {
            b.add(K.box(1.8, 0.9, 1.8, 0.9, 0.9), { p: [0, 0.45, 0], c: MARD, jit: 0.02 });
            b.add(K.ico(0.9, 0), { p: [0, 1.5, 0], s: [1, 1.1, 1], c: 0x2f5d3a, c2: 0x3f7a4c, jit: 0.06 });
          } else {
            b.add(K.box(1.5, 0.8, 1.5, 0.9, 0.9), { p: [0, 0.4, 0], c: MARD, jit: 0.02 });
            b.add(K.cyl(0.35, 0.6, 2.2, 6), { p: [0, 1.9, 0], c: MAR, jit: 0.02 });
            b.add(K.sph(0.38, 8, 6), { p: [0, 3.3, 0], c: MAR, flat: false, jit: 0 });
            b.add(K.cone(0.1, 2.4, 4), { p: [0.55, 2.8, 0], c: DOR, ch: 's', jit: 0 });
          }
        });
      }
      for (const { a, x: bx, z: bz } of P.items.balistes)
        b.group({ p: [bx, H, bz], r: [0, a, 0] }, b => {
          b.add(K.cyl(0.6, 0.8, 0.9, 6), { p: [0, 0.45, 0], c: 0x5a6074, jit: 0.03 });
          b.add(K.box(0.3, 0.3, 3.0), { p: [0, 1.2, 0.4], r: [-0.25, 0, 0], c: 0x7b5a3a, jit: 0.03 });
          b.add(K.box(3.4, 0.2, 0.3), { p: [0, 1.5, 1.6], c: 0x7b5a3a, jit: 0.03 });
          b.add(K.tube([[-1.7, 1.5, 1.6], [0, 1.4, 0.7], [1.7, 1.5, 1.6]], 0.04, 3), { c: 0xcfd6e6, jit: 0 });
          b.add(K.cone(0.12, 1.4, 4), { p: [0, 1.5, 2.0], r: [PI / 2 - 0.25, 0, 0], c: DOR, ch: 's', jit: 0 });
        });
    }
    for (const c of P.colonnes) {
      const x = Math.sin(c.a) * c.d,
        z = Math.cos(c.a) * c.d,
        hc = H + 3 - 0.4;
      b.add(K.cyl(c.r + 0.5, c.r + 0.65, 0.4, 16), { p: [x, 0.2, z], c: DOR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, 0.45, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r, c.r, hc, 16, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x30245f, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r * 0.5, c.r * 0.5, hc, 10, { open: true }), { p: [x, 0.4 + hc / 2, z], c: 0x2c2060, c2: 0x6a58b8, ch: 'x', jit: 0 });
      b.add(K.cyl(c.r + 0.35, c.r + 0.35, 0.3, 16), { p: [x, H - 0.15, z], c: DOR, c2: ORL, ch: 's', jit: 0.02 });
      b.add(K.cyl(c.r + 0.1, c.r + 0.1, 0.1, 16), { p: [x, H + 0.03, z], c: 0xfff0b0, ch: 'g', jit: 0 });
      b.add(K.cyl(c.r + 0.2, 0.7, 2.2, 12), { p: [x, H - 1.4, z], c: MARD, c2: MAR, jit: 0.03 });
      b.group({ r: [0, c.a, 0] }, b => {
        const L = Rin + 0.1 - c.d;
        b.add(K.box(2.6, 0.3, L), { p: [0, H - 0.27, c.d + L / 2], c: MARD, jit: 0.03 });
        b.add(K.box(2.6, 0.1, L), { p: [0, H - 0.07, c.d + L / 2], c: MAR, jit: 0.02 });
      });
    }
    const ra = (ys, ph) => {
      const m = K.make(502 + ph);
      for (const c of P.colonnes) for (const y of ys) m.add(K.torus(c.r + 0.02, 0.09, 4, 18), { p: [Math.sin(c.a) * c.d, y, Math.cos(c.a) * c.d], r: [PI / 2, 0, 0], c: 0xe6d8ff, ch: 'g', jit: 0 });
      return m;
    };
    const h = P.tour.h,
      cH = [5.0, 6.0, 7.0, 8.0, 9.2, 11.0][lvl - 1],
      yc = h - cH / 2,
      Q = 1.5,
      yd0 = h - cH - 1.8 - 6.4 * Q,
      A = yd0 - 3.0,
      y0 = 3.0,
      y1 = y0 + 0.38 * A,
      y2 = y1 + 0.24 * A,
      y3 = y2 + 0.22 * A,
      y4 = yd0,
      OS = or ? 's' : 'm';
    const bal = (R, y, n) => {
      b.add(K.torus(R, 0.12, 4, 28), { p: [0, y + 0.95, 0], r: [PI / 2, 0, 0], c: MAR, jit: 0.02 });
      for (let j = 0; j < n; j++) {
        const t = (j * TWO) / n;
        b.add(K.cyl(0.08, 0.11, 0.85, 5, { open: true }), { p: [Math.sin(t) * R, y + 0.45, Math.cos(t) * R], c: MAR, jit: 0.02 });
      }
    };
    const archP = (hw, hh, n) => [[-hw, 0], [hw, 0]].concat(arc(0, hh, hw, 0, PI, n));
    for (let k = 0; k < 3; k++) b.add(K.cyl(11.6 - k * 0.6, 11.6 - k * 0.6, 0.5, 28), { p: [0, 0.25 + k * 0.5, 0], c: k % 2 ? MAR : MARD, jit: 0.02 });
    b.add(K.cyl(9.8, 10.0, 1.5, 28), { p: [0, 2.25, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8 + PI / 8;
      b.add(K.box(1.7, 3.6, 2.6, 1, 0.5), { p: [Math.sin(t) * 9.9, 1.8, Math.cos(t) * 9.9], r: [0, t, 0], c: MAR, jit: 0.02 });
    }
    const h1 = y1 - y0;
    b.add(K.cyl(8.6, 8.6, h1, 24), { p: [0, y0 + h1 / 2, 0], c: MAR, jit: 0.02 });
    const hh = Math.min(h1 * 0.55, 11),
      ap1 = 8.6 * Math.cos(PI / 24);
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12,
        t2 = t + PI / 12,
        wy = y0 + 1.0 + (h1 - 2.4 - hh) * 0.5;
      if (j > 0)
        b.group({ p: [Math.sin(t) * ap1, wy, Math.cos(t) * ap1], r: [0, t, 0] }, b => {
          bloc(b, archP(1.7, hh + 0.2, 6), -0.1, 0.35, { c: MARD, jit: 0.02 });
          bloc(b, archP(1.25, hh, 6), -0.05, 0.33, { c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
        });
      b.group({ p: [Math.sin(t2) * 8.5, y0 + (h1 - 0.5) / 2, Math.cos(t2) * 8.5], r: [0, t2, 0] }, b => {
        b.add(K.box(1.3, h1 - 0.5, 1.2), { c: MAR, jit: 0.02 });
        b.add(K.box(1.7, 0.4, 1.6), { p: [0, (h1 - 0.5) / 2 + 0.05, 0], c: or ? DOR : MARD, ch: OS, jit: 0 });
      });
    }
    b.group({ p: [0, y0, ap1] }, b => {
      bloc(b, archP(2.7, 5.2, 8), -0.1, 0.4, { c: or ? DOR : MARD, ch: OS, jit: 0 });
      bloc(b, archP(2.2, 4.8, 8), 0, 0.5, { c: 0x2a2440, jit: 0 });
    });
    b.add(K.cyl(10.0, 10.0, 0.8, 28), { p: [0, y1 + 0.4, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(10.1, 10.1, 0.2, 28), { p: [0, y1 + 0.55, 0], c: DOR, ch: 's', jit: 0 });
    bal(9.5, y1 + 0.8, 28);
    const yl = y1 + 0.8,
      hl = y2 - 1.0 - yl;
    b.add(K.cyl(5.6, 5.6, hl, 20), { p: [0, yl + hl / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < 6; j++) {
      const t = (j * TWO) / 6 + PI / 12;
      b.group({ p: [Math.sin(t) * 5.55, yl + hl / 2, Math.cos(t) * 5.55], r: [0, t, 0] }, b => bloc(b, archP(0.7, hl * 0.4, 5), 0, 0.2, { c: VIT, ch: 'g', jit: 0 }));
    }
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12 + PI / 12;
      colonne(b, [Math.sin(t) * 8.0, yl, Math.cos(t) * 8.0], hl, 0.8, or);
    }
    b.add(K.cyl(9.0, 9.0, 1.0, 28), { p: [0, y2 - 0.5, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(9.1, 9.1, 0.2, 28), { p: [0, y2 - 0.7, 0], c: DOR, ch: 's', jit: 0 });
    const h3 = y3 - y2 - 0.8;
    b.add(K.cyl(6.2, 6.4, h3, 24), { p: [0, y2 + h3 / 2, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8,
        ap = 6.25 * Math.cos(PI / 24);
      b.group({ p: [Math.sin(t) * ap, y2 + h3 * 0.6, Math.cos(t) * ap], r: [0, t, 0] }, b => {
        b.add(K.cyl(1.5, 1.5, 0.4, 10), { r: [PI / 2, 0, 0], c: or ? DOR : MARD, ch: OS, jit: 0 });
        b.add(K.cyl(1.1, 1.1, 0.5, 10), { p: [0, 0, 0.05], r: [PI / 2, 0, 0], c: VIT, ch: 'g', jit: 0 });
      });
      if (lvl >= 5 && j % 2 === 1)
        b.group({ p: [Math.sin(t) * (6.3 + 0.3), y3 - 1.6, Math.cos(t) * (6.3 + 0.3)], r: [0, t, 0] }, b => {
          const pg = (w, a1, a2, yp) => [[-w, a1], [w, a1], [w, a2], [0, yp], [-w, a2]];
          bloc(b, pg(1.7, -0.1, -h3 * 0.6, -h3 * 0.6 - 2).reverse(), 0, 0.15, { c: DOR, ch: 's', jit: 0 });
          bloc(b, pg(1.4, -0.4, -h3 * 0.6 + 0.3, -h3 * 0.6 - 1.4).reverse(), 0.03, 0.22, { c: 0x7a3fd0, c2: 0x9c62f0, jit: 0.03 });
        });
    }
    b.add(K.cyl(8.0, 8.0, 0.8, 24), { p: [0, y3 - 0.4, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(8.1, 8.1, 0.2, 24), { p: [0, y3 - 0.55, 0], c: DOR, ch: 's', jit: 0 });
    bal(7.6, y3, 24);
    const h4 = y4 - y3 - 0.9;
    b.add(K.cyl(4.0, 4.0, h4, 16), { p: [0, y3 + h4 / 2, 0], c: K.shade(MARD, 0.8), jit: 0.02 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8 + PI / 8;
      colonne(b, [Math.sin(t) * 5.6, y3, Math.cos(t) * 5.6], h4, 0.65, or);
    }
    b.add(K.cyl(6.8, 6.8, 0.9, 24), { p: [0, y4 - 0.45, 0], c: MAR, jit: 0.02 });
    if (or) b.add(K.cyl(6.9, 6.9, 0.2, 24), { p: [0, y4 - 0.6, 0], c: DOR, ch: 's', jit: 0 });
    const R = 6.9,
      yb = y4,
      prof = [[R, yb - 0.1], [R * 0.99, yb + 0.5 * Q], [R * 0.9, yb + 1.5 * Q], [R * 0.7, yb + 2.7 * Q], [R * 0.45, yb + 3.5 * Q], [R * 0.2, yb + 3.9 * Q], [1.0, yb + 4.0 * Q]];
    b.add(K.lathe(prof, 24), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    for (let j = 0; j < 12; j++) {
      const t = (j * TWO) / 12;
      b.add(K.tube(prof.slice(1).map(q => [Math.sin(t) * (q[0] * 1.03 + 0.1), q[1] + 0.05, Math.cos(t) * (q[0] * 1.03 + 0.1)]), 0.13, 4), { c: DORL, ch: 's', jit: 0 });
    }
    b.add(K.cyl(1.3, 1.5, 1.6 * Q, 10), { p: [0, yb + 4.0 * Q + 0.8 * Q, 0], c: MAR, jit: 0.02 });
    for (let j = 0; j < 4; j++) {
      const t = (j * TWO) / 4;
      b.add(K.box(0.5, 1.4 * Q, 0.3), { p: [Math.sin(t) * 1.45, yb + 4.0 * Q + 0.8 * Q, Math.cos(t) * 1.45], r: [0, t, 0], c: FEN, ch: 'g', jit: 0 });
    }
    b.add(K.cone(1.5, 0.9 * Q, 10), { p: [0, yb + 4.0 * Q + 1.6 * Q + 0.45 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    b.add(K.sph(0.4, 8, 6), { p: [0, yb + 6.55 * Q, 0], c: DORL, ch: 'g', flat: false, jit: 0 });
    b.add(K.cone(0.22, 2.2, 6), { p: [0, yb + 6.55 * Q + 1.1, 0], c: DOR, ch: 's', jit: 0 });
    const tcParts = [];
    {
      const tw = tourelle(P.tourelles.length ? P.tourelles[0].r : 3.5, P.tourelles.length ? P.tourelles[0].h : 18, lvl, or),
        angs = P.tourelles.map(q => q.a);
      angs.forEach((a, i) => {
        const x = Math.sin(a) * (Rout + 1),
          z = Math.cos(a) * (Rout + 1);
        b.use(tw.T, { p: [x, 0, z], r: [0, a, 0] });
        const cb = K.make(700 + i),
          w = 0.27 * tw.ct;
        cb.group({ p: [x, tw.yc, z] }, cb => {
          cb.add(K.oct(1), { s: [w, tw.ct / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
          cb.add(K.oct(1), { s: [w * 1.4, tw.ct * 0.62, w * 1.4], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
        });
        tcParts.push({ name: 'tc' + i, b: cb, parent: 'body', pivot: [x, tw.yc, z], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.9 }] });
      });
    }
    {
      const Rc = P.Rc,
        PL = CITPLAN(18, lvl).portails.filter(p => p.etage === 0),
        cols = P.colonnes.map(c => [Math.sin(c.a) * c.d, Math.cos(c.a) * c.d]),
        RIM = Rin - 1.8,
        PIERG = 0x8f9bb0,
        VERT = 0x2f5d3a,
        ring = (r0, r1, y, c, o) => b.add(K.lathe([[r1, y], [r0, y]], 56), Object.assign({ c, jit: 0.01 }, o || {}));
      b.add(K.cyl(Rin - 0.15, Rin - 0.15, 0.06, 64), { p: [0, 0.03, 0], c: MAR, jit: 0.02 });
      for (let r = 15, k = 0; r < Rin - 1; r += 3.2, k++) ring(r, r + 1.6, 0.075, k % 2 ? 0xc3cdda : 0xaab7c8);
      for (let r = 16.8, k = 0; r < Rin - 1; r += 3.2, k++) ring(r, r + 0.12, 0.08, DOR, { ch: 's' });
      for (let j = 0; j < 24; j++) {
        const t = (j * TWO) / 24 + PI / 24,
          r0 = 15.2,
          r1 = Rin - 2.5;
        b.group({ r: [0, t, 0] }, b => b.add(K.box(0.14, 0.03, r1 - r0), { p: [0, 0.09, (r0 + r1) / 2], c: DOR, ch: 's', jit: 0 }));
      }
      ring(12.2, 14.0, 0.06, 0x24527f, { ch: 's', jit: 0 });
      b.add(K.lathe([[12.5, 0.0], [12.5, 0.4], [12.2, 0.4], [12.2, 0.0]], 56), { c: MAR, jit: 0.02 });
      b.add(K.lathe([[14.0, 0.0], [14.0, 0.4], [13.6, 0.4], [13.6, 0.0]], 56), { c: MAR, jit: 0.02 });
      for (let j = 0; j < 4; j++) {
        const t = (j * TWO) / 4;
        b.group({ p: [Math.sin(t) * 13.1, 0, Math.cos(t) * 13.1], r: [0, t, 0] }, b => {
          b.add(K.box(3.2, 0.35, 2.7), { p: [0, 0.3, 0], c: MAR, jit: 0.02 });
          for (const sd of [1, -1]) b.add(K.box(0.25, 0.6, 2.7), { p: [sd * 1.5, 0.7, 0], c: MARD, jit: 0 });
        });
      }
      for (const p of PL) {
        const L = Rc - 4 - 13.9;
        if (L > 1) b.group({ r: [0, p.a, 0] }, b => b.add(K.box(2.6, 0.08, L), { p: [0, 0.07, 13.9 + L / 2], c: 0xd6dce6, jit: 0.02 }));
      }
      b.add(K.box(5, 0.08, Rin - 13.9), { p: [0, 0.07, (Rin + 13.9) / 2], c: 0xd6dce6, jit: 0.02 });
      for (const sd of [1, -1]) b.add(K.box(0.14, 0.09, Rin - 13.9), { p: [sd * 2.5, 0.075, (Rin + 13.9) / 2], c: DOR, ch: 's', jit: 0 });
      const ok = (x, z, m) => {
        const r = Math.hypot(x, z);
        if (r < 15.4 || r > RIM) return false;
        if (z > 0 && Math.abs(x) < 4.2 + m) return false;
        for (const c of cols) if (Math.hypot(x - c[0], z - c[1]) < 3.6 + m) return false;
        for (const p of PL) {
          const sa = Math.sin(p.a),
            ca = Math.cos(p.a),
            t = x * sa + z * ca,
            q = Math.abs(x * ca - z * sa);
          for (const rr of [Rc, Rc - 1.5, Rc - 3, Rc - 4.5]) if (Math.hypot(x - sa * rr, z - ca * rr) < (rr === Rc ? 4.2 : 3.4) + m) return false;
          if (t > 13.5 && t < Rc && q < 2.1 + m) return false;
        }
        return true;
      };
      const cypres = (x, z, s) => {
        b.add(K.cyl(0.8 * s, 0.6 * s, 0.9, 8), { p: [x, 0.45, z], c: MARD, jit: 0.02 });
        b.add(K.cone(1.0 * s, 5.2 * s, 7), { p: [x, 0.9 + 2.6 * s, z], c: VERT, c2: 0x3f7a4c, jit: 0.06 });
      };
      const brasero = (x, z) => {
        b.add(K.cyl(0.18, 0.28, 1.2, 5), { p: [x, 0.6, z], c: 0x4a4f5e, jit: 0.03 });
        b.add(K.cyl(0.65, 0.3, 0.45, 7), { p: [x, 1.4, z], c: 0x5a6074, jit: 0.03 });
        b.add(K.cone(0.5, 1.2, 5), { p: [x, 2.2, z], c: VIT, c2: 0xd6bcff, ch: 'g', jit: 0 });
      };
      const lant = (x, z) => {
        b.add(K.cyl(0.1, 0.15, 2.8, 5), { p: [x, 1.4, z], c: 0x4a4f5e, jit: 0.03 });
        b.add(K.oct(0.3), { p: [x, 3.0, z], s: [0.8, 1.3, 0.8], c: 0xcfb5ff, ch: 'g', jit: 0 });
      };
      const banc = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
          b.add(K.box(2.4, 0.2, 0.7), { p: [0, 0.55, 0], c: MAR, jit: 0.02 });
          for (const sd of [1, -1]) b.add(K.box(0.3, 0.5, 0.6), { p: [sd * 0.9, 0.25, 0], c: MARD, jit: 0.02 });
        });
      const mat = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
          b.add(K.cyl(0.08, 0.08, 6.5, 5), { p: [0, 3.25, 0], c: DOR, ch: 's', jit: 0 });
          bloc(b, [[0.1, 6.2], [1.7, 6.2], [1.7, 2.6], [0.9, 1.9], [0.1, 2.6]].reverse(), 0, 0.1, { c: 0x6b3fc0, c2: 0x8a58e0, jit: 0.03 });
        });
      const obelisque = (x, z) => {
        b.add(K.box(2.3, 0.9, 2.3), { p: [x, 0.45, z], c: MARD, jit: 0.02 });
        b.add(K.box(1.3, 9, 1.3, 0.55, 0.55), { p: [x, 5.4, z], c: MAR, jit: 0.02 });
        b.add(K.cone(0.9, 1.2, 4), { p: [x, 10.5, z], r: [0, PI / 4, 0], c: DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.5), { p: [x, 12.2, z], s: [0.7, 1.4, 0.7], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.05 });
        b.add(K.oct(0.5), { p: [x, 12.2, z], s: [1.1, 2.0, 1.1], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
      };
      const statue = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry || 0, 0] }, b => {
          b.add(K.box(2.1, 0.7, 2.1), { p: [0, 0.35, 0], c: MARD, jit: 0.02 });
          b.add(K.box(1.5, 2.8, 1.5, 0.85, 0.85), { p: [0, 2.1, 0], c: MAR, jit: 0.02 });
          b.add(K.cyl(0.4, 0.7, 2.6, 6), { p: [0, 4.7, 0], c: 0xe9e4d8, jit: 0.02 });
          b.add(K.sph(0.42, 8, 6), { p: [0, 6.2, 0], c: 0xe9e4d8, flat: false, jit: 0 });
          b.add(K.cone(0.14, 3.2, 4), { p: [0.9, 6.2, 0], r: [0, 0, -0.1], c: DOR, ch: 's', jit: 0 });
          b.add(K.cyl(0.04, 0.9, 2.2, 4), { p: [-0.7, 4.8, 0.2], c: VIT, ch: 'g', jit: 0 });
        });
      const fountain = (x, z) =>
        b.group({ p: [x, 0, z] }, b => {
          b.add(K.cyl(3.6, 3.8, 0.8, 16), { p: [0, 0.4, 0], c: MAR, jit: 0.02 });
          b.add(K.cyl(3.2, 3.2, 0.1, 16), { p: [0, 0.82, 0], c: 0x24527f, ch: 's', jit: 0 });
          b.add(K.cyl(0.5, 0.7, 2.4, 7), { p: [0, 2.0, 0], c: MAR, jit: 0.02 });
          b.add(K.lathe([[0.3, 2.6], [2.0, 3.0], [2.2, 3.4], [1.8, 3.0], [0.3, 2.5]], 12), { c: MAR, jit: 0.02 });
          b.add(K.cyl(0.35, 0.5, 1.8, 6), { p: [0, 3.9, 0], c: MAR, jit: 0.02 });
          b.add(K.lathe([[0.2, 4.7], [1.2, 5.0], [1.3, 5.3], [1.0, 5.0], [0.2, 4.6]], 10), { c: MAR, jit: 0.02 });
          b.add(K.cone(0.4, 1.6, 5), { p: [0, 6.0, 0], c: 0xbfe9ff, ch: 'x', jit: 0 });
        });
      const I = P.items;
      for (const c of I.cypres) cypres(c.x, c.z, c.s);
      for (const c of I.bancs) banc(c.x, c.z, c.ry);
      for (const c of I.braseros) brasero(c.x, c.z);
      for (const c of I.fontaines) fountain(c.x, c.z);
      for (const c of I.statues) statue(c.x, c.z, c.ry);
      for (const c of I.obelisques) obelisque(c.x, c.z);
      for (const c of I.mats) mat(c.x, c.z, 0);
      for (let z = 15; z < RIM; z += 9) for (const sd of [1, -1]) lant(sd * 3.4, z);
      for (const p of PL) for (let t = 15.5; t < Rc - 5.5; t += 8) for (const sd of [1, -1]) lant(Math.sin(p.a) * t + Math.cos(p.a) * sd * 1.9, Math.cos(p.a) * t - Math.sin(p.a) * sd * 1.9);
      const Ria = Rin * Math.cos(D10 / 2);
      for (let m = 0; m < NB; m++) {
        const am = m * D10;
        if (Math.abs(((am + PI) % TWO) - PI) < 0.3 || m % 4 !== 2) continue;
        b.group({ p: [Math.sin(am) * (Ria - 0.1), 7.4, Math.cos(am) * (Ria - 0.1)], r: [0, am + PI, 0] }, b => {
          bloc(b, [[-0.7, 0], [0.7, 0], [0.7, -4.8], [0, -5.8], [-0.7, -4.8]].reverse(), 0, 0.1, { c: DOR, ch: 's', jit: 0 });
          bloc(b, [[-0.55, -0.15], [0.55, -0.15], [0.55, -4.6], [0, -5.3], [-0.55, -4.6]].reverse(), 0.02, 0.14, { c: 0x5b34a8, c2: 0x7a4fd0, jit: 0.03 });
        });
      }
      for (const c of I.cypresExt) cypres(c.x, c.z, c.s);
      for (const c of I.gardiens) statue(c.x, c.z, 0);
      b.add(K.box(16, 0.25, 1.4), { p: [0, 0.125, Rout + 6.3], c: MAR, jit: 0.02 });
      b.add(K.box(14, 0.5, 1.2), { p: [0, 0.25, Rout + 5.4], c: MARD, jit: 0.02 });
    }
    const cr = K.make(504),
      w = cH * 0.27;
    cr.group({ p: [0, yc, 0] }, cr => {
      cr.add(K.oct(1), { s: [w, cH / 2, w], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
      const V = [[0, cH / 2, 0], [w, 0, 0], [0, 0, w], [-w, 0, 0], [0, 0, -w], [0, -cH / 2, 0]];
      for (const [i, j] of [[0, 1], [0, 2], [0, 3], [0, 4], [5, 1], [5, 2], [5, 3], [5, 4], [1, 2], [2, 3], [3, 4], [4, 1]]) cr.add(K.tube([V[i], V[j]], 0.05, 3), { c: ARETE, ch: 'g', jit: 0 });
      cr.add(K.oct(1), { s: [w * 1.35, cH * 0.62, w * 1.35], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
    });
    const parts = [
      { name: 'body', b, bake: { ground: 0.1, groundH: 0.8 } },
      { name: 'cristal', b: cr, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.18, sp: 1.1 }] },
      { name: 'monte1', b: ra([1.7, 8.1], 0), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0 }] },
      { name: 'monte2', b: ra([4.9, 11.3], 1), parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 1.2, sp: 1.0, ph: PI }] }
    ];
    for (const p of tcParts) parts.push(p);
    {
      const ec = K.make(506),
        ne = lvl >= 5 ? 4 : 3,
        re = cH * 0.55 + 3.5;
      ec.group({ p: [0, yc, 0] }, ec => {
        for (let j = 0; j < ne; j++) {
          const t = (j * TWO) / ne,
            y = (j % 2 ? 1 : -1) * cH * 0.25;
          ec.add(K.oct(1), { p: [Math.sin(t) * re, y, Math.cos(t) * re], r: [0.4, t, 0.3], s: [0.55, 1.0 + (j % 2) * 0.4, 0.55], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.06 });
          ec.add(K.oct(1), { p: [Math.sin(t) * re, y, Math.cos(t) * re], r: [0.4, t, 0.3], s: [0.9, 1.6 + (j % 2) * 0.6, 0.9], c: 0x6a3cc0, c2: 0xb890ff, ch: 'x', jit: 0 });
        }
      });
      parts.push({ name: 'eclats', b: ec, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }, { k: 'pos', axis: 'y', amp: 0.3, sp: 1.3 }] });
      const il = K.make(507),
        pos = [[0.9, 0.5, 20], [-0.8, 0.45, 24], [2.4, 0.5, 22]].slice(0, lvl >= 4 ? 3 : 2);
      for (const [a, f, y] of pos) {
        const x = Math.sin(a) * Rin * f * 1.2,
          z = Math.cos(a) * Rin * f * 1.2 - 0;
        il.add(K.cone(2.2, 3.2, 6), { p: [x, y - 1.6, z], r: [PI, 0, 0], c: 0x8a90a6, c2: 0xb8bdd0, jit: 0.06 });
        il.add(K.cyl(2.3, 2.3, 0.5, 8), { p: [x, y + 0.2, z], c: 0x86a98f, c2: 0x9cbfa4, jit: 0.05 });
        il.add(K.ico(0.8, 0), { p: [x + 1.0, y + 1.3, z], c: 0x2f5d3a, jit: 0.08 });
        il.add(K.oct(1), { p: [x - 0.4, y + 2.1, z], s: [0.5, 1.1, 0.5], c: 0x7a45e0, c2: VIOLET, ch: 's', jit: 0.05 });
      }
      parts.push({ name: 'ilots', b: il, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.7, sp: 0.6 }] });
    }
    let anneau = null;
    if (lvl >= 3) {
      const Ra = [0, 0, 2.7, 4.3, 5.0, 6.4][lvl - 1],
        an = K.make(505);
      an.group({ p: [0, yc, 0], r: [0.3, 0, 0.12] }, an => {
        an.add(K.torus(Ra, 0.13 + Ra * 0.02, 5, 28), { r: [PI / 2, 0, 0], c: DOR, c2: ORL, ch: 's', jit: 0.03 });
        for (let j = 0; j < 8; j++) {
          const t = (j * TWO) / 8;
          an.add(K.oct(0.16 + Ra * 0.03), { p: [Math.sin(t) * Ra, 0, Math.cos(t) * Ra], c: 0xfff0b0, ch: 'g', jit: 0 });
        }
      });
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [0, yc, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: lvl >= 4 ? -0.35 : -0.5 }] });
      anneau = { part: 'anneau', p: [0, yc, 0], R: Ra };
    }
    return { parts, lueur: [0, yc, 0], cristal: { part: 'cristal', p: [0, yc, 0], h: cH }, anneau, scale: 1 };
  };
  MODELS['apercu.citadelle'] = ctx => {
    const lvl = Math.max(1, Math.min(6, Math.round(+ctx.lvl) || 1)),
      n = ctx.n === undefined ? 2 : +ctx.n,
      rec = MODELS['set.citadelle'](ctx),
      P = CITPLAN(n, lvl),
      sol = K.make(405),
      po = K.make(406),
      cs = K.make(407);
    sol.add(K.cyl(P.Rout + 5.5, P.Rout + 6.1, 0.4, 72), { p: [0, -0.2, 0], c: PAL.grass, c2: PAL.grassL, jit: 0.05 });
    sol.add(K.cyl(P.Rin - 0.1, P.Rin - 0.1, 0.06, 64), { p: [0, 0.02, 0], c: 0xb9a98a, jit: 0.04 }); // la cour dallée
    sol.add(K.box(6, 0.07, 22), { p: [0, 0.03, P.Rout + 6], c: 0xb39062 });
    let pv = [0, 0, 0];
    for (const q of P.portails) {
      const pt = MODELS['set.portail']({ lvl });
      po.use(pt.parts[0].b, { p: [q.x, q.y, q.z], r: [0, q.ry, 0] });
      cs.use(pt.parts[1].b, { p: [q.x, q.y, q.z], r: [0, q.ry, 0] });
    }
    const parts = rec.parts.slice();
    parts.push({ name: 'sol', b: sol, parent: 'body', pivot: [0, 0, 0] }, { name: 'portails', b: po, parent: 'body', pivot: [0, 0, 0], bake: { ground: 0.18, groundH: 0.8 } }, { name: 'cristaux', b: cs, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.15, sp: 2 }] });
    return Object.assign({}, rec, { parts });
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const nrm = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const frame = (d, u) => {
    const Y = nrm(d),
      Z = nrm(crs(u, Y)),
      X = crs(Y, Z);
    return [Math.atan2(-Z[1], Z[2]), Math.asin(Math.max(-1, Math.min(1, Z[0]))), Math.atan2(-Y[0], X[0])];
  };
  const GANT = K.mix(PAL.dirt, PAL.sand, 0.36),
    GANT_D = K.shade(PAL.dirt, 0.86),
    CUIR = K.mix(PAL.bark, PAL.wood, 0.5),
    CUIR_D = PAL.barkD;

  const doigt = (b, ax, az, y, rf, ls, c = GANT, j = 0.07) => {
    const q = (f, rho, dy) => {
      const a = ((12 + (f - 12) * ls) * PI) / 180;
      return [(ax + rho) * Math.cos(a), y + dy, -(az + rho) * Math.sin(a)];
    };
    b.add(
      K.tube(
        [q(12, 0.0175, 0), q(98, 0.0125, 0), q(160, 0.011, -0.001), q(205, 0.0095, -0.002), q(222, 0.008, -0.002)],
        [rf * 1.1, rf * 1.22, rf * 1.08, rf * 0.92, rf * 0.55],
        5
      ),
      { c, jit: j }
    );
  };
  const paume = (b, ax, yc, c = GANT, cD = GANT_D) => {
    b.add(K.ico(0.05, 0), { p: [ax + 0.011, yc, 0.034], s: [0.44, 0.94, 1], r: [0, 0.1, 0], c, jit: 0.06 }); // dos de la main, des jointures au poignet
    b.add(K.ico(0.023, 0), { p: [-0.003, yc + 0.02, 0.04], s: [1, 1.15, 1.1], c }); // éminence du pouce
    b.add(K.ico(0.021, 0), { p: [0.006, yc - 0.022, 0.046], s: [1, 1.2, 1.1], c: cD });
  }; // talon de la main
  const bras = (b, w, a, u, len, H) => manche(b, w, a, u, len, H || teinte(null));

  const poing = (b, ra, c = GANT, cD = GANT_D) => {
    for (const q of [
      [0.03, 0.0105, 1],
      [0.009, 0.011, 1],
      [-0.012, 0.0105, 0.97],
      [-0.032, 0.0095, 0.88]
    ])
      doigt(b, ra, ra, q[0], q[1], q[2], c);
    b.add(
      K.tube(
        [
          [0.004, 0.028, 0.05],
          [-0.016, 0.046, 0.026],
          [-ra - 0.0135, 0.05, -0.002],
          [-ra - 0.004, 0.046, -0.027],
          [-ra + 0.003, 0.044, -0.033]
        ],
        [0.016, 0.0135, 0.0125, 0.0105, 0.006],
        5
      ),
      { c, jit: 0.07 }
    ); // pouce posé au-dessus de l'index
    paume(b, ra, -0.002, c, cD);
  };
  const BIAIS = frame([-0.12, 0.8, -0.59], [0.855, -0.12, -0.5]);

  const HDEF = { sleeve: 0x3a4047, sleeveD: 0x272b30, glove: 0x6b655b, gloveD: 0x3f3b35 };
  const hexa = c => (typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c);
  const teinte = ctx => {
    const H = Object.assign({}, HDEF),
      h = ctx && ctx.H;
    if (h) for (const k in HDEF) if (h[k] !== undefined && h[k] !== null) H[k] = hexa(h[k]);
    return H;
  };
  const NO = 0x26292d,
    NO_L = 0x383c42,
    NO_D = 0x17181b,
    AC = 0x434950,
    AC_L = 0x69717a,
    AC_D = 0x2c3035,
    SA = 0xa48b62,
    SA_L = 0xbea57b,
    SA_D = 0x7d6849,
    OD = 0x56603f,
    OD_L = 0x69744f,
    OD_D = 0x3d4530,
    VERRE = 0x0e2a36,
    ROUGE = 0xff3424;
  const coulEl = ctx => {
    const E = ctx && ctx.el && K.EL[ctx.el];
    if (!E) return [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D];
    return [
      K.mix(NO, E.main, 0.6),
      K.mix(NO_L, E.light, 0.55),
      K.mix(NO_D, E.dark, 0.35),
      K.mix(SA, E.main, 0.55),
      K.mix(SA_L, E.light, 0.5),
      K.mix(SA_D, E.dark, 0.45),
      K.mix(OD, E.main, 0.55),
      K.mix(OD_L, E.light, 0.5),
      K.mix(OD_D, E.dark, 0.45)
    ];
  };
  const ZR = [-PI / 2, 0, 0]; // couche l'axe Y d'une forme le long de −Z : le haut d'un cylindre ou d'un profil tourné regarde vers l'avant
  const creux = (b, ext, int, p, o) => b.add(K.lathe([int[0], ...ext, ...int.slice().reverse()], 10), Object.assign({ p, r: ZR }, o));
  const manche = (b, w, a, u, len, H) =>
    b.group({ p: w, r: frame(a, u) }, b => {
      b.add(
        K.lathe(
          [
            [0.029, -0.014],
            [0.032, 0.004],
            [0.0345, 0.022],
            [0.0375, 0.036],
            [0.038, 0.044],
            [0.033, 0.046]
          ],
          8
        ),
        { c: H.gloveD, c2: H.glove, jit: 0.03 }
      );
      b.add(K.box(0.009, 0.024, 0.03), { p: [0.033, 0.022, 0], r: [0, 0, -0.12], c: H.gloveD, jit: 0 });
      b.add(
        K.lathe(
          [
            [0.033, 0.03],
            [0.0465, 0.036],
            [0.049, 0.064],
            [0.047, 0.08],
            [0.051, 0.1],
            [0.054, 0.16],
            [0.052, 0.175],
            [0.0565, 0.19],
            [0.059, len]
          ],
          8,
          { capT: true }
        ),
        { c: K.mix(H.sleeveD, H.sleeve, 0.6), c2: H.sleeve, jit: 0.03 }
      );
      b.add(K.cyl(0.0498, 0.0498, 0.013, 8), { p: [0, 0.05, 0], c: H.sleeveD, jit: 0.02 });
      b.add(K.box(0.009, 0.032, 0.018), { p: [0.05, 0.05, 0], c: H.sleeveD, jit: 0 });
    });
  const paumeM = (b, ax, yc, H, pad) => {
    b.add(K.ico(0.05, 1), { p: [ax + 0.011, yc, 0.034], s: [0.44, 0.94, 1], r: [0, 0.1, 0], c: H.glove, jit: 0.025 });
    b.add(K.ico(0.023, 0), { p: [-0.003, yc + 0.02, 0.04], s: [1, 1.15, 1.1], c: H.glove, jit: 0.03 });
    b.add(K.ico(0.021, 0), { p: [0.006, yc - 0.022, 0.046], s: [1, 1.2, 1.1], c: H.gloveD, jit: 0.03 });
    if (pad) b.add(K.box(0.009, 0.048, 0.024), { p: [ax + 0.031, yc, 0.016], r: [0, 0.1, 0], c: H.gloveD, jit: 0 });
  };
  const poingM = (b, ra, H) => {
    for (const q of [
      [0.03, 0.0105, 1],
      [0.009, 0.011, 1],
      [-0.012, 0.0105, 0.97],
      [-0.032, 0.0095, 0.88]
    ])
      doigt(b, ra, ra, q[0], q[1], q[2], H.glove, 0.035);
    b.add(
      K.tube(
        [
          [0.004, 0.028, 0.05],
          [-0.016, 0.046, 0.026],
          [-ra - 0.0135, 0.05, -0.002],
          [-ra - 0.004, 0.046, -0.027],
          [-ra + 0.003, 0.044, -0.033]
        ],
        [0.016, 0.0135, 0.0125, 0.0105, 0.006],
        5
      ),
      { c: H.glove, jit: 0.035 }
    );
    paumeM(b, ra, -0.002, H, true);
  };
  const mainD = (b, H, TH, ax, az, index, pouce) => {
    b.group({ r: [TH, 0, 0] }, b => {
      for (const y of [0.004, -0.017, -0.037]) doigt(b, ax, az, y, y < -0.03 ? 0.0095 : 0.0105, y < -0.03 ? 0.88 : 1, H.glove, 0.035);
      paumeM(b, ax, -0.006, H, false);
    });
    b.add(K.tube(index, [0.0112, 0.0118, 0.0102, 0.0088, 0.0055], 5), { c: H.glove, jit: 0.035 });
    b.add(K.tube(pouce, [0.0155, 0.013, 0.0118, 0.0102, 0.006], 5), { c: H.glove, jit: 0.035 });
  };
  const mainG = (b, H, p, ra, w, a, u, len) =>
    b.group({ p, s: [-1, 1, 1] }, b => {
      poingM(b, ra, H);
      manche(b, [-w[0] + p[0], w[1] - p[1], w[2] - p[2]], [-a[0], a[1], a[2]], [-u[0], u[1], u[2]], len, H);
    });
  const mainSous = (b, H, z, yb, hw, a, len) => {
    const G = H.glove,
      D = H.gloveD;
    b.add(K.ico(0.026, 0), { p: [-0.004, yb - 0.011, z + 0.004], s: [1.15, 0.6, 1.45], c: G, jit: 0.03 }); // paume
    b.add(K.ico(0.02, 0), { p: [-hw - 0.006, yb - 0.006, z + 0.026], s: [0.8, 1, 1.2], c: D }); // talon de la main
    b.add(
      K.tube(
        [
          [-hw - 0.008, yb - 0.004, z + 0.03],
          [-hw - 0.011, yb + 0.012, z + 0.006],
          [-hw - 0.009, yb + 0.026, z - 0.022],
          [-hw - 0.006, yb + 0.032, z - 0.044]
        ],
        [0.0125, 0.0112, 0.0098, 0.006],
        5
      ),
      { c: G, jit: 0.035 }
    ); // pouce
    for (let i = 0; i < 4; i++) {
      const zz = z - 0.026 + i * 0.0175,
        r = i === 3 ? 0.0082 : 0.0095;
      b.add(
        K.tube(
          [
            [0.004, yb - 0.014, zz],
            [hw + 0.009, yb - 0.008, zz - 0.002],
            [hw + 0.012, yb + 0.016, zz - 0.004],
            [hw + 0.006, yb + 0.034, zz - 0.006]
          ],
          [r * 1.15, r * 1.1, r, r * 0.6],
          5
        ),
        { c: G, jit: 0.035 }
      );
    }
    manche(b, [-hw - 0.012, yb - 0.016, z + 0.05], a, [-0.75, 0.55, 0.35], len, H);
  };
  const pontet = (b, z0, z1, yc, yb, c) =>
    b.add(
      K.tube(
        [
          [0, yc, z0],
          [0, yb + 0.006, z0 - 0.004],
          [0, yb, z0 - 0.016],
          [0, yb, z1 + 0.012],
          [0, yb + 0.008, z1],
          [0, yc, z1 - 0.002]
        ],
        0.0033,
        4
      ),
      { c }
    );

  MODELS['vm.pistolet'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(91),
      TH = -0.36,
      BY = 0.058,
      SY = 0.0845;
    b.add(K.box(0.025, 0.028, 0.185, 0.88, 1), { p: [0, 0.062, -0.058], c: AC_D, c2: AC, ch: 's' });
    for (let i = 0; i < 6; i++) b.add(K.box(0.0262, 0.019, 0.0022), { p: [0, 0.0605, 0.029 - i * 0.0056], c: NO_D, jit: 0 });
    b.add(K.box(0.011, 0.0014, 0.036), { p: [0.003, 0.0763, -0.024], c: NO_D, jit: 0 });
    b.add(K.box(0.009, 0.0012, 0.03), { p: [0.003, 0.0768, -0.026], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0068, 0.0068, 0.006, 8), { p: [0, BY, -0.152], r: ZR, c: AC_L, ch: 's' });
    b.add(K.cyl(0.0046, 0.0046, 0.002, 8), { p: [0, BY, -0.1556], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.sym(sd => {
      b.add(K.box(0.0068, 0.0085, 0.008), { p: [sd * 0.0055, SY - 0.00425, 0.025], c: NO_D });
      b.add(K.box(0.0022, 0.0022, 0.001), { p: [sd * 0.0055, SY - 0.0035, 0.0292], c: 0xf2f0e6, ch: 'g', jit: 0 });
    });
    b.add(K.box(0.0034, 0.0085, 0.006), { p: [0, SY - 0.00425, -0.142], c: NO_D });
    b.add(K.box(0.0022, 0.0022, 0.001), { p: [0, SY - 0.0035, -0.1388], c: 0xf2f0e6, ch: 'g', jit: 0 });
    b.add(K.box(0.023, 0.017, 0.118), { p: [0, 0.0395, -0.087], c: NO, c2: NO_L });
    for (let i = 0; i < 3; i++) b.add(K.box(0.0236, 0.003, 0.006), { p: [0, 0.0305, -0.104 - i * 0.016], c: NO_D, jit: 0 });
    b.add(K.box(0.024, 0.017, 0.072), { p: [0, 0.0395, 0.004], c: NO, c2: NO_L });
    b.add(K.box(0.022, 0.01, 0.026), { p: [0, 0.038, 0.046], r: [-0.25, 0, 0], c: NO });
    b.add(K.box(0.002, 0.005, 0.03), { p: [-0.0124, 0.0445, -0.038], c: AC_D, ch: 's', jit: 0 });
    b.add(K.box(0.002, 0.006, 0.009), { p: [-0.0124, 0.039, -0.064], c: AC_D, ch: 's', jit: 0 });
    pontet(b, -0.03, -0.086, 0.033, 0.004, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.021, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.045, 0],
            [0, 0, 0.002],
            [0, -0.045, 0.005],
            [0, -0.06, 0.006]
          ],
          [0.021, 0.0215, 0.022, 0.022],
          6
        ),
        { s: [0.66, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.027, 0.008, 0.044), { p: [0, -0.066, 0.006], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.03, -0.012],
        [0.024, 0.028, -0.034],
        [0.013, 0.024, -0.048],
        [0.003, 0.021, -0.051],
        [-0.002, 0.02, -0.049]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.043, 0.022],
        [-0.02, 0.045, -0.006],
        [-0.019, 0.043, -0.03],
        [-0.017, 0.042, -0.04]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    b.group({ r: [TH, 0, 0], s: [-1, 1, 1] }, b => {
      for (const y of [-0.002, -0.021, -0.04]) doigt(b, 0.027, 0.037, y, y < -0.03 ? 0.0098 : 0.0108, 0.92, H.glove, 0.035);
      paumeM(b, 0.03, -0.016, H, true);
    });
    b.add(
      K.tube(
        [
          [-0.04, 0.014, 0.03],
          [-0.034, 0.024, 0.004],
          [-0.026, 0.031, -0.022],
          [-0.022, 0.033, -0.042]
        ],
        [0.0145, 0.0125, 0.0105, 0.006],
        5
      ),
      { c: H.glove, jit: 0.035 }
    );
    manche(b, [-0.046, -0.012, 0.06], [-0.55, -0.45, 0.7], [-0.6, 0.6, 0.5], 0.45, H);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.17, -0.13, -0.4, 0.05, 0.28, 0.1],
      aim: [0, -SY, -0.38],
      tip: [0, BY, -0.16]
    };
  };

  MODELS['vm.assaut'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(92),
      TH = -0.36,
      BY = 0.088,
      SY = 0.15;
    b.add(K.box(0.03, 0.036, 0.18), { p: [0, 0.053, -0.04], c: SA_D, c2: SA });
    b.add(K.box(0.032, 0.036, 0.19), { p: [0, 0.089, -0.045], c: SA, c2: SA_L });
    b.add(K.box(0.033, 0.03, 0.054), { p: [0, 0.03, -0.101], c: SA_D, c2: SA });
    b.add(K.box(0.03, 0.008, 0.016), { p: [0, 0.103, 0.058], c: NO_D });
    b.add(K.box(0.01, 0.008, 0.012), { p: [-0.019, 0.103, 0.062], c: NO_D });
    b.add(K.box(0.002, 0.016, 0.008), { p: [-0.0162, 0.052, -0.072], c: NO_D, jit: 0 });
    b.add(K.box(0.002, 0.005, 0.016), { p: [-0.0162, 0.06, 0.006], c: NO_D, jit: 0 });
    b.add(K.box(0.021, 0.01, 0.47), { p: [0, 0.112, -0.175], c: NO_D, ch: 's' });
    for (let k = 0; k < 11; k++) b.add(K.box(0.023, 0.003, 0.007), { p: [0, 0.1175, -0.175 - k * 0.02], c: NO, jit: 0 });
    b.add(K.cyl(0.025, 0.025, 0.27, 8, { a0: PI / 8 }), { p: [0, BY, -0.275], r: ZR, c: SA, jit: 0.05 });
    for (const z of [-0.18, -0.23, -0.28, -0.33, -0.38])
      b.sym(sd => b.add(K.box(0.002, 0.008, 0.032), { p: [sd * 0.0234, BY, z], c: NO_D, jit: 0 }));
    b.add(K.cyl(0.0085, 0.0085, 0.095, 8), { p: [0, BY, -0.457], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.012, 0.012, 0.046, 8, { a0: PI / 8 }), { p: [0, BY, -0.527], r: ZR, c: AC_D, ch: 's' });
    for (let k = 0; k < 3; k++)
      b.group({ p: [0, BY, -0.535], r: [0, 0, (k * PI) / 3] }, g => g.add(K.box(0.026, 0.0028, 0.02), { c: NO_D, jit: 0 }));
    b.add(K.box(0.018, 0.007, 0.022), { p: [0, 0.1205, 0.04], c: NO_D });
    b.add(K.box(0.016, 0.008, 0.02), { p: [0, 0.121, -0.395], c: NO_D });
    b.add(K.box(0.022, 0.018, 0.036), { p: [0, 0.126, -0.026], c: NO_D, ch: 's' });
    creux(
      b,
      [
        [0.0185, 0],
        [0.0195, 0.006],
        [0.0195, 0.042],
        [0.0212, 0.048],
        [0.0212, 0.056]
      ],
      [
        [0.0158, 0],
        [0.0164, 0.006],
        [0.0164, 0.042],
        [0.0182, 0.048],
        [0.0182, 0.056]
      ],
      [0, SY, 0.004],
      { c: NO, ch: 's' }
    );
    b.add(K.cyl(0.0075, 0.0075, 0.008, 8), { p: [0, SY + 0.022, -0.022], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0075, 0.0075, 0.008, 8), { p: [0.022, SY, -0.022], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0165, 0.0165, 0.0012, 10), { p: [0, SY, -0.04], r: ZR, c: VERRE, ch: 'x', jit: 0 });
    b.add(K.oct(0.0017), { p: [0, SY, -0.039], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0145, 0.0145, 0.12, 8), { p: [0, 0.08, 0.11], r: ZR, c: NO_D, ch: 's' });
    b.add(
      K.prism(
        [
          [0.064, 0.088],
          [0.099, 0.088],
          [0.097, 0.212],
          [0.006, 0.212],
          [0.05, 0.13]
        ],
        0.03,
        { y0: -0.015 }
      ),
      { r: [0, 0, PI / 2], c: SA_D }
    );
    b.add(K.box(0.032, 0.094, 0.012), { p: [0, 0.052, 0.218], c: NO_D });
    b.add(K.box(0.026, 0.05, 0.05), { p: [0, -0.006, -0.104], r: [0.1, 0, 0], c: NO, c2: NO_L });
    b.add(K.box(0.025, 0.05, 0.048), { p: [0, -0.052, -0.114], r: [0.28, 0, 0], c: NO });
    b.add(K.box(0.029, 0.01, 0.052), { p: [0, -0.08, -0.124], r: [0.38, 0, 0], c: NO_D });
    pontet(b, -0.034, -0.074, 0.036, 0.006, SA_D);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.024, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    b.add(K.box(0.024, 0.01, 0.032), { p: [0, 0.062, -0.25], c: NO_D });
    b.add(K.cyl(0.0128, 0.0142, 0.072, 8), { p: [0, 0.026, -0.25], c: NO, c2: NO_L });
    b.add(K.cyl(0.015, 0.015, 0.008, 8), { p: [0, -0.012, -0.25], c: NO_D });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainG(b, H, [0, 0.02, -0.25], 0.0138, [-0.018, 0.014, -0.175], [-0.35, -0.7, 0.62], [-0.6, 0.6, 0.5], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.15],
      tip: [0, BY, -0.552]
    };
  };

  MODELS['vm.sniper'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(93),
      TH = -0.3,
      BY = 0.082,
      SY = 0.148;
    b.add(K.box(0.038, 0.042, 0.37, 0.82, 1), { p: [0, 0.052, -0.27], c: OD_D, c2: OD });
    b.add(K.box(0.04, 0.045, 0.17), { p: [0, 0.054, 0], c: OD_D, c2: OD });
    b.add(
      K.prism(
        [
          [0.04, 0.085],
          [0.085, 0.085],
          [0.093, 0.24],
          [0.004, 0.24],
          [0.03, 0.15]
        ],
        0.032,
        { y0: -0.016 }
      ),
      { r: [0, 0, PI / 2], c: OD_D }
    );
    b.add(K.box(0.026, 0.008, 0.12), { p: [0, 0.093, 0.175], c: NO_D });
    b.add(K.box(0.034, 0.094, 0.014), { p: [0, 0.049, 0.247], c: NO_D });
    b.add(K.cyl(0.0165, 0.0165, 0.19, 10), { p: [0, BY, -0.005], r: ZR, c: AC, ch: 's' });
    b.add(K.cyl(0.011, 0.0135, 0.03, 8), { p: [0, BY, 0.103], r: ZR, c: AC_D, ch: 's' });
    b.add(K.box(0.024, 0.006, 0.2), { p: [0, BY + 0.019, -0.01], c: NO_D, ch: 's' });
    b.add(
      K.tube(
        [
          [0.012, BY, 0.06],
          [0.032, BY - 0.004, 0.064],
          [0.047, BY - 0.016, 0.07]
        ],
        0.0042,
        6
      ),
      { c: AC_L, ch: 's' }
    );
    b.add(K.ico(0.0095, 1), { p: [0.05, BY - 0.02, 0.072], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0105, 0.0125, 0.62, 8), { p: [0, BY, -0.41], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0155, 0.0155, 0.055, 8, { a0: PI / 8 }), { p: [0, BY, -0.747], r: ZR, c: AC_D, ch: 's' });
    b.sym(sd => {
      for (const z of [-0.735, -0.75, -0.765]) b.add(K.box(0.004, 0.012, 0.007), { p: [sd * 0.0145, BY, z], c: NO_D, jit: 0 });
    });
    b.add(K.box(0.034, 0.014, 0.03), { p: [0, 0.026, -0.415], c: NO_D, ch: 's' });
    b.sym(sd => {
      b.add(K.cyl(0.0045, 0.0045, 0.2, 6), { p: [sd * 0.011, 0.021, -0.52], r: ZR, c: NO_D, ch: 's' });
      b.add(K.box(0.011, 0.009, 0.016), { p: [sd * 0.011, 0.021, -0.625], c: NO_D });
    });
    b.add(K.box(0.026, 0.028, 0.072), { p: [0, 0.022, -0.12], c: NO });
    pontet(b, -0.032, -0.078, 0.032, 0.006, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.02, -0.05], r: [0.25, 0, 0], c: NO_D });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.044, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.02, 0.021, 0.022, 0.022],
          6
        ),
        { s: [0.7, 1, 1], c: OD_D, c2: OD }
      );
    });
    for (const z of [0.035, -0.075]) {
      b.add(K.box(0.02, 0.028, 0.014), { p: [0, 0.117, z], c: NO_D, ch: 's' });
      b.add(K.cyl(0.0185, 0.0185, 0.014, 10), { p: [0, SY, z], r: ZR, c: NO_D, ch: 's' });
    }
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.017, 0],
          [0.021, 0.012],
          [0.021, 0.05],
          [0.0155, 0.075],
          [0.0155, 0.26],
          [0.023, 0.3],
          [0.0255, 0.31],
          [0.0255, 0.36],
          [0, 0.36]
        ],
        10
      ),
      { p: [0, SY, 0.115], r: ZR, c: NO, ch: 's' }
    );
    b.add(K.cyl(0.0168, 0.0168, 0.002, 10), { p: [0, SY, 0.1155], r: ZR, c: 0x0d1a22, ch: 'g', jit: 0 });
    b.add(K.cyl(0.022, 0.022, 0.002, 10), { p: [0, SY, -0.2455], r: ZR, c: 0x3b7590, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0105, 0.0105, 0.022, 10), { p: [0, SY + 0.025, -0.03], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0112, 0.0112, 0.004, 10), { p: [0, SY + 0.034, -0.03], c: AC_L, ch: 's' });
    b.add(K.cyl(0.0105, 0.0105, 0.02, 10), { p: [0.024, SY, -0.03], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.014, 0.014, 0.012, 10), { p: [-0.021, SY, -0.03], r: [0, 0, PI / 2], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0144, 0.0144, 0.003, 10), { p: [-0.026, SY, -0.03], r: [0, 0, PI / 2], c: AC_L, ch: 's' });
    mainD(
      b,
      H,
      TH,
      0.015,
      0.022,
      [
        [0.027, 0.029, -0.012],
        [0.024, 0.027, -0.033],
        [0.013, 0.023, -0.047],
        [0.003, 0.02, -0.05],
        [-0.002, 0.019, -0.048]
      ],
      [
        [0.004, 0.03, 0.045],
        [-0.013, 0.042, 0.024],
        [-0.022, 0.045, 0],
        [-0.022, 0.045, -0.02],
        [-0.02, 0.045, -0.03]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainSous(b, H, -0.3, 0.031, 0.0175, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.2],
      tip: [0, BY, -0.78]
    };
  };

  MODELS['vm.fusil'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(81),
      TH = -0.36,
      BY = 0.088,
      SY = 0.148;
    b.add(K.box(0.031, 0.038, 0.18), { p: [0, 0.052, -0.04], c: NO, c2: NO_L });
    b.add(K.box(0.033, 0.036, 0.19), { p: [0, 0.089, -0.045], c: NO, c2: NO_L, ch: 's' });
    b.add(K.box(0.034, 0.03, 0.056), { p: [0, 0.03, -0.102], c: NO });
    b.add(K.box(0.03, 0.008, 0.016), { p: [0, 0.103, 0.058], c: NO_D });
    b.add(K.box(0.01, 0.008, 0.012), { p: [-0.019, 0.103, 0.062], c: NO_D });
    b.add(K.box(0.002, 0.016, 0.008), { p: [-0.0167, 0.052, -0.072], c: AC_D, jit: 0 });
    b.add(K.box(0.002, 0.005, 0.016), { p: [-0.0167, 0.06, 0.006], c: AC_L, ch: 's', jit: 0 });
    b.add(K.box(0.002, 0.014, 0.05), { p: [0.0167, 0.09, -0.05], c: 0x9a7a36, ch: 's', jit: 0 });
    b.add(K.box(0.021, 0.01, 0.55), { p: [0, 0.112, -0.215], c: NO_D, ch: 's' });
    for (let k = 0; k < 14; k++) b.add(K.box(0.023, 0.003, 0.007), { p: [0, 0.1175, -0.17 - k * 0.021], c: NO_L, jit: 0 });
    b.add(K.cyl(0.026, 0.026, 0.35, 8, { a0: PI / 8 }), { p: [0, BY, -0.315], r: ZR, c: NO, jit: 0.05 });
    for (const z of [-0.18, -0.23, -0.28, -0.33, -0.38, -0.43])
      b.sym(sd => b.add(K.box(0.002, 0.008, 0.032), { p: [sd * 0.0243, BY, z], c: NO_D, jit: 0 }));
    b.add(K.box(0.003, 0.012, 0.06), { p: [-0.0245, BY - 0.012, -0.3], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0092, 0.0092, 0.12, 8), { p: [0, BY, -0.55], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0145, 0.0145, 0.055, 8, { a0: PI / 8 }), { p: [0, BY, -0.637], r: ZR, c: AC_D, ch: 's' });
    b.sym(sd => {
      for (const z of [-0.625, -0.64, -0.655]) b.add(K.box(0.004, 0.011, 0.007), { p: [sd * 0.0135, BY, z], c: NO_D, jit: 0 });
    });
    b.add(K.box(0.03, 0.016, 0.07), { p: [0, 0.125, -0.03], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.005, 0.032, 0.05), { p: [sd * 0.0165, SY - 0.002, -0.035], c: NO, ch: 's' }));
    b.add(K.box(0.038, 0.006, 0.056), { p: [0, SY + 0.017, -0.035], c: NO, ch: 's' });
    for (const z of [-0.011, -0.059]) b.add(K.box(0.028, 0.026, 0.001), { p: [0, SY, z], c: VERRE, ch: 'x', jit: 0 });
    b.add(K.torus(0.0042, 0.0005, 3, 12), { p: [0, SY, -0.058], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.oct(0.0011), { p: [0, SY, -0.058], c: ROUGE, ch: 'g', jit: 0 });
    b.add(K.cyl(0.015, 0.015, 0.1, 8), { p: [0, 0.08, 0.1], r: ZR, c: NO_D, ch: 's' });
    b.add(
      K.prism(
        [
          [0.058, 0.09],
          [0.1, 0.09],
          [0.097, 0.232],
          [0.004, 0.232],
          [0.04, 0.15]
        ],
        0.032,
        { y0: -0.016 }
      ),
      { r: [0, 0, PI / 2], c: NO }
    );
    b.add(K.box(0.034, 0.096, 0.012), { p: [0, 0.05, 0.238], c: NO_D });
    b.add(K.box(0.028, 0.1, 0.062), { p: [0, -0.032, -0.108], r: [0.06, 0, 0], c: NO_D, c2: NO });
    b.add(K.box(0.031, 0.01, 0.066), { p: [0, -0.083, -0.111], r: [0.06, 0, 0], c: NO_D });
    pontet(b, -0.034, -0.074, 0.036, 0.006, NO);
    b.add(K.box(0.005, 0.017, 0.005), { p: [0, 0.024, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainSous(b, H, -0.29, BY - 0.024, 0.024, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.17],
      tip: [0, BY, -0.668]
    };
  };

  MODELS['vm.pompe'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(95),
      pb = K.make(96),
      TH = -0.36,
      BY = 0.094,
      MY = 0.063,
      SY = 0.13,
      ROUGE_C = 0x9c2a20,
      LAITON = 0xc49a48;
    b.add(K.box(0.034, 0.07, 0.205), { p: [0, 0.077, -0.058], c: NO, c2: NO_L, ch: 's' });
    b.add(K.cyl(0.017, 0.017, 0.205, 8, { arc: PI, a0: -PI / 2 }), { p: [0, 0.112, -0.058], r: ZR, s: [1, 1, 0.45], c: NO_L, ch: 's' });
    b.add(K.box(0.002, 0.022, 0.056), { p: [0.0172, 0.09, -0.07], c: NO_D, jit: 0 });
    b.add(K.box(0.0016, 0.016, 0.048), { p: [0.0176, 0.09, -0.07], c: AC_L, ch: 's', jit: 0 });
    b.add(K.box(0.024, 0.003, 0.07), { p: [0, 0.0415, -0.115], c: NO_D, jit: 0 });
    b.add(K.cyl(0.0045, 0.0045, 0.038, 6), { p: [0, 0.108, 0.02], r: [0, 0, PI / 2], c: AC_D, ch: 's' });
    b.add(K.box(0.002, 0.006, 0.01), { p: [0.0172, 0.06, -0.135], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.0105, 0.0105, 0.5, 10), { p: [0, BY, -0.41], r: ZR, c: AC_D, ch: 's' });
    b.add(K.cyl(0.0122, 0.0122, 0.014, 10), { p: [0, BY, -0.654], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0078, 0.0078, 0.002, 8), { p: [0, BY, -0.6615], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.add(K.cyl(0.0115, 0.0115, 0.445, 8), { p: [0, MY, -0.38], r: ZR, c: NO_D, ch: 's' });
    b.add(K.cyl(0.0132, 0.0118, 0.026, 8), { p: [0, MY, -0.612], r: ZR, c: NO, ch: 's' });
    b.add(K.cyl(0.0062, 0.0062, 0.006, 6), { p: [0, MY, -0.627], r: ZR, c: AC_L, ch: 's' });
    b.add(K.box(0.03, 0.05, 0.016), { p: [0, (BY + MY) / 2, -0.575], c: NO, ch: 's' });
    b.add(K.cyl(0.0035, 0.0035, 0.034, 6), { p: [0, (BY + MY) / 2, -0.575], r: [0, 0, PI / 2], c: AC_L, ch: 's' });
    b.add(K.box(0.028, 0.012, 0.022), { p: [0, 0.118, 0.018], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.0045, 0.026, 0.018), { p: [sd * 0.0118, SY - 0.003, 0.018], c: NO_D, ch: 's' }));
    b.add(K.torus(0.0072, 0.0019, 4, 12), { p: [0, SY, 0.018], c: NO_D, ch: 's', jit: 0 });
    b.add(K.box(0.004, 0.006, 0.006), { p: [0, SY - 0.0098, 0.018], c: NO_D, jit: 0 });
    b.add(K.cyl(0.0124, 0.0124, 0.018, 8), { p: [0, BY, -0.618], r: ZR, c: NO_D, ch: 's' });
    b.add(K.box(0.0048, 0.024, 0.008), { p: [0, SY - 0.012, -0.618], c: NO_D });
    b.add(K.box(0.0044, 0.0044, 0.002), { p: [0, SY - 0.0026, -0.6136], c: 0xff7a22, ch: 'g', jit: 0 });
    b.sym(sd => b.add(K.box(0.003, 0.018, 0.014), { p: [sd * 0.0085, BY + 0.02, -0.618], c: NO_D, jit: 0 }));
    b.add(K.box(0.004, 0.034, 0.098), { p: [-0.0192, 0.088, -0.062], c: NO_D, jit: 0 });
    for (let i = 0; i < 4; i++) {
      const z = -0.026 - i * 0.024;
      b.add(K.cyl(0.0098, 0.0098, 0.05, 8), { p: [-0.031, 0.083, z], c: ROUGE_C, c2: K.mix(ROUGE_C, 0xffffff, 0.18) });
      b.add(K.cyl(0.0104, 0.0104, 0.011, 8), { p: [-0.031, 0.1135, z], c: LAITON, ch: 's' });
      b.add(K.box(0.0024, 0.04, 0.004), { p: [-0.0222, 0.086, z - 0.012], c: NO, jit: 0 });
    }
    b.add(
      K.prism(
        [
          [0.044, 0.044],
          [0.115, 0.044],
          [0.108, 0.272],
          [-0.012, 0.282],
          [-0.008, 0.25],
          [0.038, 0.1]
        ],
        0.034,
        { y0: -0.017 }
      ),
      { r: [0, 0, PI / 2], c: NO }
    );
    b.add(K.box(0.036, 0.124, 0.016), { p: [0, 0.049, 0.285], r: [-0.04, 0, 0], c: NO_D });
    for (const y of [0.0, 0.03, 0.06, 0.09])
      b.add(K.box(0.0372, 0.004, 0.017), { p: [0, y, 0.2855], r: [-0.04, 0, 0], c: 0x101113, jit: 0 });
    b.add(K.torus(0.007, 0.0018, 3, 8), { p: [0, -0.014, 0.25], r: [0, PI / 2, 0], c: AC_L, ch: 's', jit: 0 });
    pontet(b, -0.034, -0.074, 0.042, 0.006, NO);
    b.add(K.box(0.005, 0.018, 0.005), { p: [0, 0.032, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.048, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.031, -0.01],
        [0.024, 0.03, -0.032],
        [0.013, 0.027, -0.047],
        [0.003, 0.024, -0.05],
        [-0.002, 0.023, -0.048]
      ],
      [
        [0.004, 0.034, 0.045],
        [-0.013, 0.046, 0.024],
        [-0.021, 0.049, 0],
        [-0.02, 0.049, -0.022],
        [-0.018, 0.048, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    pb.add(K.cyl(0.0232, 0.0232, 0.17, 10), { p: [0, MY + 0.002, -0.335], r: ZR, s: [1, 1, 1.05], c: NO, c2: NO_L });
    for (let i = 0; i < 13; i++) {
      const z = -0.262 - i * 0.0122;
      if (z < -0.29 && z > -0.38) continue;
      pb.add(K.cyl(0.0242, 0.0242, 0.0045, 10, { open: true }), { p: [0, MY + 0.002, z], r: ZR, s: [1, 1, 1.05], c: NO_D, jit: 0 });
    }
    for (const z of [-0.25, -0.42])
      pb.add(K.cyl(0.0248, 0.0225, 0.01, 10), { p: [0, MY + 0.002, z], r: z < -0.3 ? ZR : [PI / 2, 0, 0], s: [1, 1, 1.05], c: NO_D });
    pb.sym(sd => pb.add(K.box(0.003, 0.007, 0.13), { p: [sd * 0.0118, MY + 0.016, -0.2], c: AC_L, ch: 's', jit: 0 }));
    mainSous(pb, H, -0.335, MY - 0.022, 0.0232, [-0.35, -0.7, 0.62], 0.45);
    return {
      parts: [
        { name: 'body', b },
        { name: 'pompe', b: pb, parent: 'body', pivot: [0, 0, 0] }
      ],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.17],
      tip: [0, BY, -0.668],
      pump: 0.085
    };
  };

  MODELS['vm.lance'] = ctx => {
    const H = teinte(ctx),
      [NO, NO_L, NO_D, SA, SA_L, SA_D, OD, OD_L, OD_D] = coulEl(ctx),
      b = K.make(97),
      vb = K.make(98),
      TH = -0.36,
      BY = 0.086,
      SY = 0.128,
      VY = BY - 0.025,
      RJ = 0x8e2b20,
      RJ_L = 0xc04a32,
      LAITON = 0xc49a48,
      CAO = 0x1c1e21,
      JAUNE = 0xd9a21e;
    const TX = -0.052,
      TY = 0.05; // axe du réservoir rouge (flanc gauche)
    b.add(K.box(0.036, 0.064, 0.21), { p: [0, 0.072, -0.055], c: NO, c2: NO_L, ch: 's' });
    b.add(K.box(0.03, 0.01, 0.17), { p: [0, 0.109, -0.06], c: NO_D, ch: 's' });
    b.add(K.box(0.003, 0.009, 0.014), { p: [-0.0185, 0.086, -0.03], c: 0xff5a24, ch: 'g', jit: 0 });
    b.add(K.box(0.002, 0.014, 0.04), { p: [0.0182, 0.08, -0.09], c: AC_L, ch: 's', jit: 0 });
    b.add(K.cyl(0.016, 0.019, 0.022, 8), { p: [0, 0.074, 0.061], r: [PI / 2, 0, 0], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0115, 0.0115, 0.47, 8), { p: [0, BY, -0.385], r: ZR, c: AC, c2: AC_L, ch: 's' });
    b.add(K.cyl(0.0155, 0.0155, 0.014, 8), { p: [0, BY, -0.2], r: ZR, c: LAITON, ch: 's' });
    b.add(K.cyl(0.021, 0.021, 0.2, 10), { p: [0, BY, -0.5], r: ZR, c: NO_D, c2: NO, ch: 's' });
    for (const z of [-0.445, -0.495, -0.545])
      b.sym(sd => b.add(K.box(0.002, 0.009, 0.03), { p: [sd * 0.0202, BY, z], c: 0x0c0d0f, jit: 0 }));
    for (const z of [-0.445, -0.495, -0.545]) b.add(K.box(0.008, 0.002, 0.03), { p: [0, BY + 0.0202, z], c: 0x0c0d0f, jit: 0 });
    b.add(
      K.lathe(
        [
          [0.0125, 0],
          [0.0138, 0.008],
          [0.0138, 0.028],
          [0.0172, 0.044],
          [0.0198, 0.06],
          [0.0206, 0.07],
          [0.0158, 0.07],
          [0.0138, 0.058]
        ],
        8
      ),
      { p: [0, BY, -0.6], r: ZR, c: AC_L, c2: 0x5d5a78, ch: 's' }
    );
    b.add(K.cyl(0.0136, 0.0136, 0.002, 8), { p: [0, BY, -0.66], r: ZR, c: 0x0a0a0b, ch: 'g', jit: 0 });
    b.add(K.box(0.012, 0.013, 0.05), { p: [0, VY - 0.002, -0.62], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0036, 0.0036, 0.032, 6), { p: [0, VY, -0.659], r: ZR, c: AC_L, ch: 's' });
    b.add(K.box(0.022, 0.006, 0.012), { p: [0, 0.117, 0.02], c: NO_D, ch: 's' });
    b.sym(sd => b.add(K.box(0.0045, 0.016, 0.008), { p: [sd * 0.0058, SY - 0.008, 0.02], c: NO_D, ch: 's' }));
    b.add(K.box(0.0042, SY - BY - 0.021, 0.006), { p: [0, (SY + BY + 0.021) / 2, -0.565], c: NO_D });
    b.add(K.box(0.0034, 0.0034, 0.002), { p: [0, SY - 0.0022, -0.5616], c: 0xff7a22, ch: 'g', jit: 0 });
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.0175, 0.005],
          [0.027, 0.024],
          [0.027, 0.156],
          [0.0175, 0.175],
          [0, 0.18]
        ],
        8
      ),
      { p: [TX, TY, -0.07], r: ZR, c: RJ, c2: RJ_L, ch: 's' }
    );
    for (const z of [-0.1, -0.215]) {
      b.add(K.cyl(0.0282, 0.0282, 0.01, 8, { open: true }), { p: [TX, TY, z], r: ZR, c: NO_D, jit: 0 });
      b.add(K.box(0.022, 0.01, 0.01), { p: [-0.026, TY + 0.004, z], c: NO_D, jit: 0 });
    }
    b.add(K.cyl(0.028, 0.028, 0.02, 8, { open: true }), { p: [TX, TY, -0.158], r: ZR, c: JAUNE, jit: 0 });
    b.add(K.cyl(0.0085, 0.0085, 0.01, 6), { p: [TX, TY, -0.254], r: ZR, c: LAITON, ch: 's' });
    b.add(
      K.tube(
        K.curve(
          [
            [TX + 0.01, TY + 0.012, -0.244],
            [TX + 0.012, TY + 0.03, -0.262],
            [-0.026, BY + 0.004, -0.236],
            [-0.014, BY + 0.006, -0.205]
          ],
          5
        ),
        0.0052,
        5
      ),
      { c: CAO, jit: 0.04 }
    );
    b.add(K.box(0.016, 0.016, 0.016), { p: [TX, TY, -0.064], c: LAITON, ch: 's' });
    b.add(K.cyl(0.0128, 0.0128, 0.006, 8), { p: [TX, TY + 0.013, -0.064], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0108, 0.0108, 0.002, 8), { p: [TX, TY + 0.0165, -0.064], c: 0xe9e5d8, ch: 'g', jit: 0 });
    b.add(K.box(0.0016, 0.0012, 0.009), { p: [TX + 0.0015, TY + 0.0178, -0.0655], r: [0, 0.7, 0], c: 0xd8261c, ch: 'g', jit: 0 });
    b.add(
      K.tube(
        [
          [TX + 0.008, TY + 0.002, -0.056],
          [-0.034, TY + 0.012, -0.04],
          [-0.02, 0.078, -0.038]
        ],
        0.0038,
        5
      ),
      { c: CAO, jit: 0.04 }
    );
    b.add(
      K.lathe(
        [
          [0, 0],
          [0.011, 0.003],
          [0.0165, 0.014],
          [0.0165, 0.11],
          [0.012, 0.12],
          [0.006, 0.124]
        ],
        6
      ),
      { p: [0, 0.02, -0.215], r: [PI / 2, 0, 0], c: AC_L, c2: 0xb9c1c7, ch: 's' }
    );
    b.add(K.cyl(0.006, 0.006, 0.014, 6), { p: [0, 0.02, -0.086], r: [PI / 2, 0, 0], c: LAITON, ch: 's' });
    b.add(K.box(0.024, 0.008, 0.012), { p: [0, 0.04, -0.15], c: NO_D, jit: 0 });
    b.add(
      K.tube(
        K.curve(
          [
            [0, 0.074, 0.07],
            [0, 0.07, 0.1],
            [0.012, 0.02, 0.13],
            [0.03, -0.08, 0.15],
            [0.05, -0.2, 0.17],
            [0.07, -0.32, 0.2]
          ],
          6
        ),
        0.0112,
        5
      ),
      { c: CAO, c2: 0x2a2d31, jit: 0.04, nophoto: 1 }
    );
    pontet(b, -0.034, -0.074, 0.04, 0.006, NO);
    b.add(K.box(0.005, 0.018, 0.005), { p: [0, 0.03, -0.05], r: [0.25, 0, 0], c: AC_L, ch: 's' });
    b.group({ r: [TH, 0, 0] }, b => {
      b.add(
        K.tube(
          [
            [0, 0.046, 0],
            [0, 0, 0.003],
            [0, -0.048, 0.008],
            [0, -0.064, 0.01]
          ],
          [0.019, 0.02, 0.021, 0.021],
          6
        ),
        { s: [0.68, 1, 1], c: NO, c2: NO_L }
      );
      b.add(K.box(0.026, 0.008, 0.04), { p: [0, -0.068, 0.01], c: NO_D });
    });
    b.add(K.box(0.024, 0.012, 0.032), { p: [0, BY - 0.017, -0.35], c: NO_D, ch: 's' });
    b.add(K.cyl(0.0128, 0.0142, 0.072, 8), { p: [0, 0.026, -0.35], c: NO, c2: NO_L });
    b.add(K.cyl(0.015, 0.015, 0.008, 8), { p: [0, -0.012, -0.35], c: NO_D });
    mainD(
      b,
      H,
      TH,
      0.0145,
      0.022,
      [
        [0.027, 0.029, -0.01],
        [0.024, 0.028, -0.032],
        [0.013, 0.025, -0.047],
        [0.003, 0.022, -0.05],
        [-0.002, 0.021, -0.048]
      ],
      [
        [0.004, 0.032, 0.045],
        [-0.013, 0.044, 0.024],
        [-0.021, 0.047, 0],
        [-0.02, 0.047, -0.022],
        [-0.018, 0.046, -0.032]
      ]
    );
    manche(b, [0.014, 0.008, 0.085], [0.12, -0.5, 0.86], [-0.8, 0.5, 0.3], 0.45, H);
    mainG(b, H, [0, 0.02, -0.35], 0.0138, [-0.018, 0.014, -0.275], [-0.35, -0.7, 0.62], [-0.6, 0.6, 0.5], 0.45);
    vb.add(K.ico(0.0034, 0), { p: [0, VY, -0.677], c: 0x9fd4ff, ch: 'g', jit: 0 });
    vb.add(K.cone(0.0048, 0.017, 6), { p: [0, VY + 0.003, -0.684], r: [-PI / 2 + 0.45, 0, 0], c: 0xffb347, ch: 'g', jit: 0 });
    vb.add(K.ico(0.011, 0), { p: [0, VY + 0.002, -0.682], s: [1, 1, 1.4], c: 0xff7a22, ch: 'x', jit: 0, nophoto: 1 });
    return {
      parts: [
        { name: 'body', b },
        { name: 'veil', b: vb, parent: 'body', pivot: [0, VY, -0.676] }
      ],
      bake: { ground: 0, jit: 0.03 },
      hold: [0.22, -0.235, -0.47, 0.14, 0.07, 0.08],
      aim: [0, -SY, -0.2],
      tip: [0, BY, -0.672],
      veil: [0, VY, -0.676],
      photo: -1
    };
  };

  MODELS['vm.pelle'] = ctx => {
    const b = K.make(51),
      FER = PAL.ironL;
    const D = [
        [0, -0.012],
        [0.03, -0.012],
        [0.085, 0],
        [0.1, 0.065],
        [0.094, 0.14],
        [0.078, 0.176],
        [0.064, 0.2],
        [0.03, 0.223],
        [0, 0.23]
      ], // demi-lame droite (z, y), tranchant ébréché
      G = [
        [0, -0.012],
        [0.03, -0.012],
        [0.085, 0],
        [0.1, 0.065],
        [0.096, 0.135],
        [0.074, 0.19],
        [0.036, 0.222],
        [0, 0.23]
      ]; // demi-lame gauche
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0155, 0.0172, 0.215, 7), { p: [0, 0.0225, 0], c: PAL.wood, c2: PAL.woodL });
      for (const y of [0.062, 0.072, 0.082]) b.add(K.cyl(0.0178, 0.0178, 0.007, 7), { p: [0, y, 0], c: PAL.rope, jit: 0.08 });
      b.add(K.cyl(0.0192, 0.0192, 0.014, 7), { p: [0, 0.1, 0], c: PAL.cloth });
      b.add(K.box(0.004, 0.055, 0.016, 1, 0.6), { p: [-0.019, 0.075, 0.012], r: [0.25, 0, 0.12], c: PAL.cloth, c2: PAL.clothD });
      b.add(K.box(0.004, 0.04, 0.014, 1, 0.5), { p: [-0.02, 0.082, -0.008], r: [-0.3, 0, 0.1], c: PAL.clothD });
      b.add(K.cyl(0.015, 0.015, 0.118, 7), { p: [0, -0.094, 0], r: [PI / 2, 0, 0], c: PAL.woodD, c2: PAL.wood });
      for (const sd of [-1, 1])
        b.add(K.cyl(0.0168, 0.0168, 0.012, 7), { p: [0, -0.094, sd * 0.06], r: [PI / 2, 0, 0], c: PAL.bronze, ch: 's' });
      b.add(K.cyl(0.0195, 0.0205, 0.018, 7), { p: [0, -0.078, 0], c: PAL.bronzeL, ch: 's' });
      b.add(K.cyl(0.0215, 0.0185, 0.092, 7), { p: [0, 0.166, 0], c: FER, c2: PAL.steel, ch: 's' });
      b.add(K.cyl(0.0208, 0.0208, 0.012, 7), { p: [0, 0.122, 0], c: PAL.bronze, ch: 's' });
      for (const y of [0.15, 0.185]) b.add(K.oct(0.005), { p: [-0.0205, y, 0], c: PAL.gold, ch: 's', jit: 0 });
      b.group({ p: [0, 0.206, 0], r: [0, 0, 0.14], s: [1, 1, 0.92] }, b => {
        [
          [D, 1],
          [G, -1]
        ].forEach(q =>
          b.group({ r: [0, -q[1] * 0.2, 0] }, b => {
            b.add(
              K.prism(
                q[0].map(v => [v[1], v[0]]),
                0.004,
                { y0: -0.002 }
              ),
              { r: [0, 0, PI / 2], s: [1, 1, q[1]], c: PAL.steel, ch: 's', jit: 0.08 }
            );
            b.add(
              K.prism(
                q[0].map(v => [0.008 + v[1] * 0.92, v[0] * 0.9]),
                0.008,
                { y0: -0.004 }
              ),
              { r: [0, 0, PI / 2], s: [1, 1, q[1]], c: K.mix(FER, PAL.steel, 0.35), jit: 0.1 }
            );
            b.add(K.box(0.012, 0.006, 0.05), { p: [-0.003, -0.011, q[1] * 0.056], c: PAL.iron, ch: 's' });
          })
        ); // rebords d'appui
        b.add(K.box(0.008, 0.15, 0.016, 1, 0.25), { p: [-0.004, 0.068, 0], c: PAL.steel, ch: 's' }); // nervure centrale
        for (const q of [
          [0.15, 0.04, 0.018],
          [0.185, -0.03, 0.014],
          [0.12, -0.06, 0.012],
          [0.2, 0.02, 0.01]
        ])
          b.add(K.oct(q[2]), { p: [-0.0045 - Math.abs(q[1]) * 0.2, q[0], q[1]], s: [0.12, 1.3, 1], c: PAL.dirt, jit: 0.15 }); // terre collée
      });
      poing(b, 0.0165);
      bras(b, [0.018, -0.004, 0.08], [0.19, -0.67, 0.72], [-1, 0.2, 0.3], 0.2);
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 }, hold: { p: [0.825, -0.315, -0.65], r: [-0.3, -0.1, -0.14] } };
  };
  MODELS['vm.marteau'] = ctx => {
    const H = teinte(ctx),
      b = K.make(61),
      HY = 0.252,
      AC = 0x4b535b,
      ACL = 0x7d878f,
      FR = 0xb9c1c7,
      FB = 0xd99a1e,
      FBL = 0xe8b443,
      CA = 0x1d2023;
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0145, 0.0165, 0.3, 8), { p: [0, 0.075, 0], c: FB, c2: FBL, jit: 0.03 });
      b.add(K.cyl(0.0185, 0.0195, 0.15, 8), { p: [0, 0.004, 0], c: CA, c2: 0x2b2f33, jit: 0.04 });
      for (const y of [-0.03, 0.0, 0.03]) b.add(K.cyl(0.0198, 0.0198, 0.006, 8), { p: [0, y, 0], c: 0x121416, jit: 0 });
      b.add(K.cyl(0.0175, 0.021, 0.016, 8), { p: [0, -0.078, 0], c: 0x121416 });
      b.add(K.cyl(0.0168, 0.0168, 0.02, 8), { p: [0, 0.09, 0], c: CA, jit: 0 });
      b.add(K.box(0.034, 0.044, 0.06), { p: [0, HY, 0], c: AC, c2: ACL, ch: 's', jit: 0.03 });
      b.add(K.cyl(0.0175, 0.0195, 0.05, 8), { p: [0, HY, 0.052], r: [PI / 2, 0, 0], c: AC, c2: ACL, ch: 's' });
      b.add(K.cyl(0.0205, 0.0205, 0.012, 8), { p: [0, HY, 0.082], r: [PI / 2, 0, 0], c: FR, ch: 's', jit: 0 });
      for (const sd of [-1, 1])
        b.add(
          K.tube(
            [
              [sd * 0.008, HY + 0.012, -0.026],
              [sd * 0.009, HY + 0.006, -0.058],
              [sd * 0.01, HY - 0.012, -0.088],
              [sd * 0.011, HY - 0.038, -0.106]
            ],
            [0.011, 0.009, 0.006, 0.0025],
            5
          ),
          { c: AC, c2: ACL, ch: 's', jit: 0.02 }
        );
      b.add(K.cyl(0.0185, 0.0175, 0.03, 8), { p: [0, HY - 0.034, 0], c: AC, ch: 's' });
      b.add(K.box(0.01, 0.006, 0.018), { p: [0, HY + 0.024, 0], c: 0x2e3338, ch: 's', jit: 0 });
      poing(b, 0.0178, H.glove, H.gloveD);
      bras(b, [0.018, -0.004, 0.08], [0.19, -0.67, 0.72], [-1, 0.2, 0.3], 0.2, H);
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 }, hold: { p: [0.7, -0.29, -0.56], r: [-0.12, -0.1, -0.12] } };
  };
  MODELS['hero.avatar'] = ctx => {
    { const N = { feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' }[ctx.hero || ctx.el], M = N && MODELS['hero.' + N]; if (M) return M(ctx); }
    const P = ctx.P || K.EL.feu,
      b = K.make(71),
      aL = K.make(72),
      aR = K.make(73),
      TUN = P.main;
    b.sym(sd => {
      b.add(K.box(0.13, 0.1, 0.27, 0.85, 0.75), { p: [sd * 0.11, 0.05, -0.035], c: CUIR_D });
      b.add(K.cyl(0.068, 0.075, 0.32, 6), { p: [sd * 0.11, 0.24, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.084, 0.078, 0.05, 6), { p: [sd * 0.11, 0.41, 0], c: GANT_D });
      b.add(K.cyl(0.078, 0.07, 0.34, 6), { p: [sd * 0.11, 0.6, 0], c: PAL.dirtD });
    });
    b.add(K.cyl(0.2, 0.275, 0.36, 8), { p: [0, 0.87, 0], s: [1, 1, 0.82], c: P.dark, c2: TUN });
    b.add(K.cyl(0.28, 0.285, 0.035, 8), { p: [0, 0.7, 0], s: [1, 1, 0.82], c: P.light });
    b.add(K.ico(0.25, 1), { p: [0, 1.25, 0], s: [1, 1, 0.72], c: TUN, c2: K.mix(TUN, P.light, 0.4) });
    b.add(K.cyl(0.208, 0.208, 0.065, 8), { p: [0, 1.04, 0], s: [1, 1, 0.8], c: PAL.woodD });
    b.add(K.box(0.075, 0.075, 0.03), { p: [0, 1.04, -0.172], c: PAL.bronzeL, ch: 's' });
    b.add(K.box(0.09, 0.11, 0.065, 0.9, 0.9), { p: [-0.16, 0.97, -0.1], c: CUIR });
    b.add(K.box(0.055, 0.5, 0.02), { p: [0, 1.27, -0.176], r: [0, 0, 0.6], c: CUIR_D });
    b.add(K.cyl(0.15, 0.275, 0.14, 8), { p: [0, 1.47, 0], s: [1, 1, 0.8], c: P.dark, c2: TUN });
    b.add(K.dome(0.118, 6, 3), { p: [-0.3, 1.44, 0], s: [1, 0.8, 1.1], c: PAL.bronze, c2: PAL.bronzeL, ch: 's' });
    b.add(K.cyl(0.122, 0.127, 0.025, 6), { p: [-0.3, 1.44, 0], s: [1, 1, 1.1], c: PAL.goldD, ch: 's' });
    b.add(K.cone(0.03, 0.07, 4), { p: [-0.3, 1.55, 0], c: PAL.gold, ch: 's' });
    b.add(K.oct(0.035), { p: [0, 1.44, -0.205], s: [1, 1, 0.5], c: PAL.gold, ch: 's' });
    b.add(K.ico(0.15, 1), { p: [0, 1.66, -0.02], s: [0.95, 1.05, 1], c: PAL.skin });
    b.sym(sd => SH.eye(b, { p: [sd * 0.063, 1.675, -0.125], r: 0.055, rot: [0, PI - sd * 0.2, 0] }));
    b.add(K.cone(0.022, 0.05, 4), { p: [0, 1.62, -0.178], r: [-PI / 2, 0, 0], c: K.shade(PAL.skin, 0.86) });
    b.add(K.box(0.06, 0.012, 0.02), { p: [0, 1.575, -0.147], c: K.shade(PAL.skin, 0.55), jit: 0 });
    b.add(K.ico(0.19, 1), { p: [0, 1.69, 0.045], s: [1, 1.02, 1], c: P.dark, c2: TUN });
    b.add(K.cone(0.1, 0.24, 5), { p: [0, 1.62, 0.2], r: [2.1, 0, 0], c: P.dark });
    b.group({ p: [0, 1.47, 0.15], r: [-0.1, 0, 0] }, b => {
      b.add(
        K.prism(
          [
            [-0.21, 0],
            [0.21, 0],
            [0.3, 0.85],
            [-0.3, 0.85]
          ],
          0.03
        ),
        { r: [PI / 2, 0, 0], c: TUN, jit: 0.06 }
      );
      b.add(
        K.prism(
          [
            [-0.3, 0.85],
            [0.3, 0.85],
            [0.31, 0.95],
            [0.2, 1.06],
            [0.1, 0.96],
            [0, 1.08],
            [-0.1, 0.96],
            [-0.2, 1.06],
            [-0.31, 0.95]
          ],
          0.03
        ),
        { r: [PI / 2, 0, 0], c: P.dark, jit: 0.06 }
      );
    });
    b.group({ p: [0, 1.12, 0.27], r: [0, 0, 0.38] }, b => {
      b.add(K.cyl(0.018, 0.022, 1.5, 5), { c: PAL.woodD, c2: PAL.wood });
      b.add(K.cyl(0.032, 0.026, 0.05, 6), { p: [0, 0.74, 0], c: PAL.bronze, ch: 's' });
      SH.motif(b, ctx.el, { p: [0, 0.765, 0], r: [0, 0, -0.38], s: 0.36 });
    });
    const bras2 = (a, sd) => {
      a.add(K.cyl(0.06, 0.072, 0.27, 6), { p: [sd * 0.3, 1.3, 0], c: P.dark, c2: TUN });
      a.add(K.cyl(0.05, 0.057, 0.25, 6), { p: [sd * 0.3, 1.06, 0], c: CUIR });
      a.add(K.cyl(0.059, 0.059, 0.045, 6), { p: [sd * 0.3, 0.96, 0], c: PAL.bronze, ch: 's' });
      a.add(K.ico(0.062, 0), { p: [sd * 0.3, 0.88, -0.01], s: [0.8, 1, 1], c: GANT });
    };
    bras2(aL, -1);
    bras2(aR, 1);
    aR.group({ p: [0.3, 0.9, -0.04], r: [-0.3, 0, 0] }, b => {
      b.add(K.box(0.03, 0.085, 0.036), { p: [0, -0.03, 0.012], r: [-0.35, 0, 0], c: PAL.woodD });
      b.add(K.box(0.04, 0.046, 0.075), { p: [0, 0.025, -0.03], c: PAL.ironL, ch: 's' });
      b.add(K.cyl(0.016, 0.019, 0.2, 6), { p: [0, 0.03, -0.165], r: [-PI / 2, 0, 0], c: PAL.bronze, c2: PAL.bronzeL, ch: 's' });
      b.add(K.cyl(0.025, 0.022, 0.022, 6), { p: [0, 0.03, -0.262], r: [-PI / 2, 0, 0], c: PAL.gold, ch: 's' });
      b.add(K.oct(0.03), { p: [0, 0.052, -0.04], s: [0.8, 0.8, 1.2], c: P.main, c2: P.glow, ch: 'g', jit: 0.12 });
    });
    return {
      parts: [
        { name: 'body', b },
        { name: 'armL', b: aL, parent: 'body', pivot: [-0.3, 1.42, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }] },
        { name: 'armR', b: aR, parent: 'body', pivot: [0.3, 1.42, 0], anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }] }
      ],
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15
    };
  };
  MODELS['vm.masse'] = ctx => {
    const H = teinte(ctx),
      b = K.make(84),
      AC = 0x4b535b,
      ACL = 0x7d878f,
      FR = 0xb9c1c7,
      HY = 0.33;
    b.group({ r: BIAIS }, b => {
      b.add(K.cyl(0.0165, 0.0195, 0.86, 8), { p: [0, -0.08, 0], c: PAL.woodD, c2: PAL.woodL });
      b.add(K.cyl(0.0215, 0.0215, 0.17, 8), { p: [0, -0.41, 0], c: 0x24272b, jit: 0.06 });
      for (const y of [-0.36, -0.41, -0.46]) b.add(K.cyl(0.0222, 0.0222, 0.006, 8), { p: [0, y, 0], c: 0x16181b, jit: 0 });
      b.add(K.cyl(0.025, 0.021, 0.025, 8), { p: [0, -0.505, 0], c: 0x16181b });
      b.add(K.box(0.004, 0.06, 0.012), { p: [0.0175, 0.1, 0], c: K.shade(PAL.wood, 0.6), jit: 0 });
      b.add(K.box(0.004, 0.04, 0.01), { p: [-0.017, 0.2, 0.004], c: K.shade(PAL.wood, 0.6), jit: 0 }); // rayures du manche
      b.group({ p: [0, HY, 0], r: [0, -0.585, 0] }, b => {
        b.add(K.cyl(0.05, 0.05, 0.19, 8, { a0: PI / 8 }), { r: [PI / 2, 0, 0], c: AC, c2: ACL, ch: 's' });
        for (const s of [-1, 1]) {
          b.add(K.cyl(0.045, 0.0515, 0.028, 8, { a0: PI / 8 }), { p: [0, 0, s * 0.109], r: [(s * PI) / 2, 0, 0], c: AC, ch: 's' });
          b.add(K.cyl(0.044, 0.044, 0.006, 8, { a0: PI / 8 }), { p: [0, 0, s * 0.124], r: [PI / 2, 0, 0], c: FR, ch: 's', jit: 0 });
        }
        b.add(K.cyl(0.0525, 0.0525, 0.012, 8, { a0: PI / 8 }), { p: [0, 0, 0.06], r: [PI / 2, 0, 0], c: 0x2e3338, ch: 's' });
        b.add(K.cyl(0.0525, 0.0525, 0.012, 8, { a0: PI / 8 }), { p: [0, 0, -0.06], r: [PI / 2, 0, 0], c: 0x2e3338, ch: 's' });
        b.add(K.box(0.026, 0.012, 0.04), { p: [0, 0.05, 0], c: 0x22262a, ch: 's' });
        for (const q of [
          [0.03, 0.02, 0.126],
          [-0.02, -0.015, 0.126],
          [0.01, -0.03, -0.126]
        ])
          b.add(K.oct(0.008), { p: q, s: [1, 1, 0.3], c: 0xe8e2d4, jit: 0.1 });
      });
      b.add(K.cyl(0.0225, 0.019, 0.03, 8), { p: [0, HY - 0.06, 0], c: 0x2e3338, ch: 's' }); // collerette sous la tête
      poing(b, 0.0185, H.glove, H.gloveD);
      bras(b, [0.018, -0.004, 0.08], [-0.47, -0.82, -0.33], [-1, 0.2, 0.3], 0.46, H); // avant-bras long : il sort de l'écran pendant le coup
      b.group({ p: [0, -0.42, 0], s: [-1, 1, 1] }, b => poing(b, 0.0215, H.glove, H.gloveD)); // main gauche (miroir), en bas du manche
    });
    return { parts: [{ name: 'body', b }], bake: { ground: 0, jit: 0.04 } };
  };
  MODELS['vm.leurre'] = () => {
    const b = K.make(82);
    b.add(K.box(0.12, 0.09, 0.09), { c: 0xd8c23a, c2: 0xe8d45a });
    b.add(K.cyl(0.03, 0.03, 0.01, 8), { p: [0, 0, -0.047], r: [PI / 2, 0, 0], c: 0x2e3236 });
    b.add(K.cyl(0.003, 0.003, 0.14, 4), { p: [0.04, 0.11, 0], c: 0x2e3236 });
    b.add(K.ico(0.014, 0), { p: [-0.03, 0.055, 0], c: 0xff3030, ch: 'g' });
    poing(b, 0.03);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
  MODELS['vm.radio'] = () => {
    const b = K.make(83);
    b.add(K.box(0.06, 0.15, 0.035), { p: [0, 0.04, 0], c: 0x2e3236, c2: 0x3e4246, ch: 's' });
    b.add(K.cyl(0.006, 0.004, 0.12, 5), { p: [0.02, 0.17, 0], c: 0x1e2124 });
    b.add(K.box(0.04, 0.03, 0.004), { p: [0, 0.09, -0.019], c: 0x7adf8a, ch: 'g', jit: 0 });
    for (let k = 0; k < 3; k++) b.add(K.box(0.04, 0.004, 0.004), { p: [0, 0.03 - k * 0.012, -0.019], c: 0x1e2124, jit: 0 });
    poing(b, 0.028);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
  MODELS['vm.grappin'] = () => {
    const b = K.make(91);
    b.add(K.box(0.05, 0.06, 0.19), { p: [0, 0.06, -0.07], c: 0x3a3f45, c2: 0x4a5058, ch: 's' });
    b.add(K.box(0.034, 0.1, 0.045), { p: [0, 0, 0], r: [0.25, 0, 0], c: 0x2a2d31 });
    b.add(K.cyl(0.024, 0.024, 0.15, 8), { p: [0, 0.08, -0.22], r: [PI / 2, 0, 0], c: 0x6b7178, ch: 's' });
    b.add(K.cyl(0.028, 0.028, 0.035, 10), { p: [0, 0.075, -0.06], r: [0, 0, PI / 2], c: 0xffb020, ch: 'g', jit: 0 });
    b.add(K.cyl(0.007, 0.007, 0.05, 6), { p: [0, 0.08, -0.31], r: [PI / 2, 0, 0], c: 0xb8bec4 });
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.5;
      b.add(K.box(0.008, 0.008, 0.045), {
        p: [Math.cos(a) * 0.022, 0.08 + Math.sin(a) * 0.022, -0.345],
        r: [-Math.sin(a) * 0.7, Math.cos(a) * 0.7, 0],
        c: 0xd0d5da,
        ch: 's'
      });
    }
    poing(b, 0.028);
    return { parts: [{ name: 'body', b }], bake: { ground: 0 } };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x6b4030,
    GANT = 0x93603e,
    CUIR_D = 0x46291e,
    PEAU = PAL.skin,
    HY = 1.67;
  let ELK, E, ROUGE, ROUGE_D, BRIQUE, ORANGE, ORANGE_L, FEU, JUPE, DOUBLURE, PANT, CHEVEUX;
  const palBraise = el => {
    const feu = !K.EL[el] || el === 'feu';
    ELK = feu ? 'feu' : el;
    E = K.EL[ELK];
    ROUGE = feu ? 0xc0322a : K.mix(E.main, E.dark, 0.55);
    ROUGE_D = feu ? 0x82201a : K.mix(E.dark, E.deep, 0.45);
    BRIQUE = E.dark;
    ORANGE = E.main;
    ORANGE_L = E.light;
    FEU = E.glow;
    JUPE = K.mix(ORANGE, ROUGE, 0.45);
    DOUBLURE = K.mix(ORANGE, BRIQUE, 0.35);
    PANT = feu ? 0x5a2a22 : K.mix(0x3a3530, E.deep, 0.5);
    CHEVEUX = feu ? 0xe0521f : K.mix(E.main, E.light, 0.25);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const langue = (b, p, r, l, o) =>
    b.add(K.cone(r, l, 4), {
      p,
      r: o.r || (o.bas ? [PI, 0, 0] : [0, 0, 0]),
      s: [1, 1, o.ep || 0.4],
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: 0
    });
  MODELS['hero.braise'] = ctx => {
    palBraise(ctx && ctx.el);
    const arme = !!ctx.arme,
      b = K.make(2601),
      aL = K.make(2602),
      aR = K.make(2603),
      fL = K.make(2604),
      fR = K.make(2605);
    b.sym(sd => {
      const x = sd * 0.11;
      b.add(K.box(0.135, 0.1, 0.28, 0.85, 0.7), { p: [x, 0.05, -0.04], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.07, 0.078, 0.3, 6), { p: [x, 0.24, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.09, 0.08, 0.06, 6), { p: [x, 0.41, 0], c: BRIQUE, c2: ORANGE });
      langue(b, [x + sd * 0.045, 0.47, -0.045], 0.035, 0.1, { r: [-0.35, 0, -sd * 0.35], c: ORANGE, c2: FEU });
      langue(b, [x - sd * 0.01, 0.47, -0.075], 0.03, 0.08, { r: [-0.45, 0, sd * 0.1], c: ORANGE, c2: FEU });
      b.add(K.cyl(0.08, 0.072, 0.34, 6), { p: [x, 0.6, 0], c: PANT });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.205, 0.27, 0.34, 8), { p: [0, 0.86, 0], s: [1, 1, 0.8], c: JUPE, c2: ROUGE });
    b.add(K.cyl(0.272, 0.278, 0.03, 8), { p: [0, 0.7, 0], s: [1, 1, 0.8], c: OR, ch: 's' });
    b.add(K.cyl(0.212, 0.214, 0.075, 8), { p: [0, 1.03, 0], s: [1, 1, 0.8], c: CUIR });
    b.add(K.cyl(0.052, 0.052, 0.026, 8), { p: [0, 1.03, -0.178], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.03), { p: [0, 1.03, -0.195], s: [1, 1.2, 0.6], c: ORANGE, c2: FEU, ch: 'g', jit: 0 });
    b.add(K.torus(0.022, 0.007, 4, 8), { p: [-0.14, 0.975, -0.14], r: [0, 0.5, 0], c: OR, ch: 's' });
    b.add(K.oct(0.036), { p: [-0.14, 0.925, -0.145], s: [0.8, 1.3, 0.6], c: ORANGE, c2: FEU, ch: 'g', jit: 0 });
    b.add(K.box(0.1, 0.13, 0.05), { p: [0.2, 0.94, -0.03], r: [0, 0.45, 0.05], c: CUIR_D, c2: CUIR });
    b.add(K.box(0.104, 0.02, 0.054), { p: [0.2, 0.94, -0.03], r: [0, 0.45, 0.05], c: OR, ch: 's' });
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.13, -0.33],
        [-0.13, -0.33]
      ],
      0.02,
      { p: [0, 0.99, -0.205], r: [-0.08, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.1, -0.01],
        [0.1, -0.01],
        [0.11, -0.31],
        [-0.11, -0.31]
      ],
      0.02,
      { p: [0, 0.99, -0.215], r: [-0.08, 0, 0], c: ROUGE }
    );
    plaque(
      b,
      [
        [0, -0.05],
        [0.038, -0.03],
        [0.046, 0.005],
        [0.03, 0.04],
        [0.018, 0.02],
        [0.008, 0.075],
        [-0.008, 0.03],
        [-0.026, 0.05],
        [-0.04, 0.012],
        [-0.045, -0.015],
        [-0.032, -0.038]
      ],
      0.012,
      { p: [0, 0.88, -0.232], r: [-0.08, 0, 0], c: OR, ch: 's', jit: 0 }
    );
    [-0.075, 0, 0.075].forEach((x, i) =>
      langue(b, [x, 0.6 - (i === 1 ? 0.05 : 0.02), -0.24], 0.045, i === 1 ? 0.16 : 0.1, {
        bas: 1,
        c: ORANGE,
        c2: FEU,
        r: [PI + 0.08, 0, 0]
      })
    );
    b.add(K.cyl(0.265, 0.205, 0.44, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: ROUGE, c2: K.mix(ROUGE, ORANGE, 0.2) });
    plaque(
      b,
      [
        [-0.14, 0],
        [0.14, 0],
        [0, -0.24]
      ],
      0.02,
      { p: [0, 1.43, -0.17], r: [-0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.11, -0.01],
        [0.11, -0.01],
        [0, -0.2]
      ],
      0.02,
      { p: [0, 1.43, -0.18], r: [-0.12, 0, 0], c: ORANGE }
    );
    b.add(K.cyl(0.16, 0.29, 0.15, 8), { p: [0, 1.47, 0], s: [1, 1, 0.8], c: ROUGE_D, c2: ROUGE });
    b.add(K.cyl(0.292, 0.296, 0.026, 8), { p: [0, 1.395, 0], s: [1, 1, 0.8], c: OR, ch: 's' });
    b.sym(sd =>
      b.group({ p: [sd * 0.31, 1.47, 0] }, b => {
        b.add(K.dome(0.13, 6, 3), { s: [1.05, 0.8, 1.15], c: BRIQUE, c2: ORANGE });
        b.add(K.cyl(0.137, 0.142, 0.03, 6), { p: [0, -0.005, 0], s: [1, 1, 1.15], c: OR, ch: 's' });
        [
          [0, 0.85, 0.07],
          [-0.07, 0.66, 0.055],
          [0.07, 0.58, 0.05]
        ].forEach(q =>
          b.add(
            K.tube(
              K.curve(
                [
                  [sd * 0.03, 0.04, q[0]],
                  [sd * 0.09 * q[1], 0.13 * q[1], q[0]],
                  [sd * 0.12 * q[1], 0.23 * q[1], q[0] * 1.1],
                  [sd * 0.1 * q[1], 0.31 * q[1], q[0] * 1.2],
                  [sd * 0.17 * q[1], 0.38 * q[1], q[0] * 1.2]
                ],
                5
              ),
              [q[2], q[2] * 0.95, q[2] * 0.8, q[2] * 0.6, q[2] * 0.35, q[2] * 0.15, 0],
              4
            ),
            { c: K.mix(ORANGE, ROUGE, 0.35), c2: FEU, ch: 'g', jit: 0.05 }
          )
        );
      })
    );
    b.add(K.cyl(0.06, 0.07, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, { p: [sd * 0.057, HY + 0.012, -0.163], r: 0.041, rot: [0, PI - sd * 0.22, 0], iris: 0x3b1a0c });
      b.add(K.box(0.052, 0.014, 0.016), {
        p: [sd * 0.06, HY + 0.072, -0.16],
        r: [0, -sd * 0.2, -sd * 0.12],
        c: 0x8a2a14,
        jit: 0
      });
      b.add(K.sph(0.026, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xf0937a,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.019, 0.042, 4), { p: [0, HY - 0.022, -0.196], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
    b.add(K.torus(0.032, 0.008, 3, 6, PI), { p: [0, HY - 0.06, -0.165], r: [-0.25, 0, PI], c: 0x7a2a1a, jit: 0 });
    const MECHES = [
      [-0.1, 0.55, 0.08],
      [-0.045, 0.2, 0.07],
      [0.08, -0.45, 0.075]
    ];
    for (const q of MECHES) {
      const r = [PI - 0.7, 0, q[1]];
      langue(b, [q[0], HY + 0.118, -0.148], 0.03, q[2], { r, c: ORANGE, c2: CHEVEUX, ep: 0.5 });
    }
    b.add(K.ico(0.2, 1), { p: [0, HY + 0.035, 0.05], s: [1.06, 1.04, 1.1], c: ROUGE_D, c2: ROUGE });
    b.add(K.torus(0.152, 0.016, 4, 12, PI * 1.3), { p: [0, HY + 0.01, -0.13], r: [0, 0, -PI * 0.15], c: OR, ch: 's' });
    b.add(
      K.tube(
        K.curve(
          [
            [0, HY + 0.15, 0.07],
            [0, HY + 0.3, 0.12],
            [0, HY + 0.4, 0.22],
            [0, HY + 0.42, 0.33],
            [0, HY + 0.37, 0.42]
          ],
          6
        ),
        [0.13, 0.105, 0.075, 0.05, 0.03, 0.015, 0],
        6
      ),
      { c: ROUGE_D, c2: ROUGE }
    );
    langue(b, [0, HY + 0.155, -0.175], 0.045, 0.09, { bas: 1, r: [PI + 0.5, 0, 0], c: ROUGE, c2: OR });
    const capeF = (u, v) => {
      const a = (u - 0.5) * 2.4,
        r = 0.26 + 0.12 * v;
      return [Math.sin(a) * r * 1.05, 1.47 - 1.0 * v, 0.03 + Math.cos(a) * r * 0.75 + 0.12 * v * v];
    };
    b.add(nappe(capeF, 8, 4, false), { c: ROUGE, c2: ROUGE_D, jit: 0.05 });
    b.add(nappe(capeF, 8, 4, true), { c: DOUBLURE, c2: BRIQUE, jit: 0.05 });
    const FLAMME = [
      [0, -0.05],
      [0.038, -0.03],
      [0.046, 0.005],
      [0.03, 0.04],
      [0.018, 0.02],
      [0.008, 0.075],
      [-0.008, 0.03],
      [-0.026, 0.05],
      [-0.04, 0.012],
      [-0.045, -0.015],
      [-0.032, -0.038]
    ];
    b.group({ p: [0, 1.08, 0.285], r: [-0.2, PI, 0], s: 2.6 }, b => {
      plaque(b, FLAMME, 0.006, { p: [0, 0, 0], c: OR, ch: 's', jit: 0 });
      plaque(b, FLAMME, 0.006, { p: [0, -0.004, -0.004], r: [0, 0, 0], c: ORANGE, jit: 0 });
    });
    for (let k = 0; k <= 8; k++) {
      const p = capeF(k / 8, 1),
        a = (k / 8 - 0.5) * 2.4,
        l = [0.12, 0.2, 0.13, 0.24, 0.15, 0.24, 0.13, 0.2, 0.12][k];
      b.group({ p: [p[0], p[1] + 0.01, p[2]], r: [0, a, 0] }, b =>
        langue(b, [0, -l / 2, 0], 0.058, l, { bas: 1, r: [PI - 0.15, 0, 0], c: ORANGE, c2: FEU, ep: 0.3 })
      );
    }
    const bras = (a, sd) => {
      const S = [sd * 0.3, 1.45, 0],
        C = arme ? [sd * 0.315, 1.15, 0] : [sd * 0.345, 1.16, 0.01],
        W = arme ? [sd * 0.31, 0.98, -0.01] : [sd * 0.36, 1.02, -0.17],
        H = arme ? [sd * 0.3, 0.9, -0.01] : [sd * 0.365, 0.995, -0.235],
        dx = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dx);
      a.add(K.tube([S, [sd * 0.33, 1.3, 0.005], C], [0.078, 0.072, 0.064], 6), { c: ROUGE, c2: ROUGE_D });
      a.add(K.tube([C, W], [0.064, 0.06], 6), { c: ROUGE });
      a.add(K.cyl(0.062, 0.09, 0.08, 6), {
        p: [W[0], W[1] + 0.02 * Math.cos(th), W[2] + 0.02 * Math.sin(th)],
        r: [th, 0, 0],
        c: ORANGE
      });
      a.add(K.cyl(0.092, 0.094, 0.018, 6), {
        p: [W[0], W[1] - 0.02 * Math.cos(th), W[2] - 0.02 * Math.sin(th)],
        r: [th, 0, 0],
        c: OR,
        ch: 's'
      });
      a.add(K.ico(0.074, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.85, 1, 1] : [0.9, 1.05, 0.75],
        c: GANT,
        c2: K.mix(GANT, ORANGE, 0.25)
      });
      a.add(K.cone(0.024, 0.065, 4), {
        p: [H[0] - sd * 0.06, H[1] + 0.01, H[2] - 0.01],
        r: [th, 0, sd * 0.9],
        c: GANT
      });
      a.add(K.torus(0.06, 0.008, 3, 8), {
        p: [W[0], W[1], W[2]],
        r: [th + PI / 2, 0, 0],
        c: ORANGE_L,
        c2: FEU,
        ch: 'g',
        jit: 0
      });
      a.add(K.oct(0.03), {
        p: arme ? [H[0] + sd * 0.06, H[1] + 0.01, H[2]] : [H[0], H[1] + 0.045, H[2]],
        s: arme ? [0.4, 1, 1] : [1, 0.35, 1],
        c: ORANGE,
        c2: FEU,
        ch: 'g',
        jit: 0
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const flamme = (f, sd) => {
      const x = sd * 0.365;
      SH.motif(f, ELK, { p: [x, 1.05, -0.24], r: [0, sd * 0.6, 0], s: 0.42 });
      [
        [0.04, 0.3, 0.02, 0.018],
        [-0.05, 0.36, -0.01, 0.014],
        [0.015, 0.43, 0.03, 0.011]
      ].forEach(q => f.add(K.oct(q[3]), { p: [x + sd * q[0], 1.05 + q[1], -0.24 + q[2]], c: FEU, ch: 'g', jit: 0 }));
    };
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      flamme(fL, -1);
      flamme(fR, 1);
      parts.push(
        {
          name: 'flamL',
          b: fL,
          parent: 'armL',
          pivot: [-0.365, 1.05, -0.24],
          anim: [{ k: 'scl', axis: 'y', amp: 0.35, sp: 11 }]
        },
        {
          name: 'flamR',
          b: fR,
          parent: 'armR',
          pivot: [0.365, 1.05, -0.24],
          anim: [{ k: 'scl', axis: 'y', amp: 0.35, sp: 13, ph: 2 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.2,
      jambes,
      pas: 0.5,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x6b4030,
    CUIR_D = 0x46291e,
    PEAU = PAL.skin,
    HY = 1.655;
  let ELK, E, PL, PL_D, PL_L, FER, FER_D, TISSU, TISSU_D, MOUST;
  const palRoc = el => {
    ELK = K.EL[el] ? el : 'terre';
    E = K.EL[ELK];
    PL = K.mix(E.main, E.dark, 0.68);
    PL_D = K.mix(E.dark, E.deep, 0.5);
    PL_L = E.main;
    FER = K.mix(0x737b84, E.dark, 0.15);
    FER_D = K.mix(PAL.ironL, E.deep, 0.25);
    TISSU = K.mix(E.dark, E.deep, 0.3);
    TISSU_D = K.mix(E.deep, PAL.black, 0.3);
    MOUST = K.mix(0x8a4a22, E.dark, 0.3);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const ECU = [
    [-0.25, 0.3],
    [0.25, 0.3],
    [0.28, 0.24],
    [0.28, -0.06],
    [0.17, -0.27],
    [0, -0.38],
    [-0.17, -0.27],
    [-0.28, -0.06],
    [-0.28, 0.24]
  ];
  const CHEVRON = [
    [-0.2, 0.02],
    [0, 0.16],
    [0.2, 0.02],
    [0.2, -0.06],
    [0, 0.08],
    [-0.2, -0.06]
  ];
  const bouclier = (b, o) =>
    b.group(o, b => {
      plaque(b, ECU, 0.05, { p: [0, 0, 0.03], c: OR_D, c2: OR, ch: 's' });
      plaque(b, ECU, 0.03, { p: [0, 0.005, -0.02], s: [0.86, 0.86, 1], c: PL_D, c2: PL });
      plaque(b, CHEVRON, 0.015, { p: [0, -0.05, -0.05], c: PL_L });
      b.add(K.cyl(0.085, 0.1, 0.04, 8), { p: [0, 0.07, -0.06], r: [-PI / 2, 0, 0], c: OR, ch: 's' });
      b.add(K.oct(0.06), { p: [0, 0.07, -0.09], s: [1, 1.25, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    });
  MODELS['hero.roc'] = ctx => {
    palRoc(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2701),
      aL = K.make(2702),
      aR = K.make(2703),
      mR = K.make(2704);
    b.sym(sd => {
      const x = sd * 0.15;
      b.add(K.box(0.19, 0.13, 0.34, 0.8, 0.7), { p: [x, 0.065, -0.05], c: PL_D, c2: PL });
      b.add(K.cyl(0.1, 0.115, 0.3, 6), { p: [x, 0.28, 0], c: PL_D, c2: PL });
      b.add(K.cyl(0.12, 0.124, 0.035, 6), { p: [x, 0.145, 0], c: OR, ch: 's' });
      b.add(K.ico(0.095, 0), { p: [x, 0.46, -0.05], s: [1.05, 0.95, 0.9], c: PL_L, c2: PL });
      b.add(K.cyl(0.12, 0.1, 0.32, 6), { p: [x, 0.62, 0], c: FER_D, c2: FER });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.3, 0.355, 0.24, 8), { p: [0, 0.86, 0], s: [1, 1, 0.78], c: PL_D, c2: PL });
    b.add(K.cyl(0.357, 0.362, 0.03, 8), { p: [0, 0.745, 0], s: [1, 1, 0.78], c: OR, ch: 's' });
    b.add(K.cyl(0.305, 0.305, 0.1, 8), { p: [0, 1.0, 0], s: [1, 1, 0.8], c: CUIR });
    b.add(K.box(0.14, 0.12, 0.04), { p: [0, 1.0, -0.25], c: OR, ch: 's' });
    b.add(K.oct(0.035), { p: [0, 1.0, -0.275], s: [1, 1.2, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    plaque(
      b,
      [
        [-0.12, 0],
        [0.12, 0],
        [0.13, -0.32],
        [0, -0.4],
        [-0.13, -0.32]
      ],
      0.02,
      { p: [0, 0.95, -0.275], r: [0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.1, -0.01],
        [0.1, -0.01],
        [0.11, -0.3],
        [0, -0.37],
        [-0.11, -0.3]
      ],
      0.02,
      { p: [0, 0.95, -0.285], r: [0.12, 0, 0], c: TISSU, c2: K.mix(TISSU, PL, 0.35) }
    );
    plaque(b, CHEVRON, 0.012, { p: [0, 0.8, -0.322], r: [0.12, 0, 0], s: 0.62, c: OR, ch: 's' });
    b.add(K.cyl(0.36, 0.29, 0.46, 8), { p: [0, 1.27, 0], s: [1, 1, 0.78], c: PL, c2: K.mix(PL, PL_L, 0.3) });
    b.add(K.cyl(0.305, 0.31, 0.045, 8), { p: [0, 1.08, 0], s: [1, 1, 0.8], c: FER });
    const PEC = [
      [-0.2, 0],
      [0.2, 0],
      [0.23, -0.1],
      [0.13, -0.24],
      [0, -0.28],
      [-0.13, -0.24],
      [-0.23, -0.1]
    ];
    plaque(b, PEC, 0.03, { p: [0, 1.47, -0.245], r: [-0.18, 0, 0], c: OR, ch: 's' });
    plaque(b, PEC, 0.03, {
      p: [0, 1.46, -0.255],
      r: [-0.18, 0, 0],
      s: [0.88, 0.88, 1],
      c: PL_L,
      c2: K.mix(PL_L, E.light, 0.4)
    });
    b.add(K.torus(0.045, 0.012, 4, 8), { p: [0, 1.33, -0.31], r: [-0.18, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.045), { p: [0, 1.33, -0.315], s: [1, 1.3, 0.6], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    b.add(K.cyl(0.19, 0.28, 0.14, 8), { p: [0, 1.52, 0.01], s: [1, 1, 0.85], c: PL_D, c2: PL });
    b.add(K.cyl(0.195, 0.2, 0.025, 8), { p: [0, 1.59, 0.01], s: [1, 1, 0.85], c: OR, ch: 's' });
    b.sym(sd =>
      b.group({ p: [sd * 0.43, 1.5, 0], r: [0, 0, -sd * 0.3] }, b => {
        b.add(K.cyl(0.2, 0.235, 0.09, 7), { p: [sd * 0.02, -0.07, 0], s: [1.1, 1, 1.1], c: PL_D, c2: PL });
        b.add(K.dome(0.23, 7, 3), { s: [1.1, 0.7, 1.1], c: PL, c2: PL_L });
        b.add(K.cyl(0.24, 0.245, 0.035, 7), { p: [0, -0.005, 0], s: [1.1, 1, 1.1], c: OR, ch: 's' });
        [-0.09, 0, 0.09].forEach(z => b.add(K.oct(0.024), { p: [0, 0.155, z], c: OR, ch: 's' }));
      })
    );
    b.add(K.cyl(0.075, 0.085, 0.1, 6), { p: [0, 1.56, -0.01], c: K.shade(PEAU, 0.85) });
    b.group({ p: [0, HY, 0], s: 1.1 }, b => {
      b.add(K.sph(0.16, 9, 7), { p: [0, 0, -0.03], s: [1.02, 1, 0.95], c: PEAU, flat: false, jit: 0 });
      b.sym(sd => {
        SH.eye(b, { p: [sd * 0.058, 0.008, -0.16], r: 0.04, rot: [0, PI - sd * 0.22, 0], iris: 0x2a1a0c });
        b.add(K.box(0.062, 0.022, 0.02), {
          p: [sd * 0.062, 0.062, -0.158],
          r: [0, -sd * 0.2, sd * 0.1],
          c: MOUST,
          jit: 0
        });
        b.add(K.sph(0.026, 5, 3), {
          p: [sd * 0.1, -0.04, -0.14],
          s: [1, 0.6, 0.4],
          c: 0xf0937a,
          flat: false,
          jit: 0
        });
        b.add(
          K.tube(
            K.curve(
              [
                [sd * 0.004, -0.042, -0.188],
                [sd * 0.045, -0.052, -0.18],
                [sd * 0.088, -0.045, -0.158],
                [sd * 0.108, -0.016, -0.138]
              ],
              4
            ),
            [0.013, 0.016, 0.015, 0.011, 0.006, 0.002],
            5
          ),
          { c: MOUST, jit: 0 }
        );
      });
      b.add(K.cone(0.026, 0.05, 4), { p: [0, -0.015, -0.2], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
      b.add(K.torus(0.046, 0.012, 3, 8, PI), { p: [0, -0.088, -0.158], r: [-0.3, 0, PI], c: 0x7a2a1a, jit: 0 });
      b.add(K.dome(0.2, 9, 4), { p: [0, 0.015, 0], r: [0.32, 0, 0], s: [1.03, 1, 1.08], c: PL, c2: PL_L });
      b.add(K.torus(0.2, 0.016, 4, 14), {
        p: [0, 0.015, 0],
        r: [PI / 2 + 0.32, 0, 0],
        s: [1.03, 1.08, 1],
        c: OR,
        ch: 's'
      });
      b.sym(sd =>
        b.add(K.box(0.035, 0.14, 0.14, 1, 0.75), {
          p: [sd * 0.18, -0.03, 0.01],
          r: [0.12, 0, sd * 0.1],
          c: PL_D,
          c2: PL
        })
      );
      b.add(K.torus(0.212, 0.03, 4, 9, PI * 0.8), {
        p: [0, 0.03, 0],
        r: [-PI / 2 + 1.05, 0, PI / 2 - PI * 0.4],
        s: [1.03, 1.03, 1.3],
        c: PL_L,
        c2: K.mix(PL_L, E.light, 0.3)
      });
      b.sym(sd => b.add(K.oct(0.03), { p: [sd * 0.205, 0.03, -0.01], c: OR, ch: 's' }));
      b.group({ p: [0, 0.015, 0], r: [0.32, 0, 0], s: [0.45, 1, 1] }, b =>
        b.add(
          K.tube(
            [-1.0, -0.5, 0, 0.5, 0.95].map(a => [0, 0.2 * Math.cos(a), -0.215 * Math.sin(a)]),
            [0.025, 0.045, 0.05, 0.045, 0.025],
            5
          ),
          { c: OR_D, c2: OR, ch: 's' }
        )
      );
    });
    const capeF = (u, v) => {
      const a = (u - 0.5) * 2.2,
        r = 0.33 + 0.08 * v;
      return [Math.sin(a) * r * 1.05, 1.5 - 0.75 * v, 0.05 + Math.cos(a) * r * 0.72 + 0.08 * v * v];
    };
    b.add(nappe(capeF, 8, 3, false), { c: TISSU, c2: K.mix(TISSU, PL, 0.3), jit: 0.05 });
    b.add(nappe(capeF, 8, 3, true), { c: TISSU_D, jit: 0.05 });
    b.add(
      K.tube(
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => capeF(k / 8, 1)),
        0.016,
        4
      ),
      { c: OR, ch: 's' }
    );
    plaque(b, CHEVRON, 0.012, { p: [0, 1.2, 0.45], r: [-0.12, PI, 0], s: 0.68, c: OR, ch: 's' });
    if (arme) bouclier(b, { p: [0, 1.12, 0.4], r: [0.08, PI, 0], s: 0.95 });
    const bras = (a, sd) => {
      const S = [sd * 0.42, 1.44, 0],
        gauche = sd < 0,
        C = arme ? [sd * 0.44, 1.15, 0.01] : gauche ? [sd * 0.46, 1.17, 0.04] : [sd * 0.46, 1.16, 0.02],
        W = arme ? [sd * 0.44, 0.96, -0.01] : gauche ? [sd * 0.46, 1.12, -0.2] : [sd * 0.47, 0.98, -0.12],
        H = arme ? [sd * 0.44, 0.88, -0.01] : gauche ? [sd * 0.46, 1.1, -0.28] : [sd * 0.475, 0.92, -0.18],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.44, 1.3, 0.01], C], [0.105, 0.1, 0.092], 6), { c: FER_D, c2: FER });
      a.add(K.cyl(0.11, 0.105, 0.09, 6), { p: [sd * 0.44, 1.27, 0.01], c: PL_D, c2: PL });
      a.add(K.ico(0.08, 0), { p: C, c: PL_L, c2: PL });
      a.add(K.tube([C, W], [0.09, 0.098], 6), { c: PL, c2: PL_L });
      a.add(K.cyl(0.104, 0.104, 0.035, 6), { p: W, r: [th, 0, 0], c: OR, ch: 's' });
      a.group({ p: H, r: [th, 0, 0] }, a => {
        a.add(K.box(0.15, 0.15, 0.15, 0.9, 0.9), { c: PL_D, c2: PL });
        if (arme || sd > 0)
          a.add(K.box(0.16, 0.05, 0.08), { p: [0, -0.05, -0.05], c: FER, c2: K.mix(FER, 0xffffff, 0.2) });
        a.add(K.box(0.05, 0.08, 0.06), { p: [-sd * 0.08, 0.0, -0.04], r: [0, 0, sd * 0.3], c: PL_D });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    if (!arme) bouclier(aL, { p: [-0.58, 1.08, -0.12], r: [0, 0.95, 0] });
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      SH.motif(mR, ELK, { p: [0.475, 1.0, -0.18], r: [0, 0.6, 0], s: 0.42 });
      [
        [0.05, 0.3, 0.02, 0.018],
        [-0.05, 0.36, -0.01, 0.014],
        [0.015, 0.43, 0.03, 0.011]
      ].forEach(q => mR.add(K.oct(q[3]), { p: [0.475 + q[0], 1.0 + q[1], -0.18 + q[2]], c: E.glow, ch: 'g', jit: 0 }));
      parts.push({
        name: 'motR',
        b: mR,
        parent: 'armR',
        pivot: [0.475, 1.0, -0.18],
        anim: [{ k: 'scl', axis: 'y', amp: 0.3, sp: 9 }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.2,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    CUIR = 0x7a4a30,
    CUIR_D = 0x4a2c1e,
    ACIER = PAL.steel,
    PEAU = 0xf0c49a,
    HY = 1.66;
  let ELK, E, PL, PL_D, PL_L, LEG, FOUL, CHEVEUX, CHEVEUX_D;
  const palSylve = el => {
    ELK = K.EL[el] ? el : 'bois';
    E = K.EL[ELK];
    PL = K.mix(E.main, E.dark, 0.45);
    PL_D = K.mix(E.dark, E.deep, 0.3);
    PL_L = K.mix(E.main, E.light, 0.4);
    LEG = K.mix(K.mix(E.dark, E.deep, 0.5), 0x4a3a30, 0.4);
    FOUL = K.mix(E.main, E.light, 0.6);
    CHEVEUX = 0x4a3668;
    CHEVEUX_D = 0x2a1d3d;
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const FEUILLE = [
    [-0.22, 0],
    [0.22, 0],
    [0.3, -0.45],
    [0, -1],
    [-0.3, -0.45]
  ];
  const LAME = [
    [-0.03, 0],
    [0.03, 0],
    [0.036, 0.37],
    [0, 0.5],
    [-0.036, 0.37]
  ];
  const lame = (b, o) =>
    b.group(o, b => {
      plaque(b, LAME, 0.012, { p: [0, 0, 0.006], c: ACIER, c2: 0xe8eef2, ch: 's', jit: 0 });
      b.add(K.box(0.14, 0.025, 0.035), { p: [0, 0, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.016, 0.018, 0.11, 5), { p: [0, -0.068, 0], c: CUIR_D });
      b.add(K.oct(0.024), { p: [0, -0.135, 0], s: [1, 1.3, 1], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
    });
  MODELS['hero.sylve'] = ctx => {
    palSylve(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2801),
      aL = K.make(2802),
      aR = K.make(2803),
      mL = K.make(2804);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.115, 0.09, 0.26, 0.85, 0.65), { p: [x, 0.045, -0.035], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.066, 0.07, 0.34, 6), { p: [x, 0.26, 0], c: CUIR_D, c2: CUIR });
      plaque(b, FEUILLE, 0.015, {
        p: [x + sd * 0.01, 0.37, -0.07],
        r: [PI - 0.15, 0, sd * 0.25],
        s: [0.32, 0.16, 1],
        c: PL,
        c2: PL_L
      });
      b.add(K.oct(0.055), { p: [x, 0.47, -0.055], s: [0.9, 1.3, 0.6], c: PL_L, c2: E.light });
      b.add(K.cyl(0.074, 0.064, 0.36, 6), { p: [x, 0.6, 0], c: LEG });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.175, 0.195, 0.16, 8), { p: [0, 0.89, 0], s: [1, 1, 0.8], c: LEG });
    b.add(K.cyl(0.185, 0.19, 0.06, 8), { p: [0, 0.99, 0], s: [1, 1, 0.8], c: CUIR });
    plaque(b, FEUILLE, 0.015, { p: [0, 1.035, -0.155], s: [0.16, 0.09, 1], c: OR, ch: 's' });
    [-1.25, -0.62, 0, 0.62, 1.25, PI - 0.55, PI, PI + 0.55].forEach((a, i) =>
      b.group({ p: [Math.sin(a) * 0.18, 0.975, -Math.cos(a) * 0.145], r: [0, -a, 0] }, b =>
        plaque(b, FEUILLE, 0.014, {
          p: [0, 0, 0],
          r: [0.22, 0, 0],
          s: [0.36, i === 2 || i === 6 ? 0.3 : 0.24, 1],
          c: i % 2 ? PL_D : PL,
          c2: i % 2 ? PL : PL_L
        })
      )
    );
    b.add(K.cyl(0.205, 0.165, 0.4, 8), { p: [0, 1.22, 0], s: [1, 1, 0.74], c: PL, c2: K.mix(PL, PL_L, 0.25) });
    plaque(
      b,
      [
        [-0.13, 0],
        [0.13, 0],
        [0, -0.22]
      ],
      0.02,
      { p: [0, 1.42, -0.135], r: [-0.12, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.105, -0.01],
        [0.105, -0.01],
        [0, -0.185]
      ],
      0.02,
      { p: [0, 1.42, -0.145], r: [-0.12, 0, 0], c: PL_L }
    );
    b.add(K.box(0.05, 0.56, 0.02), { p: [0.0, 1.22, -0.143], r: [-0.04, 0, -0.72], c: CUIR_D });
    b.add(K.oct(0.022), { p: [0.095, 1.33, -0.152], c: OR, ch: 's' });
    b.add(K.cyl(0.1, 0.135, 0.08, 8), { p: [0, 1.47, 0], s: [1, 1, 0.85], c: FOUL, c2: K.mix(FOUL, E.light, 0.4) });
    b.add(K.oct(0.04), { p: [0.085, 1.455, -0.105], s: [1, 0.8, 0.7], c: FOUL });
    [
      [0.07, 0.25],
      [0.1, -0.2]
    ].forEach(q =>
      plaque(
        b,
        [
          [-0.022, 0],
          [0.022, 0],
          [0.03, -0.12],
          [0, -0.09],
          [-0.03, -0.12]
        ],
        0.012,
        { p: [q[0], 1.45, -0.115], r: [-0.25, 0, q[1]], c: FOUL, c2: K.mix(FOUL, E.light, 0.4) }
      )
    );
    b.group({ p: [-0.27, 1.47, 0] }, b => {
      b.add(K.dome(0.1, 6, 2), { s: [1.1, 0.7, 1.1], c: CUIR, c2: K.mix(CUIR, PL, 0.3) });
      [
        [-0.065, 0.85],
        [0.065, 0.85],
        [0, 1]
      ].forEach((q, i) =>
        b.group({ p: [-0.01, 0.045, q[0]], r: [0, PI / 2, 0] }, b =>
          plaque(b, FEUILLE, 0.018, {
            p: [0, 0, 0],
            r: [0.85, 0, i === 2 ? 0 : i ? -0.3 : 0.3],
            s: [0.3 * q[1], 0.21 * q[1], 1],
            c: i === 2 ? PL_L : PL,
            c2: i === 2 ? E.light : PL_L
          })
        )
      );
      b.add(K.oct(0.025), { p: [-0.03, 0.08, 0], c: OR, ch: 's' });
    });
    b.add(K.dome(0.085, 6, 2), { p: [0.27, 1.46, 0], s: [1.1, 0.7, 1.1], c: CUIR, c2: K.mix(CUIR, OR, 0.15) });
    b.sym(sd => lame(b, { p: [sd * 0.14, 1.41, 0.2 + sd * 0.012], r: [-0.12, 0, PI - sd * 0.5] }));
    b.add(K.box(0.08, 0.08, 0.03), { p: [0, 1.15, 0.19], r: [0, 0, PI / 4], c: CUIR_D });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.152, 9, 7), { p: [0, HY, -0.03], s: [0.95, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, {
        p: [sd * 0.055, HY + 0.008, -0.155],
        r: 0.041,
        rot: [0, PI - sd * 0.22, 0],
        iris: K.mix(E.dark, 0x1c2a16, 0.3)
      });
      b.add(K.box(0.035, 0.014, 0.012), {
        p: [sd * 0.086, HY + 0.04, -0.148],
        r: [0, -sd * 0.35, sd * 0.5],
        c: 0x2a1810,
        jit: 0
      });
      b.add(K.box(0.046, 0.011, 0.014), {
        p: [sd * 0.058, HY + 0.07, -0.152],
        r: [0, -sd * 0.2, -sd * 0.18],
        c: CHEVEUX_D,
        jit: 0
      });
      b.add(K.sph(0.024, 5, 3), {
        p: [sd * 0.093, HY - 0.035, -0.132],
        s: [1, 0.6, 0.4],
        c: 0xf2907e,
        flat: false,
        jit: 0
      });
      b.add(K.cone(0.03, 0.1, 4), {
        p: [sd * 0.155, HY + 0.01, 0.0],
        r: [0.5, 0, -sd * 1.15],
        s: [1, 1, 0.45],
        c: PEAU,
        c2: K.shade(PEAU, 1.05)
      });
    });
    b.add(K.cone(0.015, 0.032, 4), { p: [0, HY - 0.02, -0.18], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.9) });
    b.add(K.torus(0.03, 0.008, 3, 6, PI), { p: [0, HY - 0.058, -0.152], r: [-0.25, 0, PI], c: 0xb03a3a, jit: 0 });
    b.add(K.ico(0.168, 1), { p: [0, HY + 0.035, 0.03], s: [1.0, 1.0, 1.06], c: CHEVEUX_D, c2: CHEVEUX });
    [
      [-0.1, 0.11, 0.12],
      [-0.04, 0.13, 0.13],
      [0.025, 0.125, 0.11],
      [0.085, 0.105, 0.08]
    ].forEach(q =>
      b.add(K.cone(0.045, q[2], 4), {
        p: [q[0], HY + q[1], -0.125],
        r: [PI + 0.45, 0, -1.0],
        s: [1, 1, 0.45],
        c: CHEVEUX,
        c2: K.mix(CHEVEUX, 0xffd9a0, 0.2)
      })
    );
    b.sym(sd =>
      b.add(
        K.tube(
          K.curve(
            [
              [sd * 0.118, HY + 0.09, -0.11],
              [sd * 0.15, HY - 0.0, -0.105],
              [sd * 0.145, HY - 0.1, -0.08],
              [sd * 0.12, HY - 0.17, -0.06]
            ],
            5
          ),
          [0.035, 0.038, 0.034, 0.028, 0.02, 0.01],
          5
        ),
        { c: CHEVEUX, c2: K.mix(CHEVEUX, 0xffd9a0, 0.15), jit: 0.03 }
      )
    );
    b.add(K.torus(0.163, 0.009, 3, 10, PI), {
      p: [0, HY + 0.085, -0.02],
      r: [-PI / 2 - 0.35, 0, PI],
      s: [1.02, 1.1, 1],
      c: OR,
      ch: 's'
    });
    plaque(b, FEUILLE, 0.012, {
      p: [-0.075, HY + 0.155, -0.14],
      r: [-0.45, 0.3, 0.4],
      s: [0.11, 0.085, 1],
      c: E.main,
      c2: E.glow,
      ch: 'g',
      jit: 0
    });
    const TRESSE = K.curve(
      [
        [0, HY - 0.01, 0.15],
        [0.02, HY - 0.13, 0.22],
        [0.0, 1.36, 0.3],
        [-0.06, 1.2, 0.37],
        [-0.1, 1.04, 0.46]
      ],
      10
    );
    b.add(K.ico(0.075, 0), { p: [0, HY - 0.0, 0.13], s: [1.1, 1, 0.9], c: CHEVEUX_D, c2: CHEVEUX });
    TRESSE.forEach((p, i) => {
      if (i === 0) return;
      const r = 0.058 - i * 0.0025;
      b.add(K.ico(r, 0), {
        p,
        r: [0.3, 0, i % 2 ? 0.55 : -0.55],
        s: [1.05, 1.45, 0.85],
        c: i % 2 ? CHEVEUX : CHEVEUX_D,
        c2: CHEVEUX
      });
    });
    const fin = TRESSE[TRESSE.length - 1];
    b.add(K.cyl(0.03, 0.03, 0.04, 6), { p: [fin[0], fin[1] - 0.04, fin[2]], c: OR, ch: 's' });
    b.add(K.cone(0.045, 0.13, 5), {
      p: [fin[0], fin[1] - 0.12, fin[2] + 0.01],
      r: [PI, 0, 0],
      c: CHEVEUX,
      c2: CHEVEUX_D
    });
    const bras = (a, sd) => {
      const S = [sd * 0.275, 1.43, 0],
        gauche = sd < 0,
        C = arme ? [sd * 0.3, 1.15, 0.01] : gauche ? [sd * 0.33, 1.2, 0.04] : [sd * 0.32, 1.16, 0.03],
        W = arme ? [sd * 0.3, 0.97, -0.01] : gauche ? [sd * 0.31, 1.15, -0.2] : [sd * 0.31, 1.02, -0.15],
        H = arme ? [sd * 0.3, 0.9, -0.01] : gauche ? [sd * 0.305, 1.16, -0.27] : [sd * 0.3, 0.99, -0.215],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.3, 1.3, 0.02], C], [0.058, 0.052, 0.046], 6), { c: K.shade(PEAU, 0.95), c2: PEAU });
      a.add(K.tube([C, W], [0.05, 0.058], 6), { c: CUIR, c2: K.mix(CUIR, 0xffffff, 0.1) });
      a.group({ p: [(C[0] + W[0]) / 2 + sd * 0.045, (C[1] + W[1]) / 2, (C[2] + W[2]) / 2], r: [th - PI, 0, 0] }, a =>
        plaque(a, FEUILLE, 0.012, { p: [0, 0.1, 0], r: [0, (sd * PI) / 2, 0], s: [0.22, 0.2, 1], c: PL, c2: PL_L })
      );
      a.add(K.cyl(0.062, 0.062, 0.025, 6), { p: W, r: [th, 0, 0], c: OR, ch: 's' });
      a.add(K.ico(0.06, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.8, 1.05, 1] : [0.9, 1.05, 0.75],
        c: PEAU,
        c2: K.shade(PEAU, 1.04)
      });
      a.add(K.cone(0.02, 0.055, 4), { p: [H[0] - sd * 0.05, H[1] + 0.01, H[2] - 0.01], r: [th, 0, sd * 0.9], c: PEAU });
    };
    bras(aL, -1);
    bras(aR, 1);
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      const M = [-0.305, 1.2, -0.275];
      SH.motif(mL, ELK, { p: M, r: [0, -0.5, 0], s: 0.34 });
      mL.add(K.torus(0.075, 0.009, 3, 10), {
        p: [M[0], M[1] + 0.05, M[2]],
        r: [PI / 2 - 0.3, 0, 0],
        c: E.light,
        c2: E.glow,
        ch: 'g',
        jit: 0
      });
      [
        [-0.05, 0.28, 0.02, 0.016],
        [0.05, 0.33, -0.01, 0.013],
        [-0.015, 0.4, 0.03, 0.01]
      ].forEach(q => mL.add(K.oct(q[3]), { p: [M[0] + q[0], M[1] + q[1], M[2] + q[2]], c: E.glow, ch: 'g', jit: 0 }));
      parts.push({
        name: 'motL',
        b: mL,
        parent: 'armL',
        pivot: M,
        anim: [{ k: 'scl', axis: 'y', amp: 0.3, sp: 10 }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    CUIR_D = 0x3a2a22,
    ACIER = PAL.steel,
    PEAU = PAL.skin,
    HY = 1.66,
    PENCHE = -0.1;
  let ELK, E, TEN, TEN_D, TEN_L, VIF, VIF_D, VESTE, CHEV;
  const palVolt = el => {
    ELK = K.EL[el] ? el : 'elec';
    E = K.EL[ELK];
    TEN = K.mix(E.deep, 0x343a44, 0.7);
    TEN_D = K.mix(E.deep, 0x252a31, 0.72);
    TEN_L = K.mix(E.dark, 0x5a6470, 0.6);
    VIF = E.main;
    VIF_D = K.mix(E.main, E.dark, 0.45);
    VESTE = K.mix(E.main, E.dark, 0.3);
    CHEV = K.mix(E.light, 0xffffff, 0.35);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0], s: o.s || 1 }, b =>
      b.add(K.prism(pts, ep), {
        r: [-PI / 2, 0, 0],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit === undefined ? 0.04 : o.jit
      })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const ECLAIR = [
    [-0.02, -0.15],
    [0.07, 0.0],
    [0.015, 0.0],
    [0.06, 0.15],
    [-0.06, -0.01],
    [-0.005, -0.01],
    [-0.05, -0.15]
  ];
  const LAME = [
    [-0.022, 0],
    [0.028, 0],
    [0.05, 0.16],
    [0.03, 0.3],
    [-0.005, 0.38],
    [0.0, 0.24],
    [-0.02, 0.1]
  ];
  MODELS['hero.volt'] = ctx => {
    palVolt(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2901),
      aL = K.make(2902),
      aR = K.make(2903),
      mL = K.make(2904),
      mR = K.make(2905);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.11, 0.09, 0.25, 0.8, 0.6), { p: [x, 0.045, -0.03], c: TEN_D, c2: TEN });
      b.add(K.cone(0.05, 0.12, 4), { p: [x, 0.04, -0.19], r: [-PI / 2, 0, 0], s: [1.1, 1, 0.6], c: TEN_D, c2: TEN_L });
      b.add(K.cyl(0.062, 0.068, 0.34, 6), { p: [x, 0.26, 0], c: TEN, c2: TEN_L });
      plaque(
        b,
        [
          [-0.05, 0],
          [0.05, 0],
          [0.035, 0.1],
          [0, 0.2],
          [-0.035, 0.1]
        ],
        0.03,
        { p: [x, 0.38, -0.06], r: [0.25, 0, 0], c: VIF_D, c2: VIF }
      );
      b.add(K.cyl(0.072, 0.062, 0.36, 6), { p: [x, 0.6, 0], c: TEN_D, c2: TEN });
      plaque(b, ECLAIR, 0.012, {
        p: [x + sd * 0.066, 0.62, 0],
        r: [0, (-sd * PI) / 2, 0],
        s: [0.5, 0.95, 1],
        c: VIF,
        c2: E.light,
        jit: 0
      });
    });
    const jambes = b.items.length;
    b.group({ p: [0, 0.9, 0], r: [PENCHE, 0, 0] }, b =>
      b.group({ p: [0, -0.9, 0] }, b => {
        b.add(K.cyl(0.17, 0.185, 0.16, 8), { p: [0, 0.88, 0], s: [1, 1, 0.8], c: TEN_D, c2: TEN });
        b.add(K.cyl(0.18, 0.185, 0.055, 8), { p: [0, 0.97, 0], s: [1, 1, 0.8], c: CUIR_D });
        plaque(b, ECLAIR, 0.02, { p: [0, 0.97, -0.15], s: 0.33, c: VIF, c2: E.glow, ch: 'g', jit: 0 });
        plaque(
          b,
          [
            [-0.05, 0],
            [0.05, 0],
            [0.06, -0.2],
            [0.02, -0.14],
            [0, -0.3],
            [-0.03, -0.16],
            [-0.06, -0.24]
          ],
          0.012,
          { p: [-0.15, 0.95, -0.06], r: [0.1, 0.9, 0.12], c: VIF_D, c2: VIF }
        );
        b.group({ p: [0.18, 0.9, 0.05], r: [0.3, 0, 2.5] }, b => {
          b.add(K.cyl(0.024, 0.03, 0.2, 5), { p: [0, 0.1, 0], c: CUIR_D });
          b.add(K.box(0.08, 0.02, 0.03), { p: [0, -0.005, 0], c: OR, ch: 's' });
          b.add(K.cyl(0.013, 0.015, 0.08, 5), { p: [0, -0.05, 0], c: TEN_D });
          b.add(K.oct(0.018), { p: [0, -0.1, 0], c: VIF, c2: E.glow, ch: 'g', jit: 0 });
        });
        b.add(K.cyl(0.2, 0.16, 0.42, 8), { p: [0, 1.2, 0], s: [1, 1, 0.72], c: K.mix(VESTE, E.dark, 0.3), c2: VESTE });
        b.add(K.cyl(0.165, 0.17, 0.05, 8), { p: [0, 1.015, 0], s: [1, 1, 0.74], c: TEN_D });
        b.add(K.box(0.035, 0.5, 0.015), { p: [0, 1.2, -0.13], r: [-0.05, 0, 0.6], c: CUIR_D });
        b.add(K.box(0.035, 0.5, 0.015), { p: [0, 1.2, -0.128], r: [-0.05, 0, -0.6], c: CUIR_D });
        b.add(K.oct(0.03), { p: [0, 1.21, -0.14], s: [1, 1, 0.5], c: OR, ch: 's' });
        plaque(b, ECLAIR, 0.015, { p: [0.085, 1.33, -0.135], r: [-0.1, -0.35, 0], s: 0.42, c: TEN_D, c2: TEN, jit: 0 });
        b.group({ p: [-0.27, 1.44, -0.01], r: [0, 0, 0.35] }, b => {
          b.add(K.dome(0.105, 6, 2), { s: [1.15, 0.6, 1.15], c: TEN_L, c2: K.mix(TEN_L, VIF, 0.25) });
          b.add(K.cyl(0.12, 0.124, 0.025, 6), { p: [0, -0.005, 0], s: [1, 1, 1.05], c: VIF, c2: E.light });
          [-0.06, 0, 0.06].forEach((z, i) =>
            b.add(K.cone(0.03, i === 1 ? 0.1 : 0.075, 4), {
              p: [-0.1, -0.04, z],
              r: [PI, 0, -0.35],
              s: [1, 1, 0.5],
              c: VIF,
              c2: VIF_D
            })
          );
        });
        b.add(K.cyl(0.11, 0.14, 0.1, 8), { p: [0, 1.48, 0.0], s: [1, 1, 0.9], c: VIF_D, c2: VIF });
        const pan = (L, lar, dy, dx, ph) => {
          const f = (u, v) => {
            const a = 1.3 * u * u + 0.2 * Math.sin(u * 5 + ph),
              w = (v - 0.5) * lar * (1 - 0.3 * u),
              z = 0.1 + u * L,
              y = 1.49 + dy * u * u - 0.07 * Math.sin(u * 6 + ph) * u - w * Math.cos(a),
              x = 0.04 + dx * u + 0.04 * Math.sin(u * 4 + ph) + w * Math.sin(a);
            return [x, y, z];
          };
          b.add(nappe(f, 9, 1, false), { c: VIF_D, c2: VIF, jit: 0.04 });
          b.add(nappe(f, 9, 1, true), { c: VIF_D, jit: 0.04 });
          const p = f(1, 0.5);
          b.add(K.cone(lar * 0.4, 0.14, 4), {
            p: [p[0], p[1], p[2] + 0.06],
            r: [PI / 2, 0, 0.6],
            s: [1, 1, 0.25],
            c: VIF,
            c2: E.light
          });
        };
        pan(0.66, 0.14, -0.22, 0.14, 0);
        pan(0.5, 0.12, -0.34, 0.05, 1.8);
        b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.53, 0], c: K.shade(PEAU, 0.85) });
        b.add(K.sph(0.152, 9, 7), { p: [0, HY, -0.03], s: [0.96, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
        b.sym(sd => {
          SH.eye(b, {
            p: [sd * 0.056, HY + 0.012, -0.155],
            r: 0.04,
            rot: [0, PI - sd * 0.22, 0],
            iris: K.mix(E.dark, 0x1a1410, 0.4)
          });
          b.add(K.box(0.055, 0.014, 0.016), {
            p: [sd * 0.06, HY + 0.072, -0.152],
            r: [0, -sd * 0.2, sd * 0.1],
            c: K.mix(CHEV, 0x3a2a20, 0.5),
            jit: 0
          });
        });
        b.add(K.sph(0.158, 9, 4, { t0: PI * 0.58, t1: PI * 0.9 }), {
          p: [0, HY - 0.005, -0.035],
          r: [0, -PI / 2, 0],
          s: [1.0, 1.04, 0.98],
          c: TEN_D,
          c2: TEN
        });
        b.add(K.torus(0.152, 0.01, 3, 10, PI), {
          p: [0, HY - 0.038, -0.04],
          r: [PI / 2 + 0.1, 0, PI],
          s: [1.04, 1.02, 1],
          c: VIF
        });
        b.add(K.ico(0.19, 1), { p: [0, HY + 0.03, 0.04], s: [1.03, 1.0, 1.08], c: VIF_D, c2: VIF });
        b.add(K.torus(0.152, 0.016, 4, 12, PI * 1.3), {
          p: [0, HY + 0.005, -0.13],
          r: [0, 0, -PI * 0.15],
          c: TEN_D,
          c2: TEN
        });
        b.add(
          K.tube(
            K.curve(
              [
                [0, HY + 0.12, 0.1],
                [0, HY + 0.17, 0.22],
                [0, HY + 0.16, 0.33],
                [0, HY + 0.2, 0.44]
              ],
              5
            ),
            [0.1, 0.08, 0.055, 0.035, 0.018, 0],
            5
          ),
          { c: VIF_D, c2: VIF }
        );
        [
          [-0.07, 0.5, 0.09],
          [-0.015, 0.1, 0.1],
          [0.05, -0.35, 0.085],
          [0.1, -0.7, 0.06]
        ].forEach(q =>
          b.add(K.cone(0.032, q[2], 4), {
            p: [q[0], HY + 0.12, -0.14],
            r: [PI - 0.55, 0, q[1]],
            s: [1, 1, 0.45],
            c: CHEV,
            c2: K.mix(CHEV, E.glow, 0.5)
          })
        );
      })
    );
    const bras = (a, sd) => {
      const S = [sd * 0.27, 1.42, -0.05],
        C = arme ? [sd * 0.29, 1.15, -0.03] : [sd * 0.31, 1.18, 0.04],
        W = arme ? [sd * 0.29, 0.97, -0.04] : [sd * 0.33, 1.03, -0.14],
        H = arme ? [sd * 0.29, 0.9, -0.04] : [sd * 0.335, 0.99, -0.2],
        dy = W[1] - C[1],
        dz = W[2] - C[2],
        th = Math.atan2(-dz, -dy);
      a.add(K.tube([S, [sd * 0.29, 1.3, -0.01], C], [0.058, 0.052, 0.046], 6), { c: TEN, c2: TEN_L });
      a.add(K.tube([C, W], [0.046, 0.052], 6), { c: TEN_D, c2: TEN });
      [0.3, 0.65].forEach(t =>
        a.add(K.cyl(0.055, 0.055, 0.02, 6), {
          p: [C[0] + (W[0] - C[0]) * t, C[1] + dy * t, C[2] + dz * t],
          r: [th, 0, 0],
          c: VIF_D
        })
      );
      a.add(K.ico(0.058, 1), {
        p: H,
        r: [th, 0, 0],
        s: arme ? [0.8, 1.05, 1] : [0.9, 1.05, 0.75],
        c: CUIR_D,
        c2: K.mix(CUIR_D, TEN, 0.4)
      });
      a.add(K.cone(0.02, 0.055, 4), {
        p: [H[0] - sd * 0.05, H[1] + 0.01, H[2] - 0.01],
        r: [th, 0, sd * 0.9],
        c: CUIR_D
      });
      a.group({ p: [W[0] + sd * 0.05, W[1], W[2]], r: [th, 0, 0] }, a => {
        plaque(a, LAME, 0.01, {
          p: [0, -0.02, 0.0],
          r: [0, (sd * PI) / 2, 0],
          c: ACIER,
          c2: 0xe8eef2,
          ch: 's',
          jit: 0
        });
        a.add(K.box(0.03, 0.1, 0.05), { p: [-sd * 0.01, 0.0, 0], c: CUIR_D });
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    const magie = (m, sd) => {
      const M = [sd * 0.335, 1.02, -0.21];
      SH.motif(m, ELK, { p: M, r: [0, sd * 0.7, sd * 0.25], s: 0.36 });
      [
        [0.05, 0.12, 0.02, 0.015],
        [-0.06, 0.2, -0.02, 0.012],
        [0.02, 0.27, 0.03, 0.01]
      ].forEach(q =>
        m.add(K.oct(q[3]), { p: [M[0] + sd * q[0], M[1] + q[1], M[2] + q[2]], c: E.glow, ch: 'g', jit: 0 })
      );
    };
    if (!arme) {
      magie(mL, -1);
      magie(mR, 1);
      parts.push(
        {
          name: 'motL',
          b: mL,
          parent: 'armL',
          pivot: [-0.335, 1.02, -0.21],
          anim: [{ k: 'scl', axis: 'y', amp: 0.4, sp: 17 }]
        },
        {
          name: 'motR',
          b: mR,
          parent: 'armR',
          pivot: [0.335, 1.02, -0.21],
          anim: [{ k: 'scl', axis: 'y', amp: 0.4, sp: 19, ph: 2 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 1,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    OR_D = PAL.goldD,
    PEAU = PAL.skin,
    HY = 1.67;
  let ELK, E, ROBE, ROBE_D, ROBE_L, CREME, CREME_D, JUPON, CHALE, CHEV, CHEV_L, LUEUR;
  const plafond = (c, L) => {
    const q = K.mix(c, c, 0),
      l = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
    return l > L ? K.shade(q, L / l) : q;
  };
  const palOndine = el => {
    ELK = K.EL[el] ? el : 'eau';
    E = K.EL[ELK];
    ROBE = plafond(E.main, 0.66);
    ROBE_D = K.mix(ROBE, E.dark, 0.6);
    ROBE_L = plafond(K.mix(E.main, E.light, 0.5), 0.74);
    CREME = plafond(K.mix(0xeee2cc, E.light, 0.3), 0.8);
    CREME_D = plafond(K.mix(0xcfbea2, E.main, 0.3), 0.68);
    JUPON = plafond(K.mix(CREME, E.light, 0.45), 0.8);
    CHALE = plafond(K.mix(E.light, 0xf4ecdc, 0.3), 0.8);
    CHEV = K.mix(E.dark, E.deep, 0.25);
    CHEV_L = K.mix(E.dark, E.main, 0.55);
    LUEUR = plafond(E.glow, 0.9);
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const vise = (A, B) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      l = Math.hypot(d[0], d[1], d[2]) || 1;
    return [Math.atan2(d[2] / l, d[1] / l), 0, -Math.asin(d[0] / l)];
  };
  MODELS['hero.ondine'] = ctx => {
    palOndine(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2611),
      aL = K.make(2612),
      aR = K.make(2613),
      mL = K.make(2614),
      mR = K.make(2615);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.11, 0.08, 0.23, 0.8, 0.6), { p: [x, 0.04, -0.05], c: CREME_D, c2: CREME });
      b.add(K.cyl(0.065, 0.06, 0.6, 6), { p: [x, 0.38, 0], c: CREME_D });
    });
    const jambes = b.items.length;
    b.add(
      K.lathe(
        [
          [0.4, 0.1],
          [0.37, 0.36],
          [0.28, 0.74],
          [0.205, 1.05]
        ],
        10
      ),
      {
        s: [1, 1, 0.82],
        c: K.shade(JUPON, 0.85),
        c2: JUPON
      }
    );
    b.add(K.cyl(0.405, 0.41, 0.04, 10, { open: true }), { p: [0, 0.11, 0], s: [1, 1, 0.82], c: ROBE_L });
    const A0 = 2.9;
    const robeF = (u, v) => {
      const A = A0 - 0.38 * v,
        a = (u - 0.5) * 2 * A,
        dos = Math.max(0, Math.cos(a)),
        r = 0.218 + 0.205 * Math.pow(v, 1.3) + 0.03 * Math.sin(v * PI),
        y = 1.05 - v * (0.86 + 0.06 * dos) + 0.03 * Math.sin(u * PI * 8) * Math.pow(v, 6);
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.82 + 0.07 * v * v * dos];
    };
    b.add(nappe(robeF, 16, 5, false), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(nappe(robeF, 16, 5, true), { c: ROBE_L, c2: CREME, jit: 0.04 });
    const ourlet = [];
    for (let k = 0; k <= 16; k++) {
      const p = robeF(k / 16, 1);
      ourlet.push([p[0] * 1.01, p[1] + 0.008, p[2] * 1.01]);
    }
    b.add(K.tube(ourlet, 0.014, 3), { c: OR, ch: 's', jit: 0 });
    const basqueF = (u, v) => {
      const a = (u - 0.5) * 2 * PI,
        devant = Math.pow(Math.max(0, -Math.cos(a)), 3),
        r = 0.222 + 0.1 * v,
        y = 1.07 - v * (0.17 + 0.1 * devant) + 0.02 * Math.sin(u * PI * 10) * v;
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.84];
    };
    b.add(nappe(basqueF, 16, 2, false), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(K.cyl(0.208, 0.21, 0.07, 8, { open: true }), { p: [0, 1.07, 0], s: [1, 1, 0.82], c: CREME });
    b.add(K.cyl(0.05, 0.05, 0.022, 7), { p: [0, 1.07, -0.18], r: [PI / 2, 0, 0], c: OR, ch: 's' });
    b.add(K.oct(0.028), { p: [0, 1.07, -0.195], s: [0.9, 1.25, 0.6], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
    b.group({ p: [-0.27, 0.86, -0.12], r: [0, 0.5, 0] }, b => {
      b.add(K.box(0.012, 0.06, 0.012), { p: [0, 0.15, 0], c: OR_D, ch: 's' });
      b.add(K.cone(0.055, 0.05, 6), { p: [0, 0.1, 0], c: OR, ch: 's' });
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * PI * 2 + PI / 3;
        b.add(K.box(0.01, 0.12, 0.01), { p: [Math.sin(a) * 0.04, 0.02, Math.cos(a) * 0.04], c: OR_D, ch: 's' });
      }
      b.add(K.oct(0.036), { p: [0, 0.02, 0], s: [1, 1.35, 1], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
      b.add(K.cyl(0.05, 0.04, 0.025, 6, { open: true }), { p: [0, -0.045, 0], c: OR, ch: 's' });
      b.add(K.cone(0.018, 0.04, 4), { p: [0, -0.075, 0], r: [PI, 0, 0], c: OR, ch: 's' });
    });
    b.group({ p: [0, 1.07, 0.18] }, b => {
      b.sym(sd => {
        b.add(K.cone(0.055, 0.13, 4), {
          p: [sd * 0.065, 0.015, 0.01],
          r: [0, 0, sd * 1.75],
          s: [1, 1, 0.45],
          c: CHALE,
          c2: CREME_D
        });
        b.add(K.cone(0.04, 0.34, 4), {
          p: [sd * 0.035, -0.18, 0.045],
          r: [PI - 0.22, 0, -sd * 0.1],
          s: [1, 1, 0.35],
          c: CHALE,
          c2: CREME_D
        });
      });
      b.add(K.oct(0.032), { s: [1, 1, 0.6], c: OR, ch: 's' });
    });
    b.add(K.cyl(0.235, 0.19, 0.42, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: ROBE, c2: ROBE_L });
    plaque(
      b,
      [
        [-0.13, 0],
        [-0.05, 0.02],
        [0, -0.02],
        [0.05, 0.02],
        [0.13, 0],
        [0.07, -0.2],
        [0, -0.3],
        [-0.07, -0.2]
      ],
      0.02,
      { p: [0, 1.42, -0.16], r: [-0.1, 0, 0], c: OR, ch: 's' }
    );
    plaque(
      b,
      [
        [-0.11, -0.01],
        [-0.045, 0.008],
        [0, -0.03],
        [0.045, 0.008],
        [0.11, -0.01],
        [0.058, -0.19],
        [0, -0.275],
        [-0.058, -0.19]
      ],
      0.02,
      { p: [0, 1.42, -0.17], r: [-0.1, 0, 0], c: CREME }
    );
    const A1 = 2.78;
    const chaleF = (u, v) => {
      const a = (u - 0.5) * 2 * A1,
        devant = Math.pow(Math.abs(a) / A1, 5),
        r = 0.13 + 0.245 * (1 - Math.pow(1 - v, 2)),
        y = 1.565 - 0.27 * Math.pow(v, 1.2) - 0.22 * devant * v + 0.02 * Math.cos(u * PI * 12) * v * v;
      return [Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.8 + 0.01];
    };
    b.add(nappe(chaleF, 14, 3, false), { c: K.shade(CHALE, 0.82), c2: CHALE, jit: 0.04 });
    b.add(nappe(chaleF, 14, 3, true), { c: ROBE_D, c2: ROBE, jit: 0.04 });
    b.add(K.oct(0.03), { p: [0, 1.5, -0.13], s: [1, 1.2, 0.6], c: OR, ch: 's' });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.54, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, {
        p: [sd * 0.057, HY + 0.012, -0.163],
        r: 0.042,
        rot: [0, PI - sd * 0.22, 0],
        iris: K.mix(E.deep, 0x101820, 0.3)
      });
      b.add(K.box(0.05, 0.01, 0.014), {
        p: [sd * 0.062, HY + 0.075, -0.158],
        r: [0, -sd * 0.2, sd * 0.16],
        c: K.shade(CHEV, 0.8),
        jit: 0
      });
      b.add(K.cone(0.012, 0.04, 3), {
        p: [sd * 0.098, HY + 0.04, -0.15],
        r: [0, 0, -sd * 1.0],
        c: 0x241812,
        jit: 0
      });
      b.add(K.sph(0.026, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xf3a08e,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.016, 0.036, 4), { p: [0, HY - 0.022, -0.194], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.9) });
    b.add(K.torus(0.03, 0.008, 3, 6, PI), { p: [0, HY - 0.058, -0.165], r: [-0.25, 0, PI], c: 0xa0383a, jit: 0 });
    b.add(K.ico(0.178, 1), { p: [0, HY + 0.03, 0.035], s: [1.05, 1.03, 1.08], c: CHEV, c2: CHEV_L });
    b.sym(sd => {
      b.add(
        K.tube(
          K.curve(
            [
              [sd * 0.01, HY + 0.165, -0.1],
              [sd * 0.08, HY + 0.13, -0.158],
              [sd * 0.135, HY + 0.06, -0.16],
              [sd * 0.16, HY - 0.03, -0.13]
            ],
            5
          ),
          [0.04, 0.045, 0.042, 0.035, 0.026, 0.014],
          5
        ),
        { c: CHEV, c2: CHEV_L }
      );
      const L = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6;
        L.push([sd * (0.16 + 0.03 * t + 0.025 * Math.sin(t * PI * 2.5)), HY - 0.02 - 0.42 * t, -0.07 - 0.07 * t]);
      }
      b.add(K.tube(L, [0.045, 0.05, 0.048, 0.045, 0.04, 0.03, 0], 5), { c: CHEV, c2: CHEV_L });
    });
    for (let i = 0; i < 4; i++) {
      const x0 = (i - 1.5) * 0.07,
        L = [];
      for (let k = 0; k <= 5; k++) {
        const t = k / 5;
        L.push([
          x0 * (1 + 0.8 * t) + 0.035 * Math.sin(t * PI * 2.6 + i * 1.3),
          HY + 0.06 - (0.6 + 0.05 * (i % 2)) * t,
          0.1 + 0.19 * Math.sin(t * PI * 0.75) - 0.03 * t
        ]);
      }
      b.add(K.tube(L, [0.085, 0.1, 0.092, 0.078, 0.05, 0], 5), { c: CHEV, c2: CHEV_L });
    }
    b.group({ p: [0, HY + 0.1, 0.0], r: [-0.12, 0, 0] }, b =>
      b.group({ r: [0, PI * 0.1, 0] }, b =>
        b.add(K.torus(0.17, 0.011, 3, 8, PI * 0.8), { r: [-PI / 2, 0, 0], s: [1.04, 1, 1], c: OR, ch: 's' })
      )
    );
    b.add(K.oct(0.028), { p: [0, HY + 0.125, -0.182], s: [0.85, 1.35, 0.6], c: E.light, c2: LUEUR, ch: 'g', jit: 0 });
    b.sym(sd =>
      b.add(K.cone(0.016, 0.05, 4), { p: [sd * 0.05, HY + 0.13, -0.17], r: [-0.3, 0, -sd * 0.35], c: OR, ch: 's' })
    );
    const bras = (a, sd) => {
      const S = [sd * 0.26, 1.46, 0],
        C = arme ? [sd * 0.315, 1.15, 0] : [sd * 0.36, 1.17, 0.0],
        W = arme ? [sd * 0.31, 0.98, -0.01] : [sd * 0.42, 1.04, -0.16],
        H = arme ? [sd * 0.3, 0.9, -0.01] : [sd * 0.44, 1.01, -0.225],
        rw = vise(W, C),
        L = Math.hypot(C[0] - W[0], C[1] - W[1], C[2] - W[2]);
      a.add(K.tube([S, [sd * 0.33, 1.32, 0.005], C], [0.06, 0.07, 0.06], 6), { c: ROBE, c2: ROBE_L });
      const M = [(W[0] + C[0]) / 2, (W[1] + C[1]) / 2, (W[2] + C[2]) / 2];
      a.add(K.cyl(0.062, 0.125, L * 1.05, 7, { open: true }), { p: M, r: rw, c: ROBE_D, c2: ROBE });
      a.add(
        K.lathe(
          [
            [0.058, L * 0.52],
            [0.118, -L * 0.52]
          ],
          7
        ),
        { p: M, r: rw, c: CREME, c2: CREME_D }
      );
      a.group(
        { p: [M[0] + (W[0] - C[0]) * 0.52, M[1] + (W[1] - C[1]) * 0.52, M[2] + (W[2] - C[2]) * 0.52], r: rw },
        a => a.add(K.cyl(0.128, 0.128, 0.022, 7, { open: true }), { c: OR, ch: 's' })
      );
      a.add(K.tube([C, W], [0.045, 0.04], 5), { c: K.shade(PEAU, 0.92) });
      a.add(K.cyl(0.046, 0.046, 0.022, 6, { open: true }), { p: W, r: rw, c: OR, ch: 's' });
      a.add(K.ico(0.066, 1), { p: H, r: rw, s: arme ? [0.85, 1, 1] : [0.95, 0.85, 0.75], c: PEAU });
      a.add(K.cone(0.022, 0.06, 4), {
        p: [H[0] - sd * 0.055, H[1] + 0.01, H[2] - 0.01],
        r: [rw[0], 0, sd * 0.9],
        c: PEAU
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    const magie = (f, sd) => {
      const x = sd * 0.445;
      SH.motif(f, ELK, { p: [x, 1.07, -0.235], r: [0, sd * 0.5, 0], s: 0.36 });
      [
        [0.06, 0.25, 0.02, 0.016],
        [-0.05, 0.31, -0.02, 0.012],
        [0.02, 0.37, 0.03, 0.01]
      ].forEach(q => f.add(K.oct(q[3]), { p: [x + sd * q[0], 1.07 + q[1], -0.235 + q[2]], c: LUEUR, ch: 'g', jit: 0 }));
    };
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      magie(mL, -1);
      magie(mR, 1);
      parts.push(
        {
          name: 'magL',
          b: mL,
          parent: 'armL',
          pivot: [-0.445, 1.07, -0.235],
          anim: [{ k: 'pos', axis: 'y', amp: 0.025, sp: 3 }]
        },
        {
          name: 'magR',
          b: mR,
          parent: 'armR',
          pivot: [0.445, 1.07, -0.235],
          anim: [{ k: 'pos', axis: 'y', amp: 0.025, sp: 3, ph: 1.5 }]
        }
      );
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.15,
      jambes,
      pas: 0.4,
      mainD
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    OR = PAL.gold,
    BRONZE = PAL.bronze,
    BRONZE_L = PAL.bronzeL,
    CUIR_REF = 0x8a5a3c,
    PEAU = PAL.skin,
    HY = 1.67;
  let CUIR, CUIR_L, CUIR_D, ELK, E, MANT, MANT_D, MANT_L, DOUBL, CHEMISE, PANT, CHEV, FOUL, FOUL_D;
  const plafond = (c, L) => {
    const q = K.mix(c, c, 0),
      l = 0.3 * q[0] + 0.59 * q[1] + 0.11 * q[2];
    return l > L ? K.shade(q, L / l) : q;
  };
  const palZephyr = el => {
    ELK = K.EL[el] ? el : 'vent';
    E = K.EL[ELK];
    MANT = K.mix(E.main, E.dark, 0.45);
    MANT_D = K.mix(E.dark, E.deep, 0.3);
    MANT_L = E.main;
    DOUBL = plafond(K.mix(0xe8dcc4, E.light, 0.3), 0.8);
    CHEMISE = plafond(K.mix(0xf0e6d0, E.light, 0.15), 0.82);
    PANT = K.mix(0x5a4a3c, E.deep, 0.35);
    CHEV = K.mix(E.main, E.light, 0.35);
    FOUL = plafond(E.light, 0.84);
    FOUL_D = K.mix(E.main, E.light, 0.4);
    const q = K.rgb(CUIR_REF);
    const proche = Math.hypot(MANT[0] - q[0], MANT[1] - q[1], MANT[2] - q[2]) < 0.3;
    CUIR = proche ? 0x33241c : 0x6b4030;
    CUIR_L = proche ? 0x4e382c : 0x93603e;
    CUIR_D = proche ? 0x1f140e : 0x46291e;
  };
  const plaque = (b, pts, ep, o) =>
    b.group({ p: o.p, r: o.r || [0, 0, 0] }, b =>
      b.add(K.prism(pts, ep), { r: [-PI / 2, 0, 0], c: o.c, ch: o.ch, jit: o.jit === undefined ? 0.04 : o.jit })
    );
  const nappe = (f, nu, nv, dedans) => {
    const v = [],
      P = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv));
      P.push(row);
    }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = P[j][i],
          c = P[j][i + 1],
          d = P[j + 1][i + 1],
          e = P[j + 1][i];
        if (dedans) v.push(...a, ...c, ...d, ...a, ...d, ...e);
        else v.push(...a, ...d, ...c, ...a, ...e, ...d);
      }
    return { v, n: null };
  };
  const nappe2 = (b, f, nu, nv, o1, o2) => {
    b.add(nappe(f, nu, nv, false), o1);
    b.add(nappe(f, nu, nv, true), o2);
  };
  const vise = (A, B) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      l = Math.hypot(d[0], d[1], d[2]) || 1;
    return [Math.atan2(d[2] / l, d[1] / l), 0, -Math.asin(d[0] / l)];
  };
  MODELS['hero.zephyr'] = ctx => {
    palZephyr(ctx && ctx.el);
    const arme = !!(ctx && ctx.arme),
      b = K.make(2621),
      aL = K.make(2622),
      aR = K.make(2623),
      mR = K.make(2624);
    b.sym(sd => {
      const x = sd * 0.1;
      b.add(K.box(0.12, 0.09, 0.27, 0.85, 0.7), { p: [x, 0.045, -0.04], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.066, 0.074, 0.42, 6), { p: [x, 0.29, 0], c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.088, 0.076, 0.08, 6), { p: [x, 0.52, 0], c: CUIR_L });
      b.add(K.cyl(0.076, 0.068, 0.3, 6), { p: [x, 0.69, 0], c: PANT });
    });
    const jambes = b.items.length;
    b.add(K.cyl(0.19, 0.17, 0.2, 8), { p: [0, 0.9, 0], s: [1, 1, 0.8], c: PANT });
    b.add(K.cyl(0.198, 0.2, 0.06, 8, { open: true }), { p: [0, 1.03, 0], s: [1, 1, 0.8], c: CUIR_D });
    b.add(K.box(0.06, 0.05, 0.02), { p: [0, 1.03, -0.163], c: OR, ch: 's' });
    b.group({ p: [0.215, 0.92, -0.06], r: [0.15, 0, 0.45] }, b => {
      b.add(K.cyl(0.032, 0.032, 0.13, 6), { p: [0, 0.06, 0], c: BRONZE, c2: BRONZE_L, ch: 's' });
      b.add(K.cyl(0.027, 0.027, 0.1, 6), { p: [0, -0.05, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.023, 0.023, 0.07, 6), { p: [0, -0.13, 0], c: BRONZE, ch: 's' });
      b.add(K.cyl(0.036, 0.034, 0.02, 6), { p: [0, 0.13, 0], c: CUIR_D });
    });
    const panF = sd => (u, v) => {
      const a = sd * (0.05 + 2.3 * u),
        dos = Math.max(0, Math.cos(a)),
        r = 0.21 + 0.13 * v,
        y = 1.04 - v * (0.66 + 0.1 * Math.pow(dos, 3)) + 0.04 * v * v * dos;
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.82 + 0.24 * Math.pow(v, 1.6) * dos];
    };
    b.add(nappe(panF(1), 8, 4, false), { c: MANT_D, c2: MANT, jit: 0.04 });
    b.add(nappe(panF(1), 8, 4, true), { c: K.shade(DOUBL, 0.8), c2: DOUBL, jit: 0.04 });
    b.add(nappe(panF(-1), 8, 4, true), { c: MANT_D, c2: MANT, jit: 0.04 });
    b.add(nappe(panF(-1), 8, 4, false), { c: K.shade(DOUBL, 0.8), c2: DOUBL, jit: 0.04 });
    b.sym(sd => {
      const L = [];
      for (let k = 0; k <= 4; k++) L.push(panF(sd)(1, k / 4));
      for (let k = 7; k >= 0; k--) L.push(panF(sd)(k / 8, 1));
      b.add(K.tube(L, 0.012, 3), { c: OR, ch: 's', jit: 0 });
    });
    b.add(K.cyl(0.232, 0.19, 0.44, 8), { p: [0, 1.25, 0], s: [1, 1, 0.74], c: MANT, c2: K.mix(MANT, MANT_L, 0.3) });
    plaque(
      b,
      [
        [-0.1, 0],
        [0.1, 0],
        [0.06, -0.2],
        [0.035, -0.4],
        [-0.035, -0.4],
        [-0.06, -0.2]
      ],
      0.02,
      { p: [0, 1.45, -0.16], r: [-0.12, 0, 0], c: CHEMISE }
    );
    b.sym(sd => {
      plaque(
        b,
        [
          [sd * 0.1, 0],
          [sd * 0.16, -0.02],
          [sd * 0.07, -0.2],
          [sd * 0.04, -0.4],
          [sd * 0.025, -0.4],
          [sd * 0.05, -0.2]
        ],
        0.02,
        { p: [0, 1.45, -0.168], r: [-0.12, 0, 0], c: MANT_D }
      );
      [1.32, 1.2].forEach(y =>
        b.add(K.oct(0.014), { p: [sd * 0.075, y, -0.192 + (1.45 - y) * 0.11], c: OR, ch: 's', jit: 0 })
      );
    });
    b.add(K.box(0.05, 0.62, 0.02), { p: [-0.02, 1.25, -0.178], r: [-0.08, 0, -0.62], c: CUIR, c2: CUIR_L });
    b.add(K.box(0.05, 0.03, 0.026), { p: [0.07, 1.37, -0.19], r: [-0.08, 0, -0.62], c: OR, ch: 's' });
    b.group({ p: [-0.27, 1.47, 0], r: [0, 0, 0.35] }, b => {
      b.add(K.dome(0.115, 7, 2), { s: [1, 0.6, 1.05], c: CUIR, c2: CUIR_L });
      b.add(K.cyl(0.117, 0.12, 0.022, 7, { open: true }), { s: [1, 1, 1.05], c: OR, ch: 's' });
      b.add(K.box(0.02, 0.03, 0.2), { p: [0.02, 0.045, 0], c: CUIR_D });
    });
    b.group({ p: [0.06, 1.24, 0.215], r: [0.18, 0, -0.42] }, b => {
      b.add(K.cyl(0.075, 0.06, 0.56, 6), { c: CUIR_D, c2: CUIR });
      b.add(K.cyl(0.08, 0.08, 0.035, 6, { open: true }), { p: [0, 0.26, 0], c: OR, ch: 's' });
      b.add(K.cyl(0.066, 0.066, 0.03, 6, { open: true }), { p: [0, -0.2, 0], c: OR, ch: 's' });
      [
        [-0.03, 0.02, 0.36],
        [0.025, -0.025, 0.4],
        [0.03, 0.03, 0.33],
        [-0.02, -0.03, 0.43]
      ].forEach((q, i) => {
        b.add(K.cyl(0.007, 0.007, 0.16, 3), { p: [q[0], q[2] - 0.06, q[1]], c: PAL.woodL });
        b.add(K.cone(0.03, 0.1, 3), {
          p: [q[0], q[2] + 0.06, q[1]],
          s: [1, 1, 0.3],
          r: [0, i * 0.8, 0],
          c: i % 2 ? FOUL_D : MANT_L,
          c2: FOUL,
          jit: 0
        });
      });
    });
    nappe2(
      b,
      (u, v) => {
        const a = (u - 0.5) * 4.2,
          r = 0.15 + 0.035 * v;
        return [Math.sin(a) * r, 1.46 + 0.14 * v, Math.cos(a) * r * 0.85 + 0.01];
      },
      10,
      1,
      { c: MANT_D, c2: MANT, jit: 0.04 },
      { c: K.shade(MANT_D, 0.9), jit: 0.04 }
    );
    b.add(K.torus(0.095, 0.038, 5, 8), {
      p: [0, 1.5, -0.005],
      r: [PI / 2, 0, 0],
      s: [1, 0.85, 1],
      c: FOUL_D,
      c2: FOUL
    });
    b.add(K.oct(0.04), { p: [-0.06, 1.46, -0.105], s: [1, 0.8, 0.7], c: FOUL });
    const panFoul = (x0, y0, z0, dx, dy, dz, w, ond) => (u, v) => {
      const l = w * (1 - 0.65 * v);
      return [
        x0 + dx * v + 0.03 * Math.sin(v * PI * 2 + ond),
        y0 + dy * v + (u - 0.5) * l + 0.03 * Math.sin(v * PI * 3 + ond),
        z0 + dz * v
      ];
    };
    nappe2(b, panFoul(-0.06, 1.47, 0.08, -0.12, -0.12, 0.5, 0.1, 0), 1, 6, { c: FOUL_D, c2: FOUL }, { c: FOUL_D });
    nappe2(b, panFoul(-0.07, 1.43, -0.11, -0.05, -0.22, -0.03, 0.07, 1), 1, 3, { c: FOUL_D, c2: FOUL }, { c: FOUL_D });
    b.add(K.cyl(0.055, 0.065, 0.1, 6), { p: [0, 1.54, 0], c: K.shade(PEAU, 0.85) });
    b.add(K.sph(0.158, 9, 7), { p: [0, HY, -0.035], s: [0.97, 1.02, 0.95], c: PEAU, flat: false, jit: 0 });
    b.sym(sd => {
      SH.eye(b, { p: [sd * 0.057, HY + 0.012, -0.163], r: 0.041, rot: [0, PI - sd * 0.22, 0], iris: 0x2a1c12 });
      b.add(K.box(0.056, 0.016, 0.016), {
        p: [sd * 0.06, HY + 0.07 + (sd > 0 ? 0.008 : 0), -0.16],
        r: [0, -sd * 0.2, sd * (sd > 0 ? 0.18 : -0.06)],
        c: K.shade(CUIR_D, 0.9),
        jit: 0
      });
      b.add(K.sph(0.024, 5, 3), {
        p: [sd * 0.098, HY - 0.035, -0.14],
        s: [1, 0.6, 0.4],
        c: 0xe8907a,
        flat: false,
        jit: 0
      });
    });
    b.add(K.cone(0.019, 0.042, 4), { p: [0, HY - 0.022, -0.196], r: [-PI / 2, 0, 0], c: K.shade(PEAU, 0.88) });
    b.add(K.torus(0.032, 0.008, 3, 6, PI), {
      p: [0.008, HY - 0.06, -0.165],
      r: [-0.25, 0, PI - 0.18],
      c: 0x7a2a1a,
      jit: 0
    });
    b.add(K.ico(0.168, 1), { p: [0, HY + 0.02, 0.04], s: [1.02, 0.95, 1.05], c: K.shade(CHEV, 0.8), c2: CHEV });
    [
      [-0.145, 0.0, -0.02, 2.0, -0.5, 0.13],
      [0.145, 0.0, -0.02, 2.0, 0.5, 0.13],
      [-0.1, 0.0, 0.11, 2.2, -0.35, 0.16],
      [0.1, 0.0, 0.11, 2.2, 0.35, 0.16],
      [0.0, 0.02, 0.15, 2.0, 0, 0.17],
      [-0.075, 0.115, -0.15, 0.55, 0.9, 0.08]
    ].forEach(q =>
      b.add(K.cone(0.05, q[5], 4), {
        p: [q[0], HY + q[1], q[2]],
        r: [q[3], 0, q[4]],
        s: [1, 1, 0.45],
        c: K.shade(CHEV, 0.85),
        c2: CHEV
      })
    );
    b.group({ p: [0, HY + 0.075, 0.0], r: [-0.08, 0, 0.06] }, b => {
      b.add(
        K.lathe(
          [
            [0.17, 0],
            [0.165, 0.06],
            [0.145, 0.12],
            [0.1, 0.158],
            [0, 0.168]
          ],
          8
        ),
        { c: MANT_D, c2: MANT }
      );
      b.add(K.cyl(0.172, 0.172, 0.04, 8, { open: true }), { p: [0, 0.03, 0], c: CUIR });
      const bordF = (u, v) => {
        const a = u * PI * 2,
          r = 0.155 + 0.15 * v,
          g = Math.max(0, -Math.sin(a));
        return [Math.sin(a) * r, 0.005 + 0.11 * g * g * v - 0.02 * v * v * (1 - g), Math.cos(a) * r];
      };
      nappe2(b, bordF, 14, 1, { c: MANT_D, c2: MANT }, { c: K.shade(MANT_D, 0.85) });
      const BORD = [];
      for (let k = 0; k <= 14; k++) BORD.push(bordF(k / 14, 1));
      b.add(K.tube(BORD, 0.011, 3, { open: true }), { c: OR, ch: 's', jit: 0 });
      b.sym(sd =>
        b.group({ p: [sd * 0.052, 0.045, -0.162], r: [-PI / 2 + 0.35, 0, 0] }, b => {
          b.add(K.cyl(0.04, 0.042, 0.035, 7), { c: BRONZE, c2: BRONZE_L, ch: 's' });
          b.add(K.dome(0.031, 7, 2), { p: [0, 0.017, 0], c: E.light, c2: E.glow, ch: 's', jit: 0 });
        })
      );
      b.add(K.box(0.03, 0.016, 0.014), { p: [0, 0.045, -0.17], c: BRONZE, ch: 's' });
      b.group({ p: [-0.16, 0.05, 0.03], r: [0, 0.25, 0], s: [0.32, 1, 1] }, b => {
        b.add(
          K.tube(
            K.curve(
              [
                [0, 0, 0],
                [-0.02, 0.15, 0.04],
                [0, 0.32, 0.12],
                [0.02, 0.44, 0.26],
                [0.03, 0.48, 0.4]
              ],
              7
            ),
            [0.015, 0.04, 0.05, 0.052, 0.048, 0.04, 0.026, 0.012, 0],
            5
          ),
          { c: MANT_L, c2: E.glow }
        );
        b.add(
          K.tube(
            K.curve(
              [
                [0.02, 0, 0.02],
                [0.0, 0.12, 0.1],
                [0.02, 0.22, 0.22]
              ],
              4
            ),
            [0.01, 0.03, 0.032, 0.02, 0],
            4
          ),
          { c: OR, ch: 's' }
        );
      });
    });
    const bras = (a, sd) => {
      const S = [sd * 0.27, 1.46, 0],
        C = arme ? [sd * 0.31, 1.15, 0] : [sd * 0.33, 1.17, 0.02],
        W = arme ? [sd * 0.31, 0.98, -0.01] : sd < 0 ? [sd * 0.35, 1.0, -0.07] : [sd * 0.37, 1.03, -0.15],
        H = arme ? [sd * 0.3, 0.9, -0.01] : sd < 0 ? [sd * 0.355, 0.935, -0.09] : [sd * 0.375, 1.0, -0.215],
        rw = vise(W, C),
        u = [(C[0] - W[0]) * 0.2, (C[1] - W[1]) * 0.2, (C[2] - W[2]) * 0.2];
      a.add(K.tube([S, [sd * 0.31, 1.32, 0.01], C], [0.07, 0.066, 0.06], 6), { c: MANT, c2: K.mix(MANT, MANT_L, 0.3) });
      a.add(K.tube([C, W], [0.06, 0.056], 6), { c: MANT });
      a.add(K.cyl(0.066, 0.078, 0.07, 6), { p: [W[0] + u[0], W[1] + u[1], W[2] + u[2]], r: rw, c: DOUBL });
      a.add(K.oct(0.013), {
        p: [W[0] + u[0] * 1.2 + sd * 0.075, W[1] + u[1] * 1.2, W[2] + u[2] * 1.2 - 0.01],
        c: OR,
        ch: 's',
        jit: 0
      });
      a.add(K.ico(0.07, 1), {
        p: H,
        r: rw,
        s: arme ? [0.85, 1, 1] : [0.9, 1.05, 0.8],
        c: CUIR_L,
        c2: K.mix(CUIR_L, PEAU, 0.2)
      });
      a.add(K.cone(0.023, 0.062, 4), {
        p: [H[0] - sd * 0.058, H[1] + 0.01, H[2] - 0.01],
        r: [rw[0], 0, sd * 0.9],
        c: CUIR_L
      });
    };
    bras(aL, -1);
    bras(aR, 1);
    if (!arme)
      aL.group({ p: [-0.36, 0.95, -0.1], r: [0, -0.9, 0.06] }, b => {
        const A = [
          [0, -0.68, 0.03],
          [0, -0.6, -0.03],
          [0, -0.42, -0.075],
          [0, -0.2, -0.065],
          [0, 0, -0.035],
          [0, 0.2, -0.065],
          [0, 0.42, -0.075],
          [0, 0.6, -0.03],
          [0, 0.68, 0.03]
        ];
        b.add(
          K.tube(
            K.curve(A, 12),
            [0.01, 0.016, 0.02, 0.024, 0.027, 0.03, 0.03, 0.03, 0.027, 0.024, 0.02, 0.016, 0.01],
            5
          ),
          {
            c: PAL.woodD,
            c2: PAL.wood
          }
        );
        b.add(K.cyl(0.034, 0.034, 0.12, 6), { p: [0, 0, -0.035], c: MANT_D, c2: MANT });
        [1, -1].forEach(s =>
          b.add(K.cone(0.018, 0.06, 4), { p: [0, s * 0.69, 0.035], r: [s > 0 ? 0.5 : PI - 0.5, 0, 0], c: OR, ch: 's' })
        );
        b.add(K.cyl(0.004, 0.004, 1.34, 3), { p: [0, 0, 0.03], c: DOUBL });
      });
    const parts = [
      { name: 'body', b },
      {
        name: 'armL',
        b: aL,
        parent: 'body',
        pivot: [-0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6 }]
      },
      {
        name: 'armR',
        b: aR,
        parent: 'body',
        pivot: [0.3, 1.42, 0],
        anim: [{ k: 'rot', axis: 'x', amp: 0.35, sp: 6, ph: PI }]
      }
    ];
    const mainD = aR.items.length;
    if (!arme) {
      SH.motif(mR, ELK, { p: [0.375, 1.05, -0.215], r: [0, 0.5, 0], s: 0.4 });
      [
        [0.05, 0.3, 0.02, 0.016],
        [-0.04, 0.37, -0.02, 0.012]
      ].forEach(q =>
        mR.add(K.oct(q[3]), { p: [0.375 + q[0], 1.05 + q[1], -0.215 + q[2]], c: E.glow, ch: 'g', jit: 0 })
      );
      parts.push({
        name: 'magR',
        b: mR,
        parent: 'armR',
        pivot: [0.375, 1.05, -0.215],
        anim: [{ k: 'rot', axis: 'y', sp: 2.5, spin: true }]
      });
    }
    return {
      parts,
      bake: { ground: 0.2, groundH: 0.6, map: { s: 'm' } },
      scale: 1,
      labelY: 2.4,
      jambes,
      pas: 0.75,
      mainD
    };
  };
}
{
const {PAL}=K,PI=Math.PI;
const GANT=K.mix(PAL.dirt,PAL.sand,.36),GANT_D=K.shade(PAL.dirt,.86),CUIR=K.mix(PAL.bark,PAL.wood,.5),CUIR_D=PAL.barkD;

MODELS['hero.avatar']=ctx=>{
  { const N = { feu: 'braise', terre: 'roc', bois: 'sylve', elec: 'volt', eau: 'ondine', vent: 'zephyr' }[ctx.hero || ctx.el], M = N && MODELS['hero.' + N]; if (M) return M(ctx); }
  const P=ctx.P||K.EL.feu,b=K.make(71),aL=K.make(72),aR=K.make(73),TUN=P.main;
  b.sym(sd=>{b.add(K.box(.13,.1,.27,.85,.75),{p:[sd*.11,.05,-.035],c:CUIR_D});
    b.add(K.cyl(.068,.075,.32,6),{p:[sd*.11,.24,0],c:CUIR_D,c2:CUIR});
    b.add(K.cyl(.084,.078,.05,6),{p:[sd*.11,.41,0],c:GANT_D});
    b.add(K.cyl(.078,.07,.34,6),{p:[sd*.11,.6,0],c:PAL.dirtD});});
  b.add(K.cyl(.2,.275,.36,8),{p:[0,.87,0],s:[1,1,.82],c:P.dark,c2:TUN});
  b.add(K.cyl(.28,.285,.035,8),{p:[0,.7,0],s:[1,1,.82],c:P.light});
  b.add(K.ico(.25,1),{p:[0,1.25,0],s:[1,1,.72],c:TUN,c2:K.mix(TUN,P.light,.4)});
  b.add(K.cyl(.208,.208,.065,8),{p:[0,1.04,0],s:[1,1,.8],c:PAL.woodD});
  b.add(K.box(.075,.075,.03),{p:[0,1.04,-.172],c:PAL.bronzeL,ch:'s'});
  b.add(K.box(.09,.11,.065,.9,.9),{p:[-.16,.97,-.1],c:CUIR});
  b.add(K.box(.055,.5,.02),{p:[0,1.27,-.176],r:[0,0,.6],c:CUIR_D});
  b.add(K.cyl(.15,.275,.14,8),{p:[0,1.47,0],s:[1,1,.8],c:P.dark,c2:TUN});
  b.add(K.dome(.118,6,3),{p:[-.3,1.44,0],s:[1,.8,1.1],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
  b.add(K.cyl(.122,.127,.025,6),{p:[-.3,1.44,0],s:[1,1,1.1],c:PAL.goldD,ch:'s'});
  b.add(K.cone(.03,.07,4),{p:[-.3,1.55,0],c:PAL.gold,ch:'s'});
  b.add(K.oct(.035),{p:[0,1.44,-.205],s:[1,1,.5],c:PAL.gold,ch:'s'});
  b.add(K.ico(.15,1),{p:[0,1.66,-.02],s:[.95,1.05,1],c:PAL.skin});
  b.sym(sd=>SH.eye(b,{p:[sd*.063,1.675,-.125],r:.055,rot:[0,PI-sd*.2,0]}));
  b.add(K.cone(.022,.05,4),{p:[0,1.62,-.178],r:[-PI/2,0,0],c:K.shade(PAL.skin,.86)});
  b.add(K.box(.06,.012,.02),{p:[0,1.575,-.147],c:K.shade(PAL.skin,.55),jit:0});
  b.add(K.ico(.19,1),{p:[0,1.69,.045],s:[1,1.02,1],c:P.dark,c2:TUN});
  b.add(K.cone(.1,.24,5),{p:[0,1.62,.2],r:[2.1,0,0],c:P.dark});
  b.group({p:[0,1.47,.15],r:[-.1,0,0]},b=>{
    b.add(K.prism([[-.21,0],[.21,0],[.3,.85],[-.3,.85]],.03),{r:[PI/2,0,0],c:TUN,jit:.06});
    b.add(K.prism([[-.3,.85],[.3,.85],[.31,.95],[.2,1.06],[.1,.96],[0,1.08],[-.1,.96],[-.2,1.06],[-.31,.95]],.03),{r:[PI/2,0,0],c:P.dark,jit:.06});});
  b.group({p:[0,1.12,.27],r:[0,0,.38]},b=>{b.add(K.cyl(.018,.022,1.5,5),{c:PAL.woodD,c2:PAL.wood});
    b.add(K.cyl(.032,.026,.05,6),{p:[0,.74,0],c:PAL.bronze,ch:'s'});
    SH.motif(b,ctx.el,{p:[0,.765,0],r:[0,0,-.38],s:.36});});
  const bras2=(a,sd)=>{a.add(K.cyl(.06,.072,.27,6),{p:[sd*.3,1.3,0],c:P.dark,c2:TUN});
    a.add(K.cyl(.05,.057,.25,6),{p:[sd*.3,1.06,0],c:CUIR});
    a.add(K.cyl(.059,.059,.045,6),{p:[sd*.3,.96,0],c:PAL.bronze,ch:'s'});
    a.add(K.ico(.062,0),{p:[sd*.3,.88,-.01],s:[.8,1,1],c:GANT});};
  bras2(aL,-1);bras2(aR,1);
  aR.group({p:[.3,.9,-.04],r:[-.3,0,0]},b=>{b.add(K.box(.03,.085,.036),{p:[0,-.03,.012],r:[-.35,0,0],c:PAL.woodD});
    b.add(K.box(.04,.046,.075),{p:[0,.025,-.03],c:PAL.ironL,ch:'s'});
    b.add(K.cyl(.016,.019,.2,6),{p:[0,.03,-.165],r:[-PI/2,0,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.cyl(.025,.022,.022,6),{p:[0,.03,-.262],r:[-PI/2,0,0],c:PAL.gold,ch:'s'});
    b.add(K.oct(.03),{p:[0,.052,-.04],s:[.8,.8,1.2],c:P.main,c2:P.glow,ch:'g',jit:.12});});
  return{parts:[{name:'body',b},{name:'armL',b:aL,parent:'body',pivot:[-.3,1.42,0],anim:[{k:'rot',axis:'x',amp:.35,sp:6}]},
      {name:'armR',b:aR,parent:'body',pivot:[.3,1.42,0],anim:[{k:'rot',axis:'x',amp:.35,sp:6,ph:PI}]}],
    bake:{ground:.2,groundH:.6,map:{s:'m'}},scale:1,labelY:2.15};};
MODELS['hero.avatar.arme']=ctx=>{const r=MODELS['hero.avatar'](Object.assign({},ctx,{arme:1}));r.parts[2].b.items.splice(r.mainD===undefined?4:r.mainD);return r;};
}
{
const {PAL,TAU}=K,PI=Math.PI;
const MARB=0xe9e4d8,MARBD=0xcfc8ba,NUIT=0x2c3a78,NUITD=0x1c2553,NUITL=0x4a5aa8,ORC=PAL.gold,ROSE=0xe7c7d8;
const ELK=['feu','eau','bois','terre','elec'];
const angOf=k=>k*TAU/5;

MODELS['lob.astre']=ctx=>{const b=K.make(321),st=K.make(322),r1=K.make(323),r2=K.make(324),r3=K.make(325),CY=4.3;
  b.add(K.cyl(3.3,3.5,.3,24),{p:[0,.15,0],c:NUITD,c2:NUIT});b.add(K.torus(3.32,.06,5,32),{p:[0,.3,0],r:[PI/2,0,0],c:ORC,ch:'s',jit:0});
  b.add(K.cyl(2.4,2.55,.3,24),{p:[0,.45,0],c:NUIT,c2:NUITL});b.add(K.torus(2.42,.05,5,28),{p:[0,.6,0],r:[PI/2,0,0],c:ORC,ch:'s',jit:0});
  b.add(K.cyl(.9,1.3,.5,10),{p:[0,.85,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
  for(let k=0;k<5;k++){const a=angOf(k)+TAU/10,s=Math.sin(a),c=Math.cos(a);
    b.add(K.tube(K.curve([[s*1.1,.9,c*1.1],[s*2.0,1.7,c*2.0],[s*2.25,2.9,c*2.25],[s*1.75,3.7,c*1.75]],8),[.16,.14,.12,.1,.09,.07,.05,.03,0],5),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.oct(.16),{p:[s*2.42,.72,c*2.42],s:[1,1.5,1],c:K.EL[ELK[k]].main,ch:'g',jit:0});}
  st.add(K.oct(.62),{p:[0,CY,0],s:[1,1.7,1],c:0xbfe9ff,c2:0xffffff,ch:'s',jit:.06});
  for(let i=0;i<4;i++){const a=i*TAU/4;st.add(K.cone(.2,.95,4),{p:[Math.sin(a)*.72,CY,Math.cos(a)*.72],r:[PI/2*Math.cos(a),0,-PI/2*Math.sin(a)],c:0xdaf3ff,c2:0xffffff,ch:'s',jit:0});
    const d=a+TAU/8;st.add(K.cone(.12,.55,4),{p:[Math.sin(d)*.5,CY,Math.cos(d)*.5],r:[PI/2*Math.cos(d),0,-PI/2*Math.sin(d)],c:0xfff2c4,ch:'g',jit:0});}
  st.add(K.ico(.3,1),{p:[0,CY,0],c:0xffffff,ch:'g',jit:0});
  r1.add(K.torus(2.05,.07,6,36),{p:[0,CY,0],c:ORC,ch:'s',jit:0});for(let i=0;i<8;i++){const a=i*TAU/8;r1.add(K.oct(.1),{p:[Math.cos(a)*2.05,CY+Math.sin(a)*2.05,0],c:0xfff2c4,ch:'g',jit:0});}
  r2.add(K.torus(1.7,.06,6,32),{p:[0,CY,0],r:[PI/2,0,0],c:PAL.bronzeL,ch:'s',jit:0});r2.add(K.ico(.14,1),{p:[1.7,CY,0],c:0x8fd6ff,ch:'g',jit:0});
  r3.add(K.torus(1.36,.05,6,28),{p:[0,CY,0],r:[0,PI/2,0],c:ORC,ch:'s',jit:0});r3.add(K.ico(.11,1),{p:[0,CY+1.36,0],c:ROSE,ch:'g',jit:0});
  return{parts:[{name:'base',b},
    {name:'star',b:st,parent:'base',pivot:[0,CY,0],anim:[{k:'rot',axis:'y',spin:true,sp:.7},{k:'pos',axis:'y',amp:.18,sp:1.3}]},
    {name:'r1',b:r1,parent:'base',pivot:[0,CY,0],anim:[{k:'rot',axis:'y',spin:true,sp:.45}]},
    {name:'r2',b:r2,parent:'base',pivot:[0,CY,0],anim:[{k:'rot',axis:'x',spin:true,sp:.6}]},
    {name:'r3',b:r3,parent:'base',pivot:[0,CY,0],anim:[{k:'rot',axis:'z',spin:true,sp:-.8}]}],bake:{ground:.15,groundH:.6},cy:CY};};

MODELS['lob.butin']=ctx=>{const k=String(ctx.kind||'feu'),b=K.make(341),E=K.EL[k]||K.EL.feu;
  if(k==='feu'){   // Corne de braise : corne noircie, veines de lave, flammèche
    b.add(K.cyl(.2,.24,.1,8),{p:[0,.05,0],c:PAL.iron});
    b.add(K.tube(K.curve([[0,.08,0],[.06,.32,.02],[.2,.54,.02],[.3,.74,-.04],[.22,.9,-.1]],10),[.17,.16,.145,.13,.115,.1,.08,.06,.045,.03,0],6),{c:E.deep,c2:0x40302c});
    for(let i=0;i<4;i++)b.add(K.torus(.15-i*.027,.018,4,10),{p:[.03+i*.07,.22+i*.15,.02],r:[PI/2,0,.35+i*.12],c:E.main,ch:'g',jit:0});
    SH.flame(b,{p:[-.2,.08,.12],s:.5});}
  else if(k==='eau'){   // Écaille des marées : grande écaille nacrée en éventail
    b.add(K.cyl(.2,.25,.1,8),{p:[0,.05,0],c:PAL.stone});
    b.add(K.prism([[0,0],[.3,.16],[.4,.46],[.3,.76],[0,.9],[-.3,.76],[-.4,.46],[-.3,.16]],.07),{p:[0,.1,.035],r:[-PI/2,0,0],c:E.dark,c2:E.glow,ch:'s',jit:.04});
    for(const q of[[0,.3,.2],[-.17,.5,.14],[.17,.5,.14],[0,.68,.12]])b.add(K.torus(q[2],.016,4,10,PI),{p:[q[0],q[1],.08],c:E.glow,ch:'g',jit:0});
    SH.drop(b,{p:[.24,.1,.14],s:.45});}
  else if(k==='bois'){   // Ramure ancienne : bois de cerf moussu, jeunes pousses
    b.add(K.cyl(.19,.24,.12,7),{p:[0,.06,0],c:PAL.barkD,c2:PAL.bark});
    b.sym(sd=>{b.add(K.tube(K.curve([[sd*.05,.1,0],[sd*.16,.34,.02],[sd*.33,.56,0],[sd*.38,.84,-.04]],8),[.075,.07,.06,.055,.05,.04,.03,.02,0],5),{c:PAL.boneD,c2:PAL.bone});
      b.add(K.tube([[sd*.2,.4,.01],[sd*.36,.42,.1],[sd*.46,.56,.14]],[.045,.035,0],5),{c:PAL.bone});b.add(K.tube([[sd*.34,.6,0],[sd*.2,.72,-.06],[sd*.16,.86,-.08]],[.04,.03,0],5),{c:PAL.bone});});
    b.add(K.ico(.1,0),{p:[.08,.14,.1],s:[1.3,.6,1.2],c:PAL.moss});SH.leaf(b,{p:[0,.1,-.02],s:.5});}
  else if(k==='terre'){   // Cœur de roche : géode fendue, ambre à l'intérieur
    b.add(K.rock(.36,77,1,.3),{p:[0,.3,0],s:[1.1,.85,1],c:PAL.stoneD,c2:PAL.dirt});
    b.add(K.oct(.2),{p:[.04,.44,.2],s:[1,1.4,.8],c:0xffb347,c2:0xffe2a0,ch:'s',jit:.05});b.add(K.oct(.11),{p:[-.14,.36,.24],s:[1,1.5,.8],c:0xffc56b,ch:'s',jit:.05});
    SH.crystal(b,{p:[-.08,.5,-.1],s:.7});}
  else if(k==='elec'){   // Bobine d'orage : spires de cuivre autour d'une tige de fer, éclair au sommet
    b.add(K.cyl(.24,.28,.08,8),{p:[0,.04,0],c:PAL.iron,c2:PAL.ironL,ch:'s'});b.add(K.cyl(.05,.06,.74,6),{p:[0,.45,0],c:PAL.iron,ch:'s'});
    for(let i=0;i<6;i++)b.add(K.torus(.17-i*.012,.035,5,12),{p:[0,.14+i*.085,0],r:[PI/2,0,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s',jit:.03});
    b.add(K.ico(.09,1),{p:[0,.86,0],c:E.glow,ch:'g',jit:0});SH.bolt(b,{p:[.2,.1,.14],s:.5});}
  else if(k==='couronne'){   // Couronne des trente-cinq vagues : cercle d'or, cinq fleurons aux couleurs des éléments
    b.add(K.box(.56,.1,.56),{p:[0,.05,0],c:PAL.purpleD,c2:PAL.purple});b.add(K.cyl(.26,.26,.22,10,{open:true}),{p:[0,.24,0],c:PAL.goldD,c2:ORC,ch:'s'});
    b.add(K.torus(.27,.03,5,14),{p:[0,.14,0],r:[PI/2,0,0],c:ORC,ch:'s',jit:0});b.add(K.torus(.27,.025,5,14),{p:[0,.35,0],r:[PI/2,0,0],c:ORC,ch:'s',jit:0});
    ELK.forEach((el,i)=>{const a=i*TAU/5,x=Math.sin(a)*.27,z=Math.cos(a)*.27;b.add(K.cone(.07,.26,4),{p:[x,.48,z],r:[0,a,0],c:ORC,ch:'s',jit:0});b.add(K.oct(.05),{p:[x*1.08,.25,z*1.08],c:K.EL[el].main,ch:'g',jit:0});});
    b.add(K.cyl(.24,.24,.04,10),{p:[0,.2,0],c:PAL.purple});}
  else if(k==='sceau'){   // Sceau de l'île : médaillon de pierre dressé, étoile à cinq branches gravée
    b.add(K.box(.5,.1,.3),{p:[0,.05,0],c:PAL.stoneD,c2:PAL.stone});
    b.add(K.cyl(.36,.36,.09,14),{p:[0,.48,0],r:[PI/2,0,0],c:PAL.stone,c2:PAL.stoneL});b.add(K.torus(.36,.035,5,16),{p:[0,.48,0],c:ORC,ch:'s',jit:0});
    const S=[];for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?.11:.27;S.push([Math.sin(a)*r,Math.cos(a)*r]);}
    b.add(K.prism(S,.04),{p:[0,.48,.03],r:[PI/2,0,0],c:0xff9d5c,c2:0xffe2a0,ch:'g',jit:0});}
  else if(k==='vent'){   // Plume des rafales : longue plume turquoise dressée, tourbillon de vent autour
    b.add(K.cyl(.2,.24,.1,8),{p:[0,.05,0],c:PAL.stone,c2:PAL.stoneL});b.add(K.cyl(.025,.03,.8,5),{p:[0,.48,0],r:[0,0,.12],c:PAL.white});
    b.add(K.prism([[0,0],[.1,.12],[.13,.36],[.1,.6],[.03,.78],[-.05,.66],[-.09,.4],[-.08,.16]],.03),{p:[-.02,.14,0],r:[-PI/2,0,.12],c:E.dark,c2:E.light,ch:'s',jit:.03});
    for(let i=0;i<3;i++)b.add(K.torus(.2+i*.04,.012,3,10,PI*1.3),{p:[0,.3+i*.2,0],r:[PI/2,0,i*2],c:E.glow,ch:'g',jit:0});}
  else{   // Relique oubliée : idole d'or sur son coussin
    b.add(K.box(.5,.12,.5),{p:[0,.06,0],c:PAL.clothD,c2:PAL.cloth});
    b.add(K.lathe([[.0,.12],[.17,.14],[.2,.26],[.1,.36],[.08,.46],[.16,.56],[.15,.66],[.06,.74],[0,.76]],8),{c:PAL.goldD,c2:ORC,ch:'s',jit:.03});
    b.sym(sd=>b.add(K.oct(.035),{p:[sd*.06,.62,.14],c:0x7ff3ff,ch:'g',jit:0}));b.add(K.oct(.06),{p:[0,.3,.2],c:PAL.rune,ch:'g',jit:0});}
  return{parts:[{name:'body',b}],bake:{}};};

MODELS['lob.banniere']=ctx=>{const P=ctx.P||K.EL.feu,b=K.make(361);
  b.add(K.cyl(.22,.28,.3,8),{p:[0,.15,0],c:PAL.stone,c2:MARBD});
  SH.banner(b,{p:[0,.25,0],h:4.6,w:1.05,l:2.3,c:P.main});
  SH.motif(b,ctx.el||'feu',{p:[.55,3.2,.06],s:.8});
  return{parts:[{name:'body',b}],bake:{}};};

MODELS['lob.ilot']=ctx=>{const v=+ctx.v||0,b=K.make(371+v),R=[5,3.4,6.5][v%3];
  b.add(K.cyl(R,R*.92,.5,14),{p:[0,-.25,0],c:0x7c8f6a,c2:0x9fb884,jit:.05});
  b.add(K.lathe([[0,-R*1.5],[R*.3,-R*.85],[R*.7,-R*.3],[R*.93,-.45]],12),{c:0x4a4763,c2:0x8f8aa3,jit:.06});
  for(let i=0;i<5;i++){const a=b.rnd()*TAU,r=R*(.35+b.rnd()*.5);b.add(K.rock(R*.2+b.rnd()*R*.14,500+i+v*9,1,.3),{p:[Math.sin(a)*r,-R*.45-b.rnd()*R*.4,Math.cos(a)*r],c:0x55516f,c2:0x9a94ad});}
  if(v%3===0){for(const q of[[-1.6,0,5.2],[1.5,.4,3.1],[.2,-1.9,1.6]])b.add(K.cyl(.42,.48,q[2],8),{p:[q[0],q[2]/2,q[1]],c:MARBD,c2:MARB});b.add(K.box(4.3,.5,1,1,1),{p:[-.05,4.4,.2],r:[0,.12,.37],c:MARB});}
  else if(v%3===1){for(let i=0;i<4;i++){const a=i*1.7,l=1.2+b.rnd()*1.8;b.add(K.oct(.4),{p:[Math.sin(a)*1.1,l*.6,Math.cos(a)*1.1],s:[.8,l*1.5,.8],r:[.2*Math.sin(a),0,.25*Math.cos(a)],c:0x8fd6ff,c2:0xf2fbff,ch:'g',jit:.05});}}
  else{b.add(K.cyl(1.5,1.7,.5,10),{p:[0,.25,0],c:MARBD,c2:MARB});for(let i=0;i<6;i++){const a=i*TAU/6,h=i%3===0?1.4:4.2;b.add(K.cyl(.28,.32,h,7),{p:[Math.sin(a)*3.8,h/2,Math.cos(a)*3.8],c:MARBD,c2:MARB});}
    b.add(K.oct(.5),{p:[0,2.2,0],s:[1,1.6,1],c:ROSE,c2:0xffffff,ch:'g',jit:.04});}
  return{parts:[{name:'body',b}],bake:{}};};

MODELS['lob.sceau']=ctx=>{const b=K.make(381);
  for(const sd of[1,-1])for(let i=0;i<13;i++){const t=i/12-.5,x=t*6.2,y=sd*t*4.6;b.add(K.torus(.2,.055,4,8),{p:[x,y,0],r:[i%2?PI/2:0,0,sd*.64],s:[1.25,1,1],c:PAL.iron,c2:PAL.ironL,ch:'s',jit:.04});}
  b.add(K.box(.95,.8,.3,1,1),{p:[0,-.12,.14],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});b.add(K.torus(.3,.07,5,10,PI),{p:[0,.28,.14],c:PAL.iron,ch:'s',jit:0});
  b.add(K.oct(.13),{p:[0,-.1,.32],s:[1,1.4,.5],c:0xb48cff,ch:'g',jit:0});
  return{parts:[{name:'body',b}],bake:{}};};

const TOIT=0x33457f,TOITL=0x4b61a6,CREPI=0xefe6d2,CREPID=0xd8ccb2;
MODELS['lob.mannequin']=ctx=>{const b=K.make(461),c=K.make(462),PIV=.55;
  b.add(K.cyl(.62,.7,.16,14),{p:[0,.08,0],c:PAL.stoneD,c2:PAL.stone,jit:.04});
  b.add(K.cyl(.1,.12,PIV-.12,8),{p:[0,.16+(PIV-.12)/2,0],c:PAL.woodD,c2:PAL.wood});
  c.add(K.cyl(.09,.1,1.0,8),{p:[0,PIV-.55+.5+.03,0],c:PAL.woodD,c2:PAL.wood});
  c.add(K.box(.66,.86,.36,1,1),{p:[0,1.0,0],c:0xd8bf78,c2:0xf0dc9c,jit:.03});
  c.add(K.cyl(.07,.07,1.25,8),{p:[0,1.3,0],r:[0,0,PI/2],c:PAL.woodD,c2:PAL.wood});
  c.add(K.box(.18,.4,.18,1,1),{p:[-.62,1.22,0],c:0xc9ae66,c2:0xe5cf8a});c.add(K.box(.18,.4,.18,1,1),{p:[.62,1.22,0],c:0xc9ae66,c2:0xe5cf8a});
  c.add(K.sph(.21,10,8),{p:[0,1.66,0],c:0xcdb77f,c2:0xe9d9a6,jit:.03});
  c.add(K.cyl(.3,.3,.04,12),{p:[0,1.86,0],c:0x8a3a2a,c2:0xb5523a});c.add(K.cyl(.17,.2,.2,10),{p:[0,1.96,0],c:0x8a3a2a,c2:0xb5523a});
  for(const [r,col] of [[.27,0xf4f1e8],[.19,0xd9503f],[.11,0xf4f1e8],[.05,0xd9503f]])c.add(K.cyl(r,r,.03,16),{p:[0,1.06,.185+(.27-r)*.1],r:[PI/2,0,0],c:col,jit:0});
  return{parts:[{name:'socle',b,pivot:[0,0,0]},{name:'corps',b:c,pivot:[0,PIV,0]}],bake:{}};};

MODELS['vil.dessous']=ctx=>{const b=K.make(401),R=38;
  b.add(K.cyl(R,R-.6,1.6,56,{open:true}),{p:[0,-.8,0],c:0x6d6a86,c2:0x9c97b0,jit:.05});
  b.add(K.lathe([[0,-34],[5,-24],[13,-14.5],[24,-7],[34,-2.6],[R-.6,-1.5]],32),{c:0x45425f,c2:0x8f8aa3,jit:.06});
  for(let i=0;i<22;i++){const a=b.rnd()*TAU,t=b.rnd(),r=8+t*27,y=-17+t*14;b.add(K.rock(2+b.rnd()*3,600+i,1,.3),{p:[Math.sin(a)*r,y,Math.cos(a)*r],s:[1,1.3,1],c:0x55516f,c2:0x9a94ad});}
  for(let i=0;i<16;i++){const a=i*TAU/16+.3,r=12+b.rnd()*20,l=1.8+b.rnd()*3.4;b.add(K.oct(.6),{p:[Math.sin(a)*r,-8-b.rnd()*7-l,Math.cos(a)*r],s:[.7,l*1.6,.7],c:0x8fd6ff,c2:0xe6f6ff,ch:'g',jit:.05});}
  return{parts:[{name:'body',b}],bake:{jit:.02}};};


MODELS['vil.fontaine']=ctx=>{const b=K.make(451),st=K.make(452);
  SH.bricks(b,{r:2.1,h:.6,rows:1,n:14,y:0,d:.45,c:MARBD});b.add(K.cyl(2.2,2.2,.1,18),{p:[0,.63,0],c:MARB,c2:0xffffff});b.add(K.cyl(1.72,1.72,.06,18),{p:[0,.67,0],c:NUITD,jit:0});
  b.add(K.cyl(1.7,1.7,.04,18),{p:[0,.5,0],c:0x5fc4ff,c2:0xbfe9ff,ch:'s',jit:0});
  b.add(K.lathe([[.0,.4],[.45,.42],[.3,.9],[.22,1.5],[.3,1.62],[.95,1.9],[1,2],[.2,2.0]],12),{c:MARBD,c2:MARB});b.add(K.cyl(.86,.86,.03,12),{p:[0,1.97,0],c:0x8fd6ff,ch:'s',jit:0});
  for(let i=0;i<5;i++){const a=i*TAU/5;b.add(K.tube([[Math.sin(a)*.9,1.95,Math.cos(a)*.9],[Math.sin(a)*1.25,1.5,Math.cos(a)*1.25],[Math.sin(a)*1.4,.6,Math.cos(a)*1.4]],[.05,.045,.03],4),{c:0xbfe9ff,ch:'g',jit:0});}
  st.add(K.oct(.26),{p:[0,2.75,0],s:[1,1.7,1],c:0xfff2c4,c2:0xffffff,ch:'g',jit:0});for(let i=0;i<4;i++){const a=i*TAU/4;st.add(K.cone(.08,.36,4),{p:[Math.sin(a)*.3,2.75,Math.cos(a)*.3],r:[PI/2*Math.cos(a),0,-PI/2*Math.sin(a)],c:ORC,ch:'s',jit:0});}
  return{parts:[{name:'body',b},{name:'star',b:st,parent:'body',pivot:[0,2.75,0],anim:[{k:'rot',axis:'y',spin:true,sp:.9},{k:'pos',axis:'y',amp:.1,sp:1.6}]}],bake:{ground:.15,groundH:.5},rad:2.4};};






}
{
  const { PAL, TAU } = K,
    PI = Math.PI;
  const PIER = 0xf4ecdc,
    PIERD = 0xddd0b8,
    PIERDD = 0xbcae94,
    MARB = 0xe9e4d8,
    MARBB = 0xb9c0d6,
    ARD = 0x33457f,
    ARDL = 0x4b61a6,
    NUIT = 0x2c3a78,
    NUITD = 0x1c2553,
    NUITL = 0x4a5aa8,
    OR = PAL.gold,
    ORD = PAL.goldD,
    VEL = 0xb3243f,
    VELD = 0x7a1430,
    TAPIS = 0xa82a45,
    VERRE = 0xdff1ff;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const W = 4.5,
    T = 0.7,
    WC = W + T / 2,
    WO = W + T,
    ZF = 7.0,
    ZA = -3.8,
    Y0 = 0.12,
    HM = 8.0,
    HV = 7.0,
    HK = 10.2,
    HF = 13.4;
  const NZ = [4.2, 1.0, -2.2],
    PZ = [5.85, 2.6, -0.6, ZA],
    SX = 3.4,
    QUI = [
      ['feu', 1, 0],
      ['eau', -1, 0],
      ['bois', 1, 1],
      ['terre', -1, 1],
      ['elec', 1, 2],
      ['vent', -1, 2]
    ];
  const ogive = (w, h, n) => {
    const c = (h * h - w * w) / (2 * w),
      r = c + w,
      ta = Math.acos(-c / r),
      P = [];
    for (let i = 0; i <= n; i++) {
      const t = PI + ((ta - PI) * i) / n;
      P.push([c + r * Math.cos(t), r * Math.sin(t)]);
    }
    for (let i = n - 1; i >= 0; i--) P.push([-P[i][0], P[i][1]]);
    return P;
  };
  const lancette = (w, hs, ha, n) => [
    [-w / 2, 0],
    [w / 2, 0],
    ...ogive(w / 2, ha, n)
      .reverse()
      .map(q => [q[0], q[1] + hs])
  ];
  const nappe = (G, vers) => {
    const v = [],
      tri = (a, b, c) => {
        const ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2],
          wx = c[0] - a[0],
          wy = c[1] - a[1],
          wz = c[2] - a[2],
          nx = uy * wz - uz * wy,
          ny = uz * wx - ux * wz,
          nz = ux * wy - uy * wx,
          q = vers([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3]),
          s = nx * (q[0] - a[0]) + ny * (q[1] - a[1]) + nz * (q[2] - a[2]);
        if (s >= 0) v.push(...a, ...b, ...c);
        else v.push(...a, ...c, ...b);
      };
    for (let i = 0; i < G.length - 1; i++)
      for (let j = 0; j < G[i].length - 1; j++) {
        tri(G[i][j], G[i + 1][j], G[i + 1][j + 1]);
        tri(G[i][j], G[i + 1][j + 1], G[i][j + 1]);
      }
    return { v, n: null };
  };
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), {
        p: [0, 0, -th / 2],
        r: [PI / 2, 0, 0],
        s: [1, 1, -1],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit
      })
    );
  const AT = [];
  for (let k = 0; k <= 5; k++) AT.push(PI / 2 + (k * PI) / 5);
  const absP = (r, t) => [r * Math.sin(t), ZA + r * Math.cos(t)];

  const cathedrale = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(411),
      spots = [],
      col = [],
      dor = L >= 6,
      vit = L >= 2,
      TR = dor ? OR : PIERDD,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };
    const verre = (el, k) => (vit ? K.mix(K.EL[el].main, K.EL[el].light, k || 0) : K.mix(VERRE, K.EL[el].light, 0.18));

    b.add(K.box(2 * WO + 0.5, Y0, ZF + 0.35 - ZA), {
      p: [0, Y0 / 2, (ZF + 0.35 + ZA) / 2],
      c: PIERDD,
      c2: PIERD,
      jit: 0.02
    });
    b.add(K.cyl(WO + 0.3, WO + 0.3, Y0, 5, { a0: PI / 2, arc: PI }), {
      p: [0, Y0 / 2, ZA],
      c: PIERDD,
      c2: PIERD,
      jit: 0.02
    });
    b.add(K.box(5.6, Y0, 1.1), { p: [0, Y0 / 2, ZF + 0.9], c: PIERD, c2: PIER });
    b.add(K.box(6.4, Y0 / 2, 0.9), { p: [0, Y0 / 4, ZF + 1.9], c: PIERDD, c2: PIERD });
    {
      const nx = 6,
        nz = 7,
        dz = (ZF - T / 2 - ZA) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const x0 = -W + i * 1.5,
            z0 = ZA + j * dz,
            y = Y0 + 0.005;
          b.add(
            nappe(
              [
                [
                  [x0, y, z0],
                  [x0, y, z0 + dz]
                ],
                [
                  [x0 + 1.5, y, z0],
                  [x0 + 1.5, y, z0 + dz]
                ]
              ],
              q => [q[0], q[1] + 1, q[2]]
            ),
            { c: (i + j) % 2 ? MARB : MARBB, jit: 0.04 }
          );
        }
      const G = [AT.map(t => [0, Y0 + 0.005, ZA]), AT.map(t => [absP(W, t)[0], Y0 + 0.005, absP(W, t)[1]])];
      b.add(
        nappe(G, q => [q[0], q[1] + 1, q[2]]),
        { c: MARBB, jit: 0.04 }
      );
      const S = [];
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          r = i % 2 ? 0.45 : 1.1;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      b.add(K.prism(S, 0.02), { p: [0, Y0, ZA - 0.6], c: OR, ch: 's', jit: 0 });
    }
    b.add(K.box(1.9, 0.03, ZF + 1.4 - ZA + 0.3), {
      p: [0, Y0 + 0.015, (ZF + 1.4 + ZA - 0.3) / 2],
      c: VELD,
      c2: TAPIS,
      jit: 0
    });
    for (const sd of [1, -1])
      b.add(K.box(0.08, 0.035, ZF + 1.4 - ZA + 0.3), {
        p: [sd * 0.92, Y0 + 0.02, (ZF + 1.4 + ZA - 0.3) / 2],
        c: OR,
        ch: 's',
        jit: 0
      });

    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZF + T / 2 - ZA), {
        p: [sd * WC, HM / 2, (ZF + T / 2 + ZA) / 2],
        c: PIERD,
        c2: PIER,
        jit: 0.025
      });
      b.add(K.box(T + 0.24, 0.9, ZF + T / 2 - ZA + 0.24), {
        p: [sd * WC, 0.45, (ZF + T / 2 + ZA) / 2],
        c: PIERDD,
        c2: PIERD,
        jit: 0.03
      });
      b.add(K.box(T + 0.16, 0.18, ZF + T / 2 - ZA + 0.16), {
        p: [sd * WC, 4.4, (ZF + T / 2 + ZA) / 2],
        c: PIERD,
        jit: 0
      });
      b.add(K.box(T + 0.5, 0.3, ZF + T / 2 - ZA + 0.5), {
        p: [sd * WC, HM - 0.1, (ZF + T / 2 + ZA) / 2],
        c: PIERD,
        c2: PIER,
        jit: 0
      });
      b.add(K.box(WO - 1.6, HM, T), { p: [sd * (1.6 + (WO - 1.6) / 2), HM / 2, ZF], c: PIERD, c2: PIER, jit: 0.025 });
      b.add(K.box(WO - 1.6 + 0.12, 0.9, T + 0.24), {
        p: [sd * (1.6 + (WO - 1.6) / 2 + 0.06), 0.45, ZF],
        c: PIERDD,
        c2: PIERD,
        jit: 0.03
      });
      for (let i = 0; i < 6; i++)
        b.add(K.box(i % 2 ? 0.5 : 0.8, 0.62, 0.12), {
          p: [sd * (WO - (i % 2 ? 0.25 : 0.4)), 1.3 + i * 0.85, ZF + T / 2 + 0.05],
          c: PIER,
          jit: 0.04
        });
      chaine(sd * WC, ZA, sd * WC, ZF + T / 2, 0.6);
      chaine(sd * 1.95, ZF, sd * WO, ZF, 0.6);
    }
    {
      const A = ogive(1.6, 1.8, 6).map(q => [q[0], q[1] + 3.8]);
      plaque(b, [...A, [1.6, HM], [-1.6, HM]], T, { p: [0, 0, ZF], c: PIERD, c2: PIER, jit: 0.02 });
      for (let k = 0; k < 3; k++) {
        const w = 1.7 + k * 0.28,
          P = ogive(w, 1.9 + k * 0.22, 5).map(q => [q[0], q[1] + 3.8, ZF + T / 2 + 0.06]);
        b.add(K.tube([[-w, Y0, ZF + T / 2 + 0.06], ...P, [w, Y0, ZF + T / 2 + 0.06]], 0.1, 4), {
          c: k === 1 ? (dor ? OR : PIERDD) : PIER,
          ch: k === 1 && dor ? 's' : 'm',
          jit: 0
        });
      }
      b.add(K.box(2 * WO + 0.3, 0.22, 0.26), { p: [0, 6.9, ZF + T / 2 + 0.08], c: PIERD, c2: PIER, jit: 0 });
    }
    for (let k = 0; k < 5; k++) {
      const a = absP(W, AT[k]),
        c = absP(W, AT[k + 1]),
        tm = (AT[k] + AT[k + 1]) / 2,
        len = Math.hypot(c[0] - a[0], c[1] - a[1]),
        ox = Math.sin(tm) * (T / 2),
        oz = Math.cos(tm) * (T / 2),
        mx = (a[0] + c[0]) / 2 + ox,
        mz = (a[1] + c[1]) / 2 + oz;
      b.add(K.box(len + 0.36, HM, T), { p: [mx, HM / 2, mz], r: [0, tm, 0], c: PIERD, c2: PIER, jit: 0.025 });
      b.add(K.box(len + 0.6, 0.9, T + 0.24), { p: [mx, 0.45, mz], r: [0, tm, 0], c: PIERDD, c2: PIERD, jit: 0.03 });
      b.add(K.box(len + 0.8, 0.3, T + 0.5), { p: [mx, HM - 0.1, mz], r: [0, tm, 0], c: PIERD, c2: PIER, jit: 0 });
      chaine(a[0] + ox * 2 * 0.7, a[1] + oz * 2 * 0.7, c[0] + ox * 2 * 0.7, c[1] + oz * 2 * 0.7, 0.6);
    }

    b.sym(sd =>
      b.group({ p: [sd * 1.62, Y0, ZF + T / 2 + 0.08], r: [0, sd * 2.2, 0], s: [sd, 1, 1] }, b => {
        const A = ogive(1.6, 1.8, 6)
          .slice(7)
          .map(q => [q[0] - 1.6, q[1] + 3.7]);
        plaque(b, [[0, 0], ...A.reverse(), [-1.55, 0]], 0.12, { p: [0, 0, 0], c: PAL.wood, c2: PAL.woodL, jit: 0.04 });
        for (let i = 0; i < 3; i++)
          b.add(K.box(0.05, 3.6 + i * 0.4, 0.15), { p: [-0.4 - i * 0.4, 1.8 + i * 0.2, 0], c: PAL.woodD, jit: 0 });
        for (const y of [0.9, 2.5, 3.5])
          b.add(K.box(1.2, 0.1, 0.17), { p: [-0.6, y, 0], c: PAL.iron, ch: 's', jit: 0 });
        b.add(K.torus(0.12, 0.025, 4, 8), { p: [-1.3, 1.9, 0.1], c: OR, ch: 's', jit: 0 });
      })
    );
    for (const sd of [1, -1]) {
      cerc(sd * (1.62 + 0.75 * 0.59), ZF + T / 2 + 0.75 * 0.8, 0.45);
      cerc(sd * (1.62 + 1.4 * 0.59), ZF + T / 2 + 1.4 * 0.8, 0.35);
    }

    const lancN = lancette(1.0, 1.3, 0.75, 4),
      lancA = lancette(1.15, 2.6, 0.85, 4);
    for (const [el, sd, j] of QUI) {
      const z = NZ[j];
      plaque(
        b,
        lancN.map(q => [q[0] * 1.18, q[1] * 1.06]),
        T + 0.08,
        { p: [sd * WC, 4.85, z], ry: PI / 2, c: dor ? OR : PIERDD, ch: dor ? 's' : 'm', jit: 0 }
      );
      plaque(b, lancN, T + 0.14, {
        p: [sd * WC, 4.95, z],
        ry: PI / 2,
        c: verre(el, 0),
        c2: verre(el, 0.55),
        ch: 'g',
        jit: 0
      });
      b.add(K.box(T + 0.18, 0.05, 1.0), { p: [sd * WC, 5.75, z], c: NUITD, jit: 0 });
      b.add(K.box(T + 0.18, 2.0, 0.05), { p: [sd * WC, 5.95, z], c: NUITD, jit: 0 });
    }
    for (let k = 0; k < 5; k++) {
      const tm = (AT[k] + AT[k + 1]) / 2,
        m = absP(W * Math.cos(PI / 10) + T / 2, tm),
        cs = [ELK[k], ELK[(k + 1) % 6], ELK[(k + 2) % 6]];
      plaque(
        b,
        lancA.map(q => [q[0] * 1.16, q[1] * 1.04]),
        T + 0.08,
        { p: [m[0], 3.1, m[1]], ry: tm, c: dor ? OR : PIERDD, ch: dor ? 's' : 'm', jit: 0 }
      );
      plaque(b, lancA, T + 0.14, {
        p: [m[0], 3.2, m[1]],
        ry: tm,
        c: verre(cs[0]),
        c2: verre(cs[0], 0.4),
        ch: 'g',
        jit: 0
      });
      b.group({ p: [m[0], 0, m[1]], r: [0, tm, 0] }, b => {
        b.add(K.box(1.15, 0.95, T + 0.16), {
          p: [0, 4.63, 0],
          c: verre(cs[1]),
          c2: verre(cs[1], 0.4),
          ch: 'g',
          jit: 0
        });
        b.add(K.box(1.15, 0.95, T + 0.16), {
          p: [0, 3.68, 0],
          c: verre(cs[2]),
          c2: verre(cs[2], 0.4),
          ch: 'g',
          jit: 0
        });
        for (const y of [4.15, 5.1]) b.add(K.box(1.18, 0.06, T + 0.2), { p: [0, y, 0], c: NUITD, jit: 0 });
        b.add(K.box(0.06, 3.3, T + 0.2), { p: [0, 4.85, 0], c: NUITD, jit: 0 });
      });
    }
    {
      const RY = 8.8,
        RR = 1.3,
        th = T + 0.2;
      b.add(K.cyl(RR + 0.25, RR + 0.25, th + 0.06, 12), {
        p: [0, RY, ZF],
        r: [PI / 2, 0, 0],
        c: dor ? OR : PIERD,
        c2: PIER,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.cyl(RR, RR, th + 0.1, 12), {
        p: [0, RY, ZF],
        r: [PI / 2, 0, 0],
        c: vit ? 0x6a58c8 : VERRE,
        ch: 'g',
        jit: 0
      });
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          el = ELK[i % 6],
          x = Math.sin(a) * RR * 0.62,
          y = Math.cos(a) * RR * 0.62;
        const pe = [
          [0, -0.28],
          [0.15, -0.12],
          [0.17, 0.06],
          [0.1, 0.2],
          [0, 0.3],
          [-0.1, 0.2],
          [-0.17, 0.06],
          [-0.15, -0.12]
        ].map(q => [x + Math.sin(a) * q[1] + Math.cos(a) * q[0], RY + y + Math.cos(a) * q[1] - Math.sin(a) * q[0]]);
        plaque(b, pe, th + 0.14, { p: [0, 0, ZF], c: verre(el, 0.2), ch: 'g', jit: 0 });
        b.add(K.box(0.07, RR, th + 0.16), {
          p: [Math.sin(a + PI / 12) * RR * 0.5, RY + Math.cos(a + PI / 12) * RR * 0.5, ZF],
          r: [0, 0, -(a + PI / 12)],
          c: NUITD,
          jit: 0
        });
      }
      b.add(K.cyl(0.32, 0.32, th + 0.2, 10), { p: [0, RY, ZF], r: [PI / 2, 0, 0], c: OR, ch: vit ? 'g' : 's', jit: 0 });
      b.add(K.torus(RR + 0.25, 0.08, 3, 16), {
        p: [0, RY, ZF + th / 2 + 0.05],
        c: dor ? OR : PIERDD,
        ch: dor ? 's' : 'm',
        jit: 0
      });
    }

    plaque(
      b,
      [
        [-WO - 0.35, 0],
        [WO + 0.35, 0],
        [0, HF - HM + 0.25]
      ],
      T,
      { p: [0, HM, ZF], c: PIERD, c2: PIER, jit: 0.02 }
    );
    b.add(K.box(0.35, 0.3, 0.9), { p: [0, HF + 0.3, ZF], c: PIERD, jit: 0 });
    {
      const ex = WO + 0.4,
        ey = HM - 0.1,
        sl = Math.hypot(ex, HF - ey),
        al = Math.atan2(HF - ey, ex),
        Lz = ZF - ZA,
        cz = (ZF + ZA) / 2;
      for (const sd of [1, -1]) {
        b.add(K.box(sl + 0.2, 0.32, Lz), {
          p: [(sd * ex) / 2, (ey + HF) / 2, cz],
          r: [0, 0, -sd * al],
          c: ARD,
          c2: ARDL,
          jit: 0.04
        });
        for (let i = 0; i < 5; i++) {
          const u = (i + 0.5) / 5.4,
            x = sd * ex * (1 - u),
            y = ey + (HF - ey) * u;
          b.add(K.box(0.9, 0.08, Lz + 0.04), {
            p: [x + sd * Math.sin(al) * 0.17, y + Math.cos(al) * 0.17, cz],
            r: [0, 0, -sd * al],
            c: i % 2 ? ARDL : ARD,
            jit: 0.05
          });
        }
      }
      b.add(K.box(0.36, 0.3, Lz + 0.5), {
        p: [0, HF + 0.08, cz],
        r: [0, 0, PI / 4],
        s: [1, 1, 1],
        c: dor ? OR : ARDL,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.cyl(0, ex, HF - ey, 5, { a0: PI / 2, arc: PI, open: true }), {
        p: [0, (ey + HF) / 2, ZA],
        c: ARD,
        c2: ARDL,
        jit: 0.04
      });
      for (let k = 1; k < 5; k++) {
        const t = AT[k];
        b.add(
          K.tube(
            [
              [Math.sin(t) * ex, ey + 0.08, ZA + Math.cos(t) * ex],
              [0, HF + 0.08, ZA]
            ],
            0.09,
            4
          ),
          { c: dor ? OR : ARDL, ch: dor ? 's' : 'm', jit: 0 }
        );
      }
    }

    {
      const y = HF + 0.4;
      for (const sd of [1, -1]) b.add(K.box(0.3, 1.6, 0.5), { p: [sd * 0.5, y + 0.8, ZF], c: PIERD, c2: PIER });
      b.add(K.box(1.4, 0.25, 0.65), { p: [0, y + 1.7, ZF], c: PIERD });
      b.add(
        K.lathe(
          [
            [0.32, y + 0.5],
            [0.3, y + 0.62],
            [0.2, y + 1.05],
            [0.06, y + 1.3],
            [0, y + 1.32]
          ],
          8
        ),
        { p: [0, 0, ZF], c: ORD, c2: OR, ch: 's', jit: 0 }
      );
      b.add(K.cone(0.95, 1.5, 4), { p: [0, y + 2.55, ZF], r: [0, PI / 4, 0], c: ARD, c2: ARDL });
      b.add(K.oct(0.22), { p: [0, y + 3.5, ZF], s: [1, 1.6, 1], c: OR, ch: vit ? 'g' : 's', jit: 0 });
    }

    {
      const pr = ogive(W, HK - HV, 5).map(q => [q[0], q[1] + HV]),
        ver = q => [0, 4, q[2]];
      b.add(
        nappe(
          pr.map(q => [
            [q[0], q[1], ZA],
            [q[0], q[1], ZF - T / 2]
          ]),
          ver
        ),
        { c: NUITD, c2: NUITL, jit: 0.04 }
      );
      const hp = pr.slice(0, 6);
      b.add(
        nappe(
          hp.map(q => AT.map(t => [-q[0] * Math.sin(t), q[1], ZA - q[0] * Math.cos(t)])),
          () => [0, 4, ZA]
        ),
        { c: NUITD, c2: NUITL, jit: 0.04 }
      );
      for (const z of PZ)
        b.add(
          K.tube(
            pr.map(q => [q[0] * 0.985, q[1] - 0.04, z]),
            0.14,
            4
          ),
          { c: dor ? OR : PIERD, ch: dor ? 's' : 'm', jit: 0 }
        );
      for (let k = 1; k < 5; k++) {
        const t = AT[k];
        b.add(
          K.tube(
            hp.map(q => [-q[0] * 0.98 * Math.sin(t), q[1] - 0.05, ZA - q[0] * 0.98 * Math.cos(t)]),
            0.12,
            4
          ),
          { c: dor ? OR : PIERD, ch: dor ? 's' : 'm', jit: 0 }
        );
      }
      for (const z of PZ) b.add(K.oct(0.24), { p: [0, HK - 0.12, z], c: OR, ch: 's', jit: 0 });
      const r = K.rng(97);
      for (let i = 0; i < 28; i++) {
        const u = 0.08 + r() * 0.84,
          k = Math.floor(u * (pr.length - 1)),
          f = u * (pr.length - 1) - k,
          a = pr[k],
          c = pr[k + 1],
          x = a[0] + (c[0] - a[0]) * f,
          y = a[1] + (c[1] - a[1]) * f,
          z = ZA + 0.3 + r() * (ZF - T / 2 - ZA - 0.6);
        b.add(K.oct(0.07 + r() * 0.05), { p: [x * 0.97, y - 0.06, z], c: 0xfff2c4, ch: 'g', jit: 0 });
      }
      for (const sd of [1, -1]) {
        for (const z of PZ) {
          b.add(K.cyl(0.36, 0.4, HV - Y0, 8), { p: [sd * (W - 0.1), (HV + Y0) / 2, z], c: PIERD, c2: PIER, jit: 0.02 });
          b.add(K.box(0.95, 0.35, 0.95), { p: [sd * (W - 0.1), Y0 + 0.17, z], c: PIERDD, jit: 0 });
          b.add(K.box(1.0, 0.4, 1.0, 0.8, 0.8), {
            p: [sd * (W - 0.1), HV - 0.2, z],
            r: [PI, 0, 0],
            c: dor ? OR : PIER,
            ch: dor ? 's' : 'm',
            jit: 0
          });
          cerc(sd * (W - 0.15), z, 0.55);
        }
        b.add(K.box(0.2, 0.16, ZF - T / 2 - ZA), {
          p: [sd * (W - 0.05), HV - 0.02, (ZF - T / 2 + ZA) / 2],
          c: dor ? OR : PIERDD,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      }
      for (const z of [ZA + 0.2, 2.6]) {
        b.add(K.cyl(0.02, 0.02, HK - 4.6, 4), { p: [0, (HK + 4.6) / 2, z], c: PAL.iron, jit: 0 });
        b.add(K.torus(0.75, 0.05, 3, 10), { p: [0, 4.6, z], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          b.add(K.cyl(0.05, 0.05, 0.22, 4), {
            p: [Math.sin(a) * 0.75, 4.74, z + Math.cos(a) * 0.75],
            c: PAL.cream,
            jit: 0
          });
          b.add(K.oct(0.08), {
            p: [Math.sin(a) * 0.75, 4.95, z + Math.cos(a) * 0.75],
            s: [1, 1.6, 1],
            c: 0xffe08a,
            ch: 'g',
            jit: 0
          });
        }
      }
    }

    {
      const z = ZA - 2.3;
      b.add(K.box(3.6, 0.1, 2.2), { p: [0, Y0 + 0.05, z], c: PIERD, c2: PIER });
      b.add(K.box(2.2, 0.95, 1.0), { p: [0, Y0 + 0.57, z], c: MARBB, c2: MARB });
      b.add(K.box(2.4, 0.12, 1.2), { p: [0, Y0 + 1.1, z], c: MARB, jit: 0 });
      b.add(K.box(1.5, 0.55, 0.04), { p: [0, Y0 + 0.6, z + 0.52], c: OR, ch: 's', jit: 0 });
      b.add(K.cyl(0.55, 0.32, 0.4, 10), { p: [0, Y0 + 1.36, z], c: PAL.bronze, c2: PAL.bronzeL, ch: 's' });
      b.add(K.ico(0.3, 1), { p: [0, Y0 + 1.75, z], s: [1, 1.35, 1], c: 0xfff2c4, ch: 'g', jit: 0 });
      cerc(0, z, 1.35);
      const zr = ZA - 3.55,
        yr = 3.15,
        S = [];
      b.add(K.cyl(0.12, 0.16, yr - 0.6, 6), { p: [0, (yr - 0.6) / 2 + Y0, zr], c: ORD, c2: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          r = i % 2 ? 0.52 : 1.05;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      plaque(
        b,
        S.map(q => [q[0], q[1] + yr]),
        0.12,
        { p: [0, 0, zr], c: ORD, c2: OR, ch: 's', jit: 0 }
      );
      plaque(
        b,
        S.map(q => [q[0] * 0.5, q[1] * 0.5 + yr]),
        0.18,
        { p: [0, 0, zr], c: 0xfff2c4, ch: 'g', jit: 0 }
      );
      ELK.forEach((el, i) => {
        const a = (i * TAU) / 6;
        b.add(K.oct(0.13), {
          p: [Math.sin(a) * 1.05, yr + Math.cos(a) * 1.05, zr + 0.08],
          c: K.EL[el].main,
          ch: 'g',
          jit: 0
        });
      });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.05, 0.07, 1.5, 5), { p: [sd * 1.55, Y0 + 0.85, z], c: OR, ch: 's', jit: 0 });
        b.add(K.cyl(0.22, 0.18, 0.1, 6), { p: [sd * 1.55, Y0 + 0.15, z], c: ORD, ch: 's', jit: 0 });
        b.add(K.cyl(0.07, 0.07, 0.4, 5), { p: [sd * 1.55, Y0 + 1.8, z], c: PAL.cream, jit: 0 });
        b.add(K.oct(0.08), { p: [sd * 1.55, Y0 + 2.08, z], s: [1, 1.7, 1], c: 0xffe08a, ch: 'g', jit: 0 });
      }
      for (let k = 0; k < 5; k++) {
        const tm = (AT[k] + AT[k + 1]) / 2,
          m = absP(W * Math.cos(PI / 10) - 0.04, tm);
        b.group({ p: [m[0], 0, m[1]], r: [0, tm, 0] }, b => {
          b.add(K.box(2.3, 2.0, 0.05), { p: [0, 1.95, 0], c: NUITD, c2: NUIT, jit: 0.02 });
          b.add(K.box(2.36, 0.09, 0.08), { p: [0, 2.96, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.box(2.3, 0.07, 0.07), { p: [0, 0.98, 0], c: ORD, jit: 0 });
        });
      }
    }

    const niche = lancette(2.1, 3.0, 1.2, 5);
    for (const [el, sd, j] of QUI) {
      const z = NZ[j],
        x = sd * SX,
        E = K.EL[el];
      plaque(
        b,
        niche.map(q => [q[0] * 1.14, q[1] * 1.05]),
        0.1,
        { p: [sd * (W - 0.02), Y0, z], ry: PI / 2, c: dor ? OR : PIERD, ch: dor ? 's' : 'm', jit: 0 }
      );
      plaque(b, niche, 0.14, {
        p: [sd * (W - 0.02), Y0, z],
        ry: PI / 2,
        c: NUITD,
        c2: K.mix(NUIT, E.dark, 0.35),
        jit: 0.03
      });
      b.add(K.oct(0.13), { p: [sd * (W - 0.12), Y0 + 4.05, z], s: [0.5, 1.4, 1], c: E.main, ch: 'g', jit: 0 });
      b.add(K.box(1.6, 0.16, 1.6), { p: [x, Y0 + 0.08, z], c: PIERDD, c2: PIERD, jit: 0 });
      b.add(K.cyl(0.62, 0.7, 0.42, 8, { a0: PI / 8 }), { p: [x, Y0 + 0.37, z], c: MARBB, c2: MARB, jit: 0.02 });
      b.add(K.cyl(0.74, 0.74, 0.1, 8, { a0: PI / 8 }), { p: [x, Y0 + 0.63, z], c: MARB, jit: 0 });
      b.add(K.torus(0.745, 0.03, 3, 12), { p: [x, Y0 + 0.69, z], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.04, 0.28, 0.66), {
        p: [x - sd * 0.62, Y0 + 0.37, z],
        r: [0, 0, -sd * 0.19],
        c: OR,
        ch: 's',
        jit: 0
      });
      const pts = [-1, 0, 1].map(k => [x - sd * 1.12 * Math.cos(k * 1.0), z + 1.12 * Math.sin(k * 1.0)]);
      for (const q of pts) {
        b.add(K.cyl(0.14, 0.17, 0.05, 5), { p: [q[0], Y0 + 0.025, q[1]], c: ORD, ch: 's', jit: 0 });
        b.add(K.cyl(0.03, 0.035, 0.92, 4), { p: [q[0], Y0 + 0.5, q[1]], c: OR, ch: 's', jit: 0 });
        b.add(K.oct(0.06), { p: [q[0], Y0 + 0.98, q[1]], c: OR, ch: 's', jit: 0 });
      }
      for (let k = 0; k < 2; k++) {
        const a = pts[k],
          c = pts[k + 1],
          P = [];
        for (let i = 0; i <= 5; i++) {
          const u = i / 5;
          P.push([a[0] + (c[0] - a[0]) * u, Y0 + 0.9 - Math.sin(u * PI) * 0.2, a[1] + (c[1] - a[1]) * u]);
        }
        b.add(K.tube(P, 0.032, 4), { c: VEL, c2: VELD, jit: 0 });
      }
      cerc(x, z, 1.28);
      const dx = -sd * Math.cos(0.32),
        dz = Math.sin(0.32);
      spots.push({
        el,
        x,
        y: Y0 + 0.68,
        z,
        ry: Math.atan2(-dx, -dz),
        plaque: [x - sd * 0.655, Y0 + 0.37, z, -sd * (PI / 2)]
      });
    }

    for (const sd of [1, -1]) {
      b.add(K.box(0.9, 0.45, 0.6), { p: [sd * 3.75, 0.22, ZF + 2.1], c: PIERD, c2: PIER, jit: 0.03 });
      b.add(K.box(0.8, 0.08, 0.5), { p: [sd * 3.75, 0.46, ZF + 2.1], c: PAL.dirt, jit: 0 });
      for (let i = 0; i < 5; i++)
        b.add(K.ico(0.13, 0), {
          p: [sd * 3.75 - 0.3 + i * 0.15, 0.56 + (i % 2) * 0.06, ZF + 2.1 + (i % 2 ? 0.1 : -0.1)],
          c: [0xff8fb0, 0xffe27a, 0xffffff, 0xb7a0ff, 0x8fe6dc][i],
          jit: 0.05
        });
      b.add(K.ico(0.22, 0), { p: [sd * 3.75, 0.55, ZF + 2.1], s: [1.6, 0.6, 1], c: PAL.leafL, jit: 0.05 });
      cerc(sd * 3.75, ZF + 2.1, 0.55);
    }
    {
      for (const sd of [1, -1]) {
        b.add(K.box(0.08, 0.08, 0.5), { p: [sd * 2.55, 3.5, ZF + T / 2 + 0.2], c: PAL.iron, jit: 0 });
        b.add(K.box(0.3, 0.42, 0.3), { p: [sd * 2.55, 3.22, ZF + T / 2 + 0.42], c: 0xffd98a, ch: 'g', jit: 0 });
        b.add(K.cone(0.26, 0.24, 4), {
          p: [sd * 2.55, 3.55, ZF + T / 2 + 0.42],
          r: [0, PI / 4, 0],
          c: PAL.iron,
          ch: 's',
          jit: 0
        });
      }
    }

    const pinacle = (x, y, z, s) => {
      b.add(K.box(0.6 * s, 0.9 * s, 0.6 * s), { p: [x, y + 0.45 * s, z], c: PIERD, c2: PIER });
      b.add(K.cone(0.42 * s, 1.6 * s, 4), {
        p: [x, y + 1.7 * s, z],
        r: [0, PI / 4, 0],
        c: dor ? ORD : PIERD,
        c2: dor ? OR : PIER,
        ch: dor ? 's' : 'm'
      });
      b.add(K.oct(0.12 * s), { p: [x, y + 2.6 * s, z], s: [1, 1.5, 1], c: OR, ch: dor ? 'g' : 's', jit: 0 });
    };
    if (L >= 3) {
      const contrefort = (x, z, ry) =>
        b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
          b.add(K.box(0.85, 5.4, 1.3), { p: [0, 2.7, 0.55], c: PIERD, c2: PIER, jit: 0.03 });
          b.add(K.box(0.85, 1.4, 1.3, 1, 0.2), { p: [0, 6.1, 0.55], c: PIERD, c2: PIER, jit: 0.03 });
          b.add(K.box(0.7, 2.2, 0.8), { p: [0, 7.2, 0.25], c: PIERD, c2: PIER, jit: 0.03 });
          b.add(K.box(0.95, 0.9, 1.45), { p: [0, 0.45, 0.58], c: PIERDD, c2: PIERD, jit: 0.03 });
        });
      for (const sd of [1, -1])
        for (const z of PZ.slice(1)) {
          contrefort(sd * WO, z, (sd * PI) / 2);
          pinacle(sd * (WO + 0.25), HM + 0.3, z, 1);
          cerc(sd * (WO + 0.75), z, 0.7);
        }
      for (let k = 1; k < 5; k++) {
        const t = AT[k],
          q = absP(W + T, t);
        contrefort(q[0], q[1], t);
        const p = absP(W + T + 0.25, t);
        pinacle(p[0], HM + 0.3, p[1], 1);
        const c = absP(W + T + 0.75, t);
        cerc(c[0], c[1], 0.7);
      }
      if (L < 4)
        for (const sd of [1, -1]) {
          contrefort(sd * (WO - 0.43), ZF + T / 2, 0);
          pinacle(sd * (WO - 0.43), HM + 0.3, ZF + T / 2 + 0.2, 1.1);
          cerc(sd * (WO - 0.43), ZF + T / 2 + 0.7, 0.7);
        }
    }

    if (L >= 4)
      for (const sd of [1, -1]) {
        const x = sd * 6.0,
          z = 6.1,
          w = 2.8,
          H1 = HM + 0.6,
          H2 = 13.4,
          H3 = 19.6;
        b.add(K.box(w, H1, w), { p: [x, H1 / 2, z], c: PIERD, c2: PIER, jit: 0.025 });
        b.add(K.box(w + 0.24, 0.9, w + 0.24), { p: [x, 0.45, z], c: PIERDD, c2: PIERD, jit: 0.03 });
        b.add(K.box(w + 0.3, 0.3, w + 0.3), { p: [x, H1, z], c: PIERD, c2: PIER, jit: 0 });
        b.add(K.box(w - 0.3, H2 - H1, w - 0.3), { p: [x, (H1 + H2) / 2, z], c: PIERD, c2: PIER, jit: 0.025 });
        for (let f = 0; f < 4; f++) {
          const a = (f * PI) / 2,
            ox = Math.sin(a) * ((w - 0.3) / 2 + 0.01),
            oz = Math.cos(a) * ((w - 0.3) / 2 + 0.01);
          plaque(b, lancette(0.95, 1.9, 0.6, 3), 0.06, {
            p: [x + ox, H1 + 0.8, z + oz],
            ry: a,
            c: NUITD,
            c2: NUIT,
            jit: 0
          });
          plaque(b, lancette(0.5, 0.6, 0.3, 3), 0.05, {
            p: [x + ox * 1.01, 1.9, z + oz * 1.01],
            ry: a,
            c: verre(ELK[(f + (sd > 0 ? 0 : 3)) % 6]),
            ch: 'g',
            jit: 0
          });
        }
        b.add(K.box(w + 0.1, 0.35, w + 0.1), {
          p: [x, H2, z],
          c: dor ? OR : PIERD,
          c2: PIER,
          ch: dor ? 's' : 'm',
          jit: 0
        });
        for (const ax of [1, -1])
          for (const az of [1, -1]) pinacle(x + ax * (w / 2 - 0.1), H2 + 0.17, z + az * (w / 2 - 0.1), 0.75);
        b.add(K.cone(1.6, H3 - H2, 4), {
          p: [x, (H2 + H3) / 2 + 0.2, z],
          r: [0, PI / 4, 0],
          c: ARD,
          c2: ARDL,
          jit: 0.04
        });
        b.add(K.cyl(0.03, 0.05, 1.2, 4), { p: [x, H3 + 0.7, z], c: OR, ch: 's', jit: 0 });
        b.add(K.oct(0.22), { p: [x, H3 + 1.35, z], s: [1, 1.5, 1], c: OR, ch: dor ? 'g' : 's', jit: 0 });
        for (const ax of [1, -1]) for (const az of [1, -1]) cerc(x + ax * 0.75, z + az * 0.75, 1.0);
      }

    if (L >= 5) {
      const z = -1.0,
        y0 = HF - 1.8,
        y1 = HF + 2.6,
        y2 = 26.5;
      b.add(K.cyl(1.25, 1.35, y1 - y0, 8, { a0: PI / 8 }), { p: [0, (y0 + y1) / 2, z], c: PIERD, c2: PIER, jit: 0.02 });
      for (let f = 0; f < 8; f++) {
        const a = (f * TAU) / 8;
        plaque(b, lancette(0.5, 1.2, 0.4, 3), 0.05, {
          p: [Math.sin(a) * 1.2, y0 + 1.6, z + Math.cos(a) * 1.2],
          ry: a,
          c: f % 2 ? NUITD : verre(ELK[f % 6]),
          ch: f % 2 ? 'm' : 'g',
          jit: 0
        });
        b.add(K.cone(0.16, 0.9, 4), {
          p: [Math.sin(a + PI / 8) * 1.32, y1 + 0.35, z + Math.cos(a + PI / 8) * 1.32],
          c: dor ? OR : PIERD,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      }
      b.add(K.cyl(1.4, 1.4, 0.25, 8, { a0: PI / 8 }), {
        p: [0, y1, z],
        c: dor ? OR : PIERD,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.cone(1.15, y2 - y1, 8), { p: [0, (y1 + y2) / 2, z], r: [0, PI / 8, 0], c: ARD, c2: ARDL, jit: 0.04 });
      for (let i = 1; i < 6; i++) {
        const u = i / 6,
          r = 1.15 * (1 - u),
          y = y1 + (y2 - y1) * u;
        for (let f = 0; f < 8; f += 2)
          b.add(K.cone(0.09, 0.32, 4), {
            p: [Math.sin((f * TAU) / 8) * r, y, z + Math.cos((f * TAU) / 8) * r],
            c: OR,
            ch: 's',
            jit: 0
          });
      }
      b.add(K.ico(0.28, 0), { p: [0, y2 + 0.2, z], c: OR, ch: 's', jit: 0 });
      b.add(K.oct(dor ? 0.75 : 0.5), {
        p: [0, y2 + (dor ? 1.3 : 1.0), z],
        s: [1, 1.6, 1],
        c: 0xbfe9ff,
        c2: 0xffffff,
        ch: 'g',
        jit: 0.04
      });
    }

    if (dor) {
      for (let i = 0; i < 9; i++)
        b.add(K.cone(0.13, 0.5, 4), {
          p: [0, HF + 0.45, ZA + 0.6 + i * ((ZF - ZA - 1.2) / 8)],
          c: OR,
          ch: 's',
          jit: 0
        });
      for (const sd of [1, -1]) {
        const x = sd * 3.9,
          z = ZF + T / 2 + 0.35;
        b.add(K.box(0.7, 2.6, 0.5), { p: [x, 1.3, z - 0.05], c: PIERD, c2: PIER });
        b.add(K.cone(0.42, 1.5, 6), { p: [x, 3.35, z], c: ORD, c2: OR, ch: 's' });
        b.add(K.ico(0.2, 1), { p: [x, 4.25, z], c: OR, ch: 's', jit: 0 });
        b.sym(s2 =>
          b.add(
            K.prism(
              [
                [0, 0],
                [0.6, 0.5],
                [0.75, 1.3],
                [0.3, 0.9]
              ],
              0.05
            ),
            {
              p: [x + s2 * 0.12, 3.2, z - 0.12],
              r: [PI / 2, 0, 0],
              s: [s2, 1, -1],
              c: OR,
              c2: 0xfff2c4,
              ch: 's',
              jit: 0
            }
          )
        );
        b.add(K.torus(0.17, 0.025, 4, 10), { p: [x, 4.6, z], r: [PI / 2, 0, 0], c: 0xfff2c4, ch: 'g', jit: 0 });
        cerc(x, z, 0.5);
        for (let k = 0; k < 3; k++) {
          const el = ELK[(sd > 0 ? 0 : 3) + k],
            bz = 6.1 + (k - 1) * 0.85;
          b.add(K.box(0.05, 2.6, 0.7), { p: [sd * 7.43, 5.9, bz], c: K.EL[el].dark, c2: K.EL[el].main, jit: 0 });
          b.add(K.box(0.05, 0.45, 0.7, 1, 0), { p: [sd * 7.43, 4.38, bz], r: [PI, 0, 0], c: K.EL[el].dark, jit: 0 });
          b.add(K.box(0.08, 0.08, 0.86), { p: [sd * 7.45, 7.2, bz], c: OR, ch: 's', jit: 0 });
          b.add(K.oct(0.12), { p: [sd * 7.47, 6.3, bz], c: K.EL[el].glow, ch: 'g', jit: 0 });
        }
      }
    }

    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0.12, groundH: 0.6 },
      spots,
      col,
      porte: [0, ZF + 2.4],
      lab: [0, L >= 4 ? 22 : 17.6, ZF],
      rad: 10.6
    };
  };
  MODELS['vil.hall'] = cathedrale;

  MODELS['hall.voile'] = () => {
    const b = K.make(641),
      prof = [
        [0.6, 0],
        [0.58, 0.05],
        [0.5, 0.45],
        [0.4, 0.95],
        [0.35, 1.2],
        [0.3, 1.45],
        [0.27, 1.58],
        [0.3, 1.7],
        [0.28, 1.82],
        [0.2, 1.95],
        [0.08, 2.02],
        [0, 2.04]
      ];
    b.add(K.lathe(prof, 10), { p: [0, 0, 0], c: 0x45365e, c2: 0x7d6c9e, jit: 0.04 });
    b.add(K.torus(0.4, 0.025, 3, 10), { p: [0, 1.15, 0], r: [PI / 2, 0, 0], c: 0xa88a2c, c2: 0xd9b84a, ch: 's', jit: 0 });
    return { parts: [{ name: 'body', b }], bake: {} };
  };
}
{
  const { PAL, TAU } = K,
    PI = Math.PI;
  const PIER = 0xd3c3a6,
    PIERL = 0xe9ddc4,
    PIERD = 0xa89878,
    PIERDD = 0x7e715c,
    TUIL = 0xa8492c,
    TUILL = 0xd06a3c,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    FER = PAL.iron,
    FERL = PAL.ironL,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    BRAISE = 0xff7a2e,
    BRAISEL = 0xffd27a,
    ORANGE = 0xe8743a,
    ORANGED = 0xa8452a,
    VITRE = 0xffc56b,
    VERRE = 0x0c1a22;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const W = 4.5,
    T = 0.8,
    WC = W + T / 2,
    WO = W + T,
    ZF = 4.7,
    ZB = -4.5,
    ZI = ZF - T / 2,
    ZJ = ZB + T / 2,
    Y0 = 0.15,
    HM = 6.2,
    HF = 10.5,
    DH = HM - 5.6,
    DP = 1.5,
    DY = 3.3;
  const PZ = [2.75, 0.4, -1.95],
    PX = 3.25,
    QUI = [
      ['pistolet', 1, 0],
      ['assaut', 1, 1],
      ['sniper', 1, 2],
      ['fusil', -1, 0],
      ['pompe', -1, 1],
      ['lance', -1, 2]
    ];
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), {
        p: [0, 0, -th / 2],
        r: [PI / 2, 0, 0],
        s: [1, 1, -1],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit
      })
    );
  const cintre = (r, y0, n) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const t = PI - (PI * i) / n;
      P.push([r * Math.cos(t), y0 + r * Math.sin(t)]);
    }
    return P;
  };
  const baie = (w, hs, n) => [[w / 2, 0], ...cintre(w / 2, hs, n).reverse(), [-w / 2, 0]];
  const ecu = (w, h) => [
    [-w / 2, h * 0.5],
    [w / 2, h * 0.5],
    [w / 2, -h * 0.05],
    [w * 0.36, -h * 0.3],
    [0, -h * 0.5],
    [-w * 0.36, -h * 0.3],
    [-w / 2, -h * 0.05]
  ];

  const arsenal = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(511),
      d = K.make(512),
      fe = K.make(513),
      so = K.make(514),
      fu = K.make(515),
      spots = [],
      col = [],
      dor = L >= 6,
      vit = L >= 2,
      gr = L >= 3,
      TR = dor ? OR : LAI,
      TRch = 's',
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    b.add(K.box(2 * WO + 0.4, Y0, ZF - ZB + T + 0.3), {
      p: [0, Y0 / 2, (ZF + ZB) / 2],
      c: PIERDD,
      c2: PIERD,
      jit: 0.02
    });
    b.add(K.box(4.6, Y0, 0.9), { p: [0, Y0 / 2, ZF + T / 2 + 0.45], c: PIERD, c2: PIER });
    b.add(K.box(5.4, Y0 / 2, 0.8), { p: [0, Y0 / 4, ZF + T / 2 + 1.3], c: PIERDD, c2: PIERD });
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const dz = (ZI - ZJ) / 6;
        b.add(K.box(1.46, 0.04, dz - 0.04), {
          p: [-W + 0.75 + i * 1.5, Y0 + 0.02, ZJ + dz * (j + 0.5)],
          c: (i * 7 + j * 3) % 4 ? 0xa59a88 : 0x8d8373,
          jit: 0.05
        });
      }
    d.add(K.box(1.6, 0.03, ZI - ZJ - 2.2), {
      p: [0, Y0 + 0.055, (ZI + ZJ + 2.2) / 2 + 0.25],
      c: ORANGED,
      c2: 0xc0532e,
      jit: 0
    });
    for (const sd of [1, -1])
      d.add(K.box(0.07, 0.035, ZI - ZJ - 2.2), {
        p: [sd * 0.76, Y0 + 0.06, (ZI + ZJ + 2.2) / 2 + 0.25],
        c: dor ? OR : 0xe8b04a,
        ch: 's',
        jit: 0
      });

    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZF - ZB + T), { p: [sd * WC, HM / 2, (ZF + ZB) / 2], c: PIERD, c2: PIER, jit: 0.025 });
      b.add(K.box(T + 0.3, 1.1, ZF - ZB + T + 0.3), {
        p: [sd * WC, 0.55, (ZF + ZB) / 2],
        c: PIERDD,
        c2: PIERD,
        jit: 0.03
      });
      b.add(K.box(T + 0.5, 0.32, ZF - ZB + T + 0.5), {
        p: [sd * WC, HM - 0.12, (ZF + ZB) / 2],
        c: dor ? ORD : PIERD,
        c2: dor ? OR : PIERL,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.box(T + 0.14, 0.14, ZF - ZB + T + 0.14), { p: [sd * WC, 2.4, (ZF + ZB) / 2], c: PIERD, jit: 0 });
      for (let i = 0; i < 9; i++)
        b.add(K.box(0.14, 0.42, 0.95, 0.7, 0.85), {
          p: [sd * (WO + 0.16), 0.55 + (i % 2 ? 0.02 : -0.02), ZB + 0.1 + i * 1.07],
          r: [0, 0, sd * (PI / 2)],
          c: PIERD,
          jit: 0.06
        });
      for (const z of [ZF + T / 2, ZB - T / 2])
        for (let i = 0; i < 5; i++)
          b.add(K.box(i % 2 ? 0.55 : 0.9, 0.8, i % 2 ? 0.9 : 0.55), {
            p: [
              sd * (WO - (i % 2 ? 0.2 : 0.38)) + sd * 0.06,
              1.55 + i * 0.85,
              z + (z > 0 ? 1 : -1) * (i % 2 ? 0.38 : 0.2) - (z > 0 ? 1 : -1) * 0.3
            ],
            c: PIERL,
            jit: 0.04
          });
      for (const z of PZ)
        if (!(sd < 0 && L >= 4 && z > 2))
          b.add(K.box(0.3, HM - 1.3, 0.7), {
            p: [sd * (WO + 0.12), (HM + 1.1) / 2 - 0.1, z],
            c: PIERD,
            c2: PIERL,
            jit: 0.03
          });
      b.add(K.box(WO - DP, HM, T), { p: [sd * (DP + (WO - DP) / 2), HM / 2, ZF], c: PIERD, c2: PIER, jit: 0.025 });
      b.add(K.box(WO - DP + 0.15, 1.1, T + 0.3), {
        p: [sd * (DP + (WO - DP) / 2 + 0.07), 0.55, ZF],
        c: PIERDD,
        c2: PIERD,
        jit: 0.03
      });
      chaine(sd * WC, ZB, sd * WC, ZF + T / 2, 0.6);
      chaine(sd * (DP + 0.55), ZF, sd * WO, ZF, 0.6);
    }
    b.add(K.box(2 * WO, HM, T), { p: [0, HM / 2, ZB], c: PIERD, c2: PIER, jit: 0.025 });
    b.add(K.box(2 * WO + 0.3, 1.1, T + 0.3), { p: [0, 0.55, ZB], c: PIERDD, c2: PIERD, jit: 0.03 });
    b.add(K.box(2 * WO + 0.5, 0.32, T + 0.5), {
      p: [0, HM - 0.12, ZB],
      c: dor ? ORD : PIERD,
      c2: dor ? OR : PIERL,
      ch: dor ? 's' : 'm',
      jit: 0
    });
    chaine(-WC, ZB, WC, ZB, 0.6);
    {
      const A = cintre(DP, DY, 8);
      plaque(b, [...A, [DP, HM], [-DP, HM]], T, { p: [0, 0, ZF], c: PIERD, c2: PIER, jit: 0.02 });
      for (let i = 0; i < 9; i++) {
        const t = PI - (PI * (i + 0.5)) / 9,
          r = DP + 0.28;
        b.add(K.box(0.5, i === 4 ? 0.75 : 0.55, 0.22, 1, 1), {
          p: [Math.cos(t) * r, DY + Math.sin(t) * r, ZF + T / 2 + 0.08],
          r: [0, 0, t - PI / 2],
          c: i === 4 ? (dor ? OR : PIERL) : i % 2 ? PIERL : PIER,
          ch: i === 4 && dor ? 's' : 'm',
          jit: 0.03
        });
      }
      for (const sd of [1, -1])
        b.add(K.box(0.5, DY, 0.24), {
          p: [sd * (DP + 0.25), DY / 2, ZF + T / 2 + 0.07],
          c: PIER,
          c2: PIERL,
          jit: 0.03
        });
      for (const sd of [1, -1]) b.add(K.box(0.12, DY, T), { p: [sd * (DP - 0.06), DY / 2, ZF], c: BOISD, jit: 0 });
    }

    b.sym(sd =>
      b.group({ p: [sd * DP, Y0, ZF + T / 2 + 0.06], r: [0, sd * 2.0, 0], s: [sd, 1, 1] }, b => {
        const A = [];
        for (let i = 0; i <= 5; i++) {
          const t = (PI / 2) * (i / 5);
          A.push([-DP + DP * Math.cos(t), DY - Y0 + DP * Math.sin(t)]);
        }
        plaque(b, [[0, 0], ...A, [-DP, 0]], 0.14, { p: [0, 0, 0], c: BOISD, c2: BOIS, jit: 0.04 });
        for (let i = 1; i < 4; i++)
          b.add(K.box(0.04, DY - 0.2, 0.17), { p: [-i * 0.38, (DY - 0.2) / 2, 0], c: BOISD, jit: 0 });
        for (const y of [0.6, 1.8, 3.0]) b.add(K.box(1.35, 0.13, 0.19), { p: [-0.68, y, 0], c: FER, ch: 's', jit: 0 });
        for (const y of [0.6, 1.8, 3.0])
          for (let i = 0; i < 4; i++) b.add(K.oct(0.035), { p: [-0.2 - i * 0.33, y, 0.1], c: FERL, ch: 's', jit: 0 });
        b.add(K.torus(0.13, 0.03, 4, 8), { p: [-1.2, 1.6, 0.12], c: dor ? OR : FERL, ch: 's', jit: 0 });
      })
    );
    for (const sd of [1, -1]) {
      cerc(sd * (DP + 0.75 * 0.42), ZF + T / 2 + 0.75 * 0.9, 0.42);
      cerc(sd * (DP + 1.35 * 0.42), ZF + T / 2 + 1.35 * 0.9, 0.35);
    }

    for (const sd of [1, -1])
      for (const z of [1.6, -0.8]) {
        plaque(b, baie(1.05, 1.45, 6), T + 0.08, {
          p: [sd * WC, 2.55, z],
          ry: PI / 2,
          c: dor ? OR : PIERL,
          ch: dor ? 's' : 'm',
          jit: 0
        });
        plaque(b, baie(0.8, 1.35, 6), T + 0.14, {
          p: [sd * WC, 2.65, z],
          ry: PI / 2,
          c: vit ? VITRE : 0x5a4a3a,
          c2: vit ? 0xffe3a8 : 0x3a2f25,
          ch: vit ? 'g' : 'm',
          jit: 0
        });
        b.add(K.box(T + 0.18, 0.05, 0.82), { p: [sd * WC, 3.5, z], c: FER, jit: 0 });
        b.add(K.box(T + 0.18, 1.7, 0.05), { p: [sd * WC, 3.45, z], c: FER, jit: 0 });
        b.add(K.box(0.3, 0.12, 1.2), { p: [sd * (WO + 0.1), 2.5, z], c: PIERL, jit: 0 });
      }

    const ex = L >= 5 ? WC : WO + 0.55,
      ey = L >= 5 ? HM + 0.15 : HM - 0.2,
      Lz = ZF - ZB + T + (L >= 5 ? 0.2 : 1.2),
      cz = (ZF + ZB) / 2;
    for (const z of [ZF, ZB])
      plaque(
        b,
        [
          [-WO - 0.25, 0],
          [WO + 0.25, 0],
          [0, HF - HM + 0.3]
        ],
        T,
        { p: [0, HM, z], c: PIERD, c2: PIER, jit: 0.02 }
      );
    {
      const sl = Math.hypot(ex, HF - ey),
        al = Math.atan2(HF - ey, ex);
      for (const sd of [1, -1]) {
        b.add(K.box(sl + 0.25, 0.34, Lz), {
          p: [(sd * ex) / 2, (ey + HF) / 2, cz],
          r: [0, 0, -sd * al],
          c: PAL.plank,
          c2: TUIL,
          jit: 0.04
        });
        for (let i = 0; i < 6; i++) {
          const u = (i + 0.4) / 6.3,
            x = sd * ex * (1 - u),
            y = ey + (HF - ey) * u;
          b.add(K.box(0.85, 0.1, Lz + 0.05), {
            p: [x + sd * Math.sin(al) * 0.18, y + Math.cos(al) * 0.18, cz],
            r: [0, 0, -sd * al],
            c: i % 2 ? TUILL : TUIL,
            c2: i % 2 ? 0xe07c48 : TUILL,
            jit: 0.06
          });
        }
      }
      b.add(K.box(0.42, 0.42, Lz + 0.2), {
        p: [0, HF + 0.12, cz],
        r: [0, 0, PI / 4],
        c: dor ? OR : FER,
        c2: dor ? OR : FERL,
        ch: 's',
        jit: 0
      });
      for (const z of [cz - Lz / 2 - 0.05, cz + Lz / 2 + 0.05]) {
        b.add(K.cyl(0.05, 0.08, 0.9, 5), { p: [0, HF + 0.6, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.oct(0.16), { p: [0, HF + 1.15, z], s: [1, 1.5, 1], c: dor ? OR : LAIL, ch: 's', jit: 0 });
      }
    }

    {
      const y = 8.35,
        z = ZF + T / 2 + 0.06;
      plaque(b, ecu(1.95, 2.25), 0.16, { p: [0, y, z], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
      plaque(b, ecu(1.65, 1.95), 0.24, { p: [0, y + 0.02, z], c: ORANGED, c2: ORANGE, jit: 0.02 });
      b.add(K.box(0.8, 0.18, 0.12), { p: [0, y - 0.05, z + 0.16], c: dor ? OR : FERL, ch: 's', jit: 0 });
      b.add(K.box(0.36, 0.22, 0.12), { p: [0, y - 0.24, z + 0.16], c: dor ? OR : FERL, ch: 's', jit: 0 });
      b.add(K.box(0.6, 0.12, 0.12), { p: [0, y - 0.4, z + 0.16], c: dor ? OR : FERL, ch: 's', jit: 0 });
      b.add(K.cone(0.09, 0.32, 4), {
        p: [0.55, y - 0.05, z + 0.16],
        r: [0, 0, -PI / 2],
        c: dor ? OR : FERL,
        ch: 's',
        jit: 0
      });
      for (const sd of [1, -1]) {
        b.add(K.box(0.07, 1.1, 0.08), { p: [sd * 0.22, y + 0.35, z + 0.2], r: [0, 0, sd * 0.6], c: BOISL, jit: 0 });
        b.add(K.box(0.36, 0.2, 0.14), {
          p: [sd * 0.53, y + 0.78, z + 0.2],
          r: [0, 0, sd * 0.6],
          c: dor ? OR : PAL.steel,
          ch: 's',
          jit: 0
        });
      }
    }

    for (const sd of [1, -1]) {
      b.add(K.box(0.1, 0.1, 0.45), { p: [sd * 2.1, 2.55, ZF + T / 2 + 0.22], c: FER, jit: 0 });
      b.add(K.cyl(0.11, 0.06, 0.32, 6), { p: [sd * 2.1, 2.72, ZF + T / 2 + 0.42], c: FER, ch: 's', jit: 0 });
      fe.add(K.cone(0.12, 0.42, 5), {
        p: [sd * 2.1, 3.05, ZF + T / 2 + 0.42],
        c: BRAISE,
        c2: BRAISEL,
        ch: 'g',
        jit: 0
      });
    }
    {
      const x = WO + 0.05,
        z = ZF + 0.1;
      b.add(K.box(1.3, 0.09, 0.09), { p: [x + 0.6, 4.1, z], c: FER, ch: 's', jit: 0 });
      b.add(K.box(0.07, 0.6, 0.07), { p: [x + 0.25, 3.82, z], r: [0, 0, 0.75], c: FER, ch: 's', jit: 0 });
      for (const dx of [0.35, 1.05]) b.add(K.cyl(0.012, 0.012, 0.3, 3), { p: [x + dx, 3.92, z], c: FER, jit: 0 });
      b.add(K.box(0.95, 0.66, 0.07), { p: [x + 0.7, 3.45, z], c: BOISD, c2: BOIS, jit: 0.03 });
      b.add(K.box(1.02, 0.07, 0.1), { p: [x + 0.7, 3.8, z], c: dor ? OR : LAI, ch: 's', jit: 0 });
      for (const sz of [1, -1]) {
        b.add(K.box(0.42, 0.11, 0.05), { p: [x + 0.7, 3.47, z + sz * 0.05], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.2, 0.14, 0.05), { p: [x + 0.7, 3.34, z + sz * 0.05], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.34, 0.07, 0.05), { p: [x + 0.7, 3.24, z + sz * 0.05], c: OR, ch: 's', jit: 0 });
      }
    }

    const HC = gr ? 14.0 : 12.8,
      zc = ZB - T / 2 - 0.62;
    b.add(K.box(2.2, 1.1, 1.4), { p: [0, 0.55, zc], c: PIERDD, c2: PIERD, jit: 0.03 });
    b.add(K.box(2.0, HC - 1.6, 1.24, 0.82, 0.86), {
      p: [0, 1.1 + (HC - 1.6) / 2 - 0.5, zc],
      c: PIERD,
      c2: PIER,
      jit: 0.03
    });
    for (let i = 0; i < 4; i++)
      b.add(K.box(2.1 - i * 0.08, 0.14, 1.32 - i * 0.04), { p: [0, 2.6 + i * 2.2, zc], c: PIERL, jit: 0 });
    b.add(K.box(1.95, 0.4, 1.3), { p: [0, HC - 0.6, zc], c: PIERD, c2: PIERL, jit: 0 });
    b.add(K.box(1.3, 0.12, 0.72), { p: [0, HC - 0.36, zc], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0 });
    if (gr) {
      for (const ax of [1, -1])
        for (const az of [1, -1])
          b.add(K.box(0.3, 0.5, 0.3), { p: [ax * 0.82, HC - 0.15, zc + az * 0.5], c: PIERL, jit: 0 });
      b.add(K.box(1.95, 0.1, 1.3), { p: [0, HC + 0.12, zc], c: dor ? OR : FER, ch: 's', jit: 0 });
    }
    cerc(0, zc, 1.05);
    cerc(-0.7, zc, 0.7);
    cerc(0.7, zc, 0.7);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1,
        y = HC + 0.4 + i * 0.75,
        r = 0.18 + i * 0.12;
      fu.add(K.ico(0.32 + i * 0.1, 0), {
        p: [Math.sin(a) * r, y, zc + Math.cos(a) * r],
        r: [i, i * 2, 0],
        c: K.mix(0x8a8790, 0xe8e6ee, i / 6),
        jit: 0.05
      });
    }

    {
      const yE = HM - 0.35;
      for (const z of PZ) {
        d.add(K.box(2 * W + 0.2, 0.32, 0.3), { p: [0, yE, z], c: BOISD, c2: BOIS, jit: 0.03 });
        d.add(K.box(0.26, HF - yE - 0.3, 0.26), { p: [0, (yE + HF - 0.3) / 2, z], c: BOISD, c2: BOIS, jit: 0.03 });
        for (const sd of [1, -1]) {
          const x0 = sd * (W - 0.2),
            y0 = yE + 0.1,
            x1 = 0,
            y1 = HF - 0.45,
            ln = Math.hypot(x1 - x0, y1 - y0);
          d.add(K.box(ln, 0.26, 0.24), {
            p: [(x0 + x1) / 2, (y0 + y1) / 2, z],
            r: [0, 0, Math.atan2(y1 - y0, x1 - x0)],
            c: BOISD,
            c2: BOIS,
            jit: 0.03
          });
          d.add(K.box(1.9, 0.16, 0.16), { p: [sd * 0.85, yE + 0.95, z], r: [0, 0, -sd * 0.75], c: BOIS, jit: 0.03 });
          d.add(K.box(0.4, 0.3, 0.42, 1, 0.7), { p: [sd * (W - 0.15), yE - 0.3, z], r: [PI, 0, 0], c: PIERL, jit: 0 });
          d.add(K.box(1.1, 0.14, 0.14), { p: [sd * (W - 0.55), yE - 0.5, z], r: [0, 0, sd * 0.7], c: BOISD, jit: 0 });
        }
        d.add(K.box(0.24, 0.06, 0.34), { p: [0, yE - 0.18, z], c: FER, jit: 0 });
        for (const sd of [1, -1]) {
          d.add(K.cyl(0.18, 0.1, 0.22, 6), { p: [sd * PX, yE - 0.3, z], c: dor ? OR : FER, ch: 's', jit: 0 });
          d.add(K.cyl(0.15, 0.15, 0.03, 6), { p: [sd * PX, yE - 0.42, z], c: 0xfff2c4, ch: 'g', jit: 0 });
        }
      }
      for (const sd of [1, -1])
        for (const u of [0.33, 0.66]) {
          const x = sd * (W - 0.2) * (1 - u),
            y = yE + 0.1 + (HF - 0.45 - yE - 0.1) * u + 0.12;
          d.add(K.box(0.2, 0.2, ZI - ZJ), { p: [x, y, (ZI + ZJ) / 2], c: BOIS, jit: 0.03 });
        }
      d.add(K.box(0.26, 0.26, ZI - ZJ), { p: [0, HF - 0.45, (ZI + ZJ) / 2], c: BOISD, jit: 0.03 });
    }

    const HW = gr ? 3.0 : 2.2,
      zf = ZJ + 0.7;
    {
      d.add(K.box(HW + 0.3, 0.85, 1.4), { p: [0, Y0 + 0.42, zf], c: PIERDD, c2: PIERD, jit: 0.03 });
      d.add(K.box(HW + 0.45, 0.14, 1.55), { p: [0, Y0 + 0.9, zf], c: PIERL, jit: 0 });
      d.add(K.box(HW - 0.2, 0.14, 1.0), { p: [0, Y0 + 0.98, zf + 0.05], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0.05 });
      for (let i = 0; i < 9; i++)
        d.add(K.oct(0.1 + ((i * 7) % 3) * 0.03), {
          p: [-HW / 2 + 0.35 + ((i * 0.37) % 1) * (HW - 0.7), Y0 + 1.08, zf - 0.3 + ((i * 0.61) % 1) * 0.6],
          r: [i, i * 0.7, 0],
          c: 0x2a2320,
          jit: 0.05
        });
      for (let i = 0; i < (gr ? 5 : 3); i++) {
        const x = -HW / 2 + 0.5 + (i * (HW - 1.0)) / ((gr ? 5 : 3) - 1);
        fe.add(K.cone(0.22 - (i % 2) * 0.05, 0.75 - (i % 2) * 0.2, 5), {
          p: [x, Y0 + 1.42 - (i % 2) * 0.1, zf + 0.05],
          r: [0, i, 0],
          c: BRAISE,
          c2: BRAISEL,
          ch: 'g',
          jit: 0
        });
      }
      d.add(K.box(HW + 0.5, HM - 2.4, 1.5, 0.55, 0.55), {
        p: [0, (HM + 2.4) / 2, ZJ + 0.6],
        c: PIERD,
        c2: PIER,
        jit: 0.03
      });
      d.add(K.box(HW + 0.7, 0.3, 0.3), { p: [0, 2.45, zf + 0.62], c: BOISD, c2: BOIS, jit: 0.03 });
      for (let i = 0; i < 5; i++)
        d.add(K.box(0.04, 0.4, 0.04), { p: [-0.8 + i * 0.4, 2.15, zf + 0.72], c: FER, ch: 's', jit: 0 });
      for (let k = 0; k < (gr ? 3 : 2); k++)
        d.add(K.oct(0.16), { p: [-0.6 + k * 0.6, 2.82, zf + 0.79], c: K.EL[ELK[k * 2]].main, ch: 'g', jit: 0 });
      chaine(-HW / 2 - 0.1, zf + 0.2, HW / 2 + 0.1, zf + 0.2, 0.75);
    }
    {
      const z = -1.0;
      d.add(K.cyl(0.4, 0.46, 0.62, 8), { p: [0, Y0 + 0.31, z], c: PAL.barkD, c2: PAL.bark, jit: 0.04 });
      d.add(K.box(0.55, 0.22, 0.42, 0.75, 0.8), { p: [0, Y0 + 0.73, z], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.3, 0.2, 0.28), { p: [0, Y0 + 0.92, z], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.95, 0.22, 0.4), { p: [0.05, Y0 + 1.12, z], c: FERL, c2: PAL.steel, ch: 's', jit: 0 });
      d.add(K.cone(0.17, 0.55, 6), {
        p: [0.79, Y0 + 1.12, z],
        r: [0, 0, -PI / 2],
        c: FERL,
        c2: PAL.steel,
        ch: 's',
        jit: 0
      });
      d.add(K.box(0.42, 0.06, 0.1), { p: [-0.1, Y0 + 1.26, z + 0.05], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0 });
      d.add(K.box(0.24, 0.12, 0.13), { p: [0.25, Y0 + 1.3, z - 0.1], r: [0, 0.5, 0], c: PAL.steel, ch: 's', jit: 0 });
      d.add(K.cyl(0.03, 0.03, 0.5, 5), { p: [0.4, Y0 + 1.27, z + 0.08], r: [0, 0.5, PI / 2 - 0.1], c: BOISL, jit: 0 });
      for (let i = 0; i < 6; i++)
        d.add(K.oct(0.025), {
          p: [-0.2 + i * 0.09, Y0 + 1.4 + (i % 3) * 0.12, z + (i % 2) * 0.1],
          c: 0xffe08a,
          ch: 'g',
          jit: 0
        });
      cerc(0, z, 0.62);
      cerc(0.55, z, 0.4);
    }
    {
      const x = -HW / 2 - 0.95,
        z = zf + 0.1;
      d.add(K.box(0.16, 0.7, 0.16), { p: [x - 0.5, Y0 + 0.35, z], c: BOISD, jit: 0 });
      d.add(K.box(0.16, 0.7, 0.16), { p: [x + 0.5, Y0 + 0.35, z], c: BOISD, jit: 0 });
      d.add(K.box(1.3, 0.08, 0.75, 1, 1), { p: [x, Y0 + 0.74, z], c: BOIS, jit: 0.03 });
      d.add(K.box(1.15, 0.3, 0.62, 0.85, 0.85), { p: [x, Y0 + 0.92, z], c: 0x7a4a2c, c2: 0x9a6038, jit: 0.04 });
      d.add(K.cyl(0.05, 0.08, 0.6, 5), { p: [x + 0.85, Y0 + 0.86, z], r: [0, 0, -PI / 2], c: LAI, ch: 's', jit: 0 });
      so.add(K.box(1.3, 0.07, 0.75), { p: [x, Y0 + 1.1, z], c: BOIS, c2: BOISL, jit: 0.03 });
      so.add(K.box(0.07, 0.07, 0.6), { p: [x - 0.75, Y0 + 1.16, z], c: BOISD, jit: 0 });
      so.add(K.cyl(0.03, 0.03, 0.55, 4), { p: [x - 0.75, Y0 + 1.16, z], r: [PI / 2, 0, 0], c: BOISL, jit: 0 });
      cerc(x, z, 0.75);
    }
    {
      const x = HW / 2 + 0.9,
        z = zf + 0.05;
      d.add(K.box(0.85, 0.6, 1.2), { p: [x, Y0 + 0.3, z], c: BOISD, c2: BOIS, jit: 0.04 });
      d.add(K.box(0.7, 0.04, 1.05), { p: [x, Y0 + 0.55, z], c: 0x3fa9ff, c2: 0x8fd2ff, ch: 's', jit: 0 });
      for (const dz of [-0.45, 0.45]) d.add(K.box(0.9, 0.06, 0.06), { p: [x, Y0 + 0.45, z + dz], c: FER, jit: 0 });
      cerc(x, z, 0.75);
      d.add(K.box(1.4, 1.1, 0.06), { p: [x, 2.0, ZJ + 0.04], c: BOISD, c2: BOIS, jit: 0.03 });
      for (let i = 0; i < 4; i++) {
        const xx = x - 0.5 + i * 0.33;
        d.add(K.cyl(0.025, 0.025, 0.5, 4), { p: [xx, 1.9, ZJ + 0.12], c: BOISL, jit: 0 });
        d.add(K.box(i % 2 ? 0.08 : 0.2, i % 2 ? 0.3 : 0.1, 0.1), {
          p: [xx, 2.18, ZJ + 0.12],
          c: PAL.steel,
          ch: 's',
          jit: 0
        });
      }
    }
    if (gr) {
      const x = 2.05,
        z = -0.35;
      d.add(K.box(0.9, 0.12, 0.5), { p: [x, Y0 + 0.06, z], c: BOISD, jit: 0 });
      for (const dz of [-0.2, 0.2]) d.add(K.box(0.1, 0.75, 0.08), { p: [x, Y0 + 0.45, z + dz], c: BOIS, jit: 0 });
      d.add(K.cyl(0.42, 0.42, 0.16, 10), {
        p: [x, Y0 + 0.82, z],
        r: [PI / 2, 0, 0],
        c: 0xb8ad98,
        c2: 0xd8cdb6,
        jit: 0.04
      });
      d.add(K.cyl(0.03, 0.03, 0.6, 4), { p: [x, Y0 + 0.82, z], r: [PI / 2, 0, 0], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.45, 0.05, 0.05), { p: [x - 0.1, Y0 + 0.82, z + 0.32], r: [0, 0, -0.5], c: FER, ch: 's', jit: 0 });
      for (let i = 0; i < 5; i++)
        d.add(K.oct(0.02), {
          p: [x - 0.42 - i * 0.07, Y0 + 0.82 + (i % 2) * 0.08, z + 0.05],
          c: 0xffe08a,
          ch: 'g',
          jit: 0
        });
      cerc(x, z, 0.55);
    }

    for (const [w, sd, j] of QUI) {
      const x = sd * PX,
        z = PZ[j],
        yt = Y0 + 0.88;
      d.add(K.box(1.25, 0.14, 1.25), { p: [x, Y0 + 0.07, z], c: PIERDD, c2: PIERD, jit: 0.02 });
      d.add(K.cyl(0.46, 0.52, 0.18, 8, { a0: PI / 8 }), { p: [x, Y0 + 0.23, z], c: PIERD, c2: PIERL, jit: 0.02 });
      d.add(K.cyl(0.27, 0.33, 0.48, 8, { a0: PI / 8 }), {
        p: [x, Y0 + 0.56, z],
        c: vit ? 0x5a3424 : BOISD,
        c2: vit ? 0x8a5232 : BOIS,
        jit: 0.02
      });
      d.add(K.cyl(0.64, 0.4, 0.12, 10), {
        p: [x, yt - 0.06, z],
        c: vit ? 0x4a3024 : BOISD,
        c2: vit ? 0x7a4a30 : BOISL,
        jit: 0
      });
      d.add(K.torus(0.64, 0.03, 3, 14), { p: [x, yt, z], r: [PI / 2, 0, 0], c: TR, ch: TRch, jit: 0 });
      for (const r of [0.35, 0.79])
        d.add(K.torus(0.3 + r * 0.05, 0.025, 3, 10), { p: [x, Y0 + r, z], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
      d.add(K.box(0.07, 0.5, 0.07), { p: [x - sd * 0.8, Y0 + 0.25, z], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.05, 0.3, 0.64), { p: [x - sd * 0.82, Y0 + 0.55, z], r: [0, 0, sd * 0.55], c: TR, ch: 's', jit: 0 });
      if (vit) {
        d.add(K.cyl(0.6, 0.6, 0.95, 12, { open: true }), {
          p: [x, yt + 0.48, z],
          c: VERRE,
          c2: 0x183644,
          ch: 'x',
          jit: 0
        });
        d.add(K.torus(0.61, 0.035, 3, 14), { p: [x, yt + 0.96, z], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
        d.add(K.cyl(0.36, 0.62, 0.18, 12), { p: [x, yt + 1.05, z], c: TR, c2: dor ? 0xfff2c4 : LAIL, ch: 's', jit: 0 });
        d.add(K.oct(0.09), {
          p: [x, yt + 1.24, z],
          s: [1, 1.5, 1],
          c: dor ? 0xfff2c4 : OR,
          ch: dor ? 'g' : 's',
          jit: 0
        });
        for (let k = 0; k < 4; k++) {
          const a = PI / 4 + (k * PI) / 2;
          d.add(K.cyl(0.018, 0.018, 0.95, 4), {
            p: [x + Math.sin(a) * 0.61, yt + 0.48, z + Math.cos(a) * 0.61],
            c: TR,
            ch: 's',
            jit: 0
          });
        }
      }
      cerc(x, z, 0.75);
      cerc(x - sd * 0.8, z, 0.35);
      spots.push({ w, x, y: yt + 0.42, z, sd, plaque: [x - sd * 0.845, Y0 + 0.565, z, -sd * (PI / 2), 0.55] });
    }

    for (const sd of [1, -1]) {
      const x = sd * 3.1,
        z = ZI - 0.12;
      d.add(K.box(1.8, 0.1, 0.22), { p: [x, 0.95, z], c: BOIS, jit: 0.03 });
      d.add(K.box(1.8, 0.1, 0.18), { p: [x, 2.0, z], c: BOIS, jit: 0.03 });
      for (let i = 0; i < 5; i++) {
        const xx = x - 0.7 + i * 0.35;
        d.add(K.box(0.09, 0.6, 0.1), { p: [xx, 0.75, z - 0.02], c: BOISD, jit: 0.03 });
        d.add(K.box(0.05, 1.3, 0.06), { p: [xx, 1.65, z - 0.02], c: i % 2 ? FER : PAL.steel, ch: 's', jit: 0 });
      }
      chaine(x - 0.7, z - 0.1, x + 0.7, z - 0.1, 0.4);
      const cx = sd * 3.75,
        cz = ZJ + 0.5;
      d.add(K.box(0.9, 0.6, 0.65), { p: [cx, Y0 + 0.3, cz], c: OD(0), c2: OD(1), jit: 0.04 });
      d.add(K.box(0.7, 0.5, 0.55), {
        p: [cx + sd * 0.05, Y0 + 0.86, cz],
        r: [0, 0.2, 0],
        c: OD(0),
        c2: OD(1),
        jit: 0.04
      });
      d.add(K.box(0.92, 0.06, 0.67), { p: [cx, Y0 + 0.45, cz], c: FER, jit: 0 });
      d.add(K.box(0.3, 0.12, 0.02), { p: [cx, Y0 + 0.3, cz + 0.33], c: 0xffe08a, jit: 0 });
      cerc(cx, cz, 0.6);
      if (vit)
        for (let k = 0; k < 3; k++) {
          const el = ELK[sd > 0 ? k : 3 + k],
            E = K.EL[el],
            zz = PZ[k];
          d.add(K.cyl(0.42, 0.42, 0.08, 10), {
            p: [sd * (W - 0.05), 4.45 + DH, zz],
            r: [0, 0, PI / 2],
            c: E.dark,
            c2: E.main,
            jit: 0
          });
          d.add(K.torus(0.42, 0.045, 3, 12), {
            p: [sd * (W - 0.1), 4.45 + DH, zz],
            r: [0, PI / 2, 0],
            c: TR,
            ch: 's',
            jit: 0
          });
          d.add(K.oct(0.1), { p: [sd * (W - 0.12), 4.45 + DH, zz], c: E.glow, ch: 'g', jit: 0 });
          for (const r of [0.6, -0.6])
            d.add(K.box(0.06, 1.1, 0.06), {
              p: [sd * (W - 0.15), 4.45 + DH, zz],
              r: [r, 0, 0],
              c: PAL.steel,
              ch: 's',
              jit: 0
            });
        }
    }
    if (vit)
      for (const z of [1.6, -0.8]) {
        d.add(K.cyl(0.02, 0.02, HF - 5.6, 4), { p: [0, (HF + 5.6) / 2 - 0.4, z], c: FER, jit: 0 });
        d.add(K.torus(0.6, 0.05, 3, 10), { p: [0, 5.2, z], r: [PI / 2, 0, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
        for (let i = 0; i < 6; i++) {
          const a = (i * TAU) / 6;
          d.add(K.cyl(0.04, 0.04, 0.18, 4), {
            p: [Math.sin(a) * 0.6, 5.32, z + Math.cos(a) * 0.6],
            c: PAL.cream,
            jit: 0
          });
          d.add(K.oct(0.06), {
            p: [Math.sin(a) * 0.6, 5.5, z + Math.cos(a) * 0.6],
            s: [1, 1.6, 1],
            c: 0xffe08a,
            ch: 'g',
            jit: 0
          });
        }
      }

    {
      b.group({ p: [3.85, 0, ZF + T / 2 + 1.5], r: [0, -0.5, 0] }, b => {
        for (const sd of [1, -1])
          b.add(K.box(0.09, 1.7, 0.09), { p: [sd * 0.45, 0.82, -0.1], r: [-0.2, 0, sd * 0.08], c: BOIS, jit: 0 });
        b.add(K.box(0.09, 1.6, 0.09), { p: [0, 0.75, -0.45], r: [0.45, 0, 0], c: BOISD, jit: 0 });
        b.add(K.cyl(0.58, 0.58, 0.16, 12), {
          p: [0, 1.3, 0],
          r: [PI / 2 - 0.2, 0, 0],
          c: PAL.rope,
          c2: PAL.sand,
          jit: 0.03
        });
        [0.46, 0.32, 0.18].forEach((r, i) =>
          b.add(K.cyl(r, r, 0.17 + i * 0.01, 12), {
            p: [0, 1.3, 0],
            r: [PI / 2 - 0.2, 0, 0],
            c: i % 2 ? PAL.white : PAL.cloth,
            jit: 0
          })
        );
        b.add(K.cyl(0.07, 0.07, 0.2, 8), { p: [0, 1.3, 0], r: [PI / 2 - 0.2, 0, 0], c: OR, ch: 's', jit: 0 });
      });
      cerc(3.85, ZF + T / 2 + 1.45, 0.75);
      b.add(K.box(1.0, 0.75, 0.8), {
        p: [-3.7, 0.37, ZF + T / 2 + 1.3],
        r: [0, 0.15, 0],
        c: OD(0),
        c2: OD(1),
        jit: 0.04
      });
      b.add(K.box(0.75, 0.6, 0.6), {
        p: [-3.65, 1.05, ZF + T / 2 + 1.25],
        r: [0, -0.2, 0],
        c: OD(0),
        c2: OD(1),
        jit: 0.04
      });
      b.add(K.box(0.3, 0.14, 0.02), { p: [-3.7, 0.4, ZF + T / 2 + 1.72], c: 0xffe08a, jit: 0 });
      b.add(K.cyl(0.36, 0.32, 0.85, 9), { p: [-4.6, 0.43, ZF + T / 2 + 0.75], c: BOIS, c2: BOISL, jit: 0.04 });
      b.add(K.torus(0.35, 0.03, 3, 10), { p: [-4.6, 0.65, ZF + T / 2 + 0.75], r: [PI / 2, 0, 0], c: FER, jit: 0 });
      cerc(-3.7, ZF + T / 2 + 1.3, 0.75);
      cerc(-4.6, ZF + T / 2 + 0.75, 0.45);
    }

    const banniere = (x, c, c2, h) => {
      const y = 5.6 + DH * 0.5;
      b.add(K.box(0.85, 0.07, 0.07), { p: [x, y + 0.05, ZF + T / 2 + 0.1], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.box(0.7, h, 0.04), { p: [x, y - h / 2, ZF + T / 2 + 0.08], c: c2, c2: c, jit: 0.02 });
      b.add(
        K.prism(
          [
            [-0.35, 0],
            [0.35, 0],
            [0.35, -0.45],
            [0, -0.22],
            [-0.35, -0.45]
          ],
          0.04
        ),
        {
          p: [x, y - h, ZF + T / 2 + 0.06],
          r: [PI / 2, 0, 0],
          s: [1, 1, -1],
          c: c2,
          jit: 0
        }
      );
      b.add(K.oct(0.1), {
        p: [x, y - h * 0.4, ZF + T / 2 + 0.12],
        c: dor ? OR : 0xffe08a,
        ch: dor ? 's' : 'm',
        jit: 0
      });
    };
    if (dor) ELK.forEach((el, i) => banniere((i < 3 ? -1 : 1) * (2.55 + (i % 3)), K.EL[el].main, K.EL[el].dark, 1.9));
    else if (vit) for (const sd of [1, -1]) banniere(sd * 3.6, ORANGE, ORANGED, 2.2);

    if (gr) {
      const x0 = WO,
        x1 = 6.95,
        z0 = -4.15,
        z1 = -1.75;
      for (const z of [z0, (z0 + z1) / 2, z1]) {
        b.add(K.box(0.22, 2.7, 0.22), { p: [x1 - 0.12, 1.35, z], c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.3, 0.2, 0.3), { p: [x1 - 0.12, 0.1, z], c: PIERD, jit: 0 });
        cerc(x1 - 0.12, z, 0.3);
      }
      b.add(K.box(0.2, 0.2, z1 - z0 + 0.3), { p: [x1 - 0.12, 2.72, (z0 + z1) / 2], c: BOISD, jit: 0 });
      const al = Math.atan2(4.6 - 2.8, x1 - x0),
        sl = Math.hypot(x1 - x0 + 0.3, 4.6 - 2.8);
      b.add(K.box(sl, 0.2, z1 - z0 + 0.5), {
        p: [(x0 + x1) / 2 + 0.05, 3.72, (z0 + z1) / 2],
        r: [0, 0, -al],
        c: PAL.plank,
        c2: TUIL,
        jit: 0.05
      });
      for (let i = 0; i < 3; i++)
        b.add(K.box(0.65, 0.08, z1 - z0 + 0.55), {
          p: [x0 + 0.5 + i * 0.7, 4.38 - i * 0.48, (z0 + z1) / 2],
          r: [0, 0, -al],
          c: i % 2 ? TUILL : TUIL,
          jit: 0.05
        });
      b.add(K.box(1.3, 1.1, 1.2), { p: [6.2, 0.55, -3.45], c: PIERDD, c2: PIERD, jit: 0.03 });
      b.add(K.cyl(0.55, 0.65, 0.5, 8), { p: [6.2, 1.35, -3.45], c: PIERD, c2: PIER, jit: 0.03 });
      b.add(K.box(0.6, 0.45, 0.06), { p: [6.2, 0.6, -2.84], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0 });
      b.add(K.cyl(0.22, 0.26, 3.6, 6), { p: [6.2, 3.3, -3.45], c: PIERD, c2: PIER, jit: 0.03 });
      b.add(K.cyl(0.3, 0.3, 0.2, 6), { p: [6.2, 5.2, -3.45], c: FER, ch: 's', jit: 0 });
      cerc(6.2, -3.45, 0.8);
      for (let i = 0; i < 7; i++)
        b.add(K.rock(0.28, 30 + i, 0, 0.3), {
          p: [6.4 + (i % 3) * 0.22 - 0.2, 0.2 + Math.floor(i / 3) * 0.2, -2.3 + (i % 2) * 0.3],
          c: 0x2e2a2a,
          jit: 0.05
        });
      for (let i = 0; i < 6; i++)
        b.add(K.cyl(0.11, 0.11, 1.0, 6), {
          p: [5.85 + (i % 3) * 0.24, 0.13 + Math.floor(i / 3) * 0.2, -1.95],
          r: [0, 0, PI / 2 + 0.02 * i],
          s: [1, 1, 1],
          c: PAL.bark,
          c2: PAL.woodL,
          jit: 0.05
        });
      cerc(6.3, -2.15, 0.7);
    }

    if (L >= 4) {
      const x = -6.1,
        z = 3.3,
        w = 2.4,
        H1 = 12.4;
      b.add(K.box(w + 0.3, 1.2, w + 0.3), { p: [x, 0.6, z], c: PIERDD, c2: PIERD, jit: 0.03 });
      b.add(K.box(w, H1, w, 0.94, 0.94), { p: [x, H1 / 2, z], c: PIERD, c2: PIER, jit: 0.025 });
      for (const y of [4.0, 8.2]) b.add(K.box(w + 0.1, 0.16, w + 0.1), { p: [x, y, z], c: PIERL, jit: 0 });
      for (const [fx, fz] of [
        [0, 1],
        [-1, 0],
        [0, -1]
      ])
        for (const y of [2.6, 6.2, 10.2]) {
          b.add(K.box(fz ? 0.16 : 0.08, 0.85, fz ? 0.08 : 0.16), {
            p: [x + fx * (w / 2 - 0.05), y, z + fz * (w / 2 - 0.05)],
            c: y > 10 ? VITRE : 0x2a2320,
            ch: y > 10 ? 'g' : 'm',
            jit: 0
          });
        }
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 3; k++) {
          const a = (i * PI) / 2,
            u = (k - 1) * 0.85;
          b.add(K.box(0.24, 0.45, 0.3, 1, 0.5), {
            p: [
              x + Math.sin(a) * (w / 2 + 0.05) + Math.cos(a) * u,
              H1 - 0.05,
              z + Math.cos(a) * (w / 2 + 0.05) - Math.sin(a) * u
            ],
            r: [PI, a, 0],
            c: PIERL,
            jit: 0
          });
        }
      b.add(K.box(w + 0.8, 0.55, w + 0.8), { p: [x, H1 + 0.45, z], c: PIERD, c2: PIER, jit: 0.02 });
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < 2; k++) {
          const a = (i * PI) / 2,
            u = k ? 0.75 : -0.75;
          b.add(K.box(0.6, 0.7, 0.3), {
            p: [
              x + Math.sin(a) * (w / 2 + 0.25) + Math.cos(a) * u,
              H1 + 1.05,
              z + Math.cos(a) * (w / 2 + 0.25) - Math.sin(a) * u
            ],
            r: [0, a, 0],
            c: PIERD,
            c2: PIERL,
            jit: 0.03
          });
        }
      for (const ax of [1, -1])
        for (const az of [1, -1])
          b.add(K.box(0.16, 1.7, 0.16), { p: [x + ax * 0.75, H1 + 1.55, z + az * 0.75], c: BOISD, jit: 0 });
      b.add(K.cone(1.7, 2.3, 4), { p: [x, H1 + 3.55, z], r: [0, PI / 4, 0], c: TUIL, c2: TUILL, jit: 0.04 });
      b.add(K.cyl(0.03, 0.04, 2.2, 4), { p: [x, H1 + 5.6, z], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.oct(0.14), { p: [x, H1 + 6.75, z], s: [1, 1.5, 1], c: dor ? OR : LAIL, ch: 's', jit: 0 });
      b.add(
        K.prism(
          [
            [0, 0],
            [1.3, -0.12],
            [1.05, 0.35],
            [1.3, 0.8],
            [0, 0.7]
          ],
          0.04
        ),
        {
          p: [x + 0.04, H1 + 5.9, z],
          r: [PI / 2, 0, 0],
          s: [1, 1, -1],
          c: dor ? OR : ORANGED,
          c2: dor ? 0xfff2c4 : ORANGE,
          ch: dor ? 's' : 'm',
          jit: 0
        }
      );
      if (dor) b.add(K.box(0.5, 0.18, 0.12, 0.6, 1), { p: [x, H1 + 4.75, z], c: OR, ch: 's', jit: 0 });
      for (const ax of [1, -1]) for (const az of [1, -1]) cerc(x + ax * 0.55, z + az * 0.55, 0.85);
    }

    if (L >= 5) {
      for (const sd of [1, -1]) {
        for (let i = 0; i < 8; i++) {
          const z = ZB + 0.1 + i * ((ZF - ZB) / 7);
          if (sd < 0 && L >= 4 && z > 1.9) continue;
          b.add(K.box(0.42, 0.75, 0.62), { p: [sd * (WO - 0.2), HM + 0.35, z], c: PIERD, c2: PIERL, jit: 0.03 });
        }
        b.add(K.box(0.42, 0.25, ZF - ZB + T), { p: [sd * (WO - 0.2), HM + 0.05, (ZF + ZB) / 2], c: PIERD, jit: 0 });
      }
      const z = ZF + T / 2;
      for (let i = 0; i < 5; i++)
        b.add(K.box(0.24, 0.55, 0.6, 1, 0.4), {
          p: [-1.6 + i * 0.8, 5.2 + DH, z + 0.25],
          r: [PI, 0, 0],
          c: PIERL,
          jit: 0
        });
      b.add(K.box(4.0, 0.9, 0.7), { p: [0, 5.95 + DH, z + 0.35], c: PIERD, c2: PIER, jit: 0.02 });
      for (let i = 0; i < 4; i++)
        b.add(K.box(0.6, 0.6, 0.72), { p: [-1.5 + i * 1.0, 6.7 + DH, z + 0.35], c: PIERD, c2: PIERL, jit: 0.03 });
      for (let i = 0; i < 3; i++)
        b.add(K.box(0.12, 0.45, 0.04), { p: [-1.0 + i * 1.0, 5.95 + DH, z + 0.71], c: 0x2a2320, jit: 0 });
      {
        const x = WO - 0.15,
          zz = ZF + T / 2 - 0.15;
        b.add(K.cone(0.8, 1.2, 8), { p: [x, 4.6 + DH, zz], r: [PI, 0, 0], c: PIERD, c2: PIERL, jit: 0.03 });
        b.add(K.cyl(0.8, 0.8, 2.4, 8), { p: [x, 6.4 + DH, zz], c: PIERD, c2: PIER, jit: 0.03 });
        b.add(K.cyl(0.9, 0.9, 0.18, 8), { p: [x, 7.65 + DH, zz], c: dor ? OR : PIERL, ch: dor ? 's' : 'm', jit: 0 });
        b.add(K.box(0.1, 0.6, 0.06), {
          p: [x + 0.55, 6.5 + DH, zz + 0.55],
          r: [0, PI / 4, 0],
          c: VITRE,
          ch: 'g',
          jit: 0
        });
        b.add(K.cone(1.0, 2.1, 8), { p: [x, 8.8 + DH, zz], c: TUIL, c2: TUILL, jit: 0.04 });
        b.add(K.oct(0.12), { p: [x, 9.95 + DH, zz], s: [1, 1.5, 1], c: dor ? OR : LAIL, ch: 's', jit: 0 });
      }
      for (const sd of [1, -1]) {
        const x = sd * 2.55,
          zz = ZF + T / 2 + 1.25;
        b.add(K.cyl(0.08, 0.14, 1.0, 5), { p: [x, 0.5, zz], c: FER, ch: 's', jit: 0 });
        b.add(K.cyl(0.38, 0.2, 0.3, 8), {
          p: [x, 1.12, zz],
          c: dor ? OR : FER,
          c2: dor ? 0xfff2c4 : FERL,
          ch: 's',
          jit: 0
        });
        b.add(K.cyl(0.32, 0.32, 0.05, 8), { p: [x, 1.27, zz], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0 });
        fe.add(K.cone(0.24, 0.6, 5), { p: [x, 1.55, zz], c: BRAISE, c2: BRAISEL, ch: 'g', jit: 0 });
        cerc(x, zz, 0.42);
      }
    }

    if (dor)
      for (const sd of [1, -1]) {
        const x = sd * 4.45,
          z = ZF + T / 2 + 1.4;
        b.add(K.box(0.9, 0.8, 0.9), { p: [x, 0.4, z], c: PIERD, c2: PIERL, jit: 0.02 });
        b.add(K.box(0.95, 0.1, 0.95), { p: [x, 0.83, z], c: OR, ch: 's', jit: 0 });
        b.group({ p: [x, 0.88, z], r: [0, sd * 0.35, 0] }, b => {
          for (const k of [1, -1])
            b.add(K.box(0.16, 0.7, 0.2), { p: [k * 0.12, 0.35, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.5, 0.65, 0.3, 0.85, 0.85), { p: [0, 1.02, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.sph(0.15, 8, 6), { p: [0, 1.5, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.cone(0.05, 0.3, 4), { p: [0, 1.75, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.box(0.08, 1.5, 0.08), { p: [-sd * 0.32, 1.0, 0.18], c: OR, ch: 's', jit: 0 });
          b.add(K.cone(0.07, 0.3, 4), { p: [-sd * 0.32, 1.9, 0.18], c: 0xfff2c4, ch: 'g', jit: 0 });
          plaque(b, ecu(0.45, 0.6), 0.06, { p: [sd * 0.3, 1.0, 0.2], c: ORD, c2: OR, ch: 's', jit: 0 });
        });
        cerc(x, z, 0.62);
      }

    const D = ZF + T / 2;
    return {
      parts: [
        { name: 'body', b },
        { name: 'dedans', b: d, parent: 'body' },
        {
          name: 'feu',
          b: fe,
          parent: 'body',
          pivot: [0, Y0 + 1.0, zf],
          anim: [{ k: 'scl', axis: 'y', amp: 0.12, sp: 11 }]
        },
        {
          name: 'soufflet',
          b: so,
          parent: 'body',
          pivot: [-HW / 2 - 0.95 + 0.65, Y0 + 1.1, zf + 0.1],
          anim: [{ k: 'rot', axis: 'z', amp: 0.09, sp: 2.2 }]
        },
        {
          name: 'fumee',
          b: fu,
          parent: 'body',
          pivot: [0, HC, zc],
          anim: [
            { k: 'rot', axis: 'y', spin: true, sp: 0.35 },
            { k: 'scl', axis: 'y', amp: 0.08, sp: 0.9 }
          ]
        }
      ],
      bake: { ground: 0.12, groundH: 0.6 },
      spots,
      col,
      porte: [0, D + 2.0],
      forge: [0, Y0 + 1.3, zf + 0.2],
      lab: [0, L >= 4 ? 17.6 : 14.2, ZF],
      rad: 8.7
    };
  };
  const OD = k => (k ? 0x7a8452 : 0x56603f);
  MODELS['vil.armes'] = arsenal;

  MODELS['arm.housse'] = () => {
    const b = K.make(642);
    b.add(K.ico(0.5, 1), { p: [0, 0, 0], s: [1.2, 0.5, 0.52], c: 0x45365e, c2: 0x7d6c9e, jit: 0.07 });
    for (const x of [-0.3, 0.3])
      b.add(K.torus(0.3, 0.02, 3, 8), { p: [x, 0, 0], r: [0, PI / 2, 0], c: 0xa88a2c, c2: 0xd9b84a, ch: 's', jit: 0 });
    return { parts: [{ name: 'body', b }], bake: {} };
  };

  MODELS['arm.expo'] = ctx => {
    const S0 = 0x010203,
      a = String(ctx.a || 'pistolet'),
      f = MODELS['vm.' + a] || MODELS['vm.pistolet'],
      rec = f({ el: ctx.el, H: { sleeve: S0, sleeveD: S0, glove: S0, gloveD: S0 } });
    for (const pt of rec.parts) {
      const it = pt.b.items;
      for (let i = it.length - 1; i >= 0; i--) {
        const o = it[i].o;
        if (o.c === S0 || o.c2 === S0 || o.nophoto) it.splice(i, 1);
      }
    }
    return rec;
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const MARB = 0xeee8dc,
    MARBL = 0xfbf8f1,
    MARBD = 0xd3cab9,
    MARBDD = 0xa9a092,
    STUC = 0xead7b2,
    STUCD = 0xcdb68e,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    ARDO = 0x56657a,
    ARDOL = 0x7a8ba2,
    VERT = 0x4f9c8c,
    VERTL = 0x86c9b6,
    ROUGE = 0x7a2629,
    ROUGEL = 0x9c3634,
    VELOURS = 0x8e1f2a,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    FER = PAL.iron,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    VERRE = 0x0c1a22,
    VITRE = 0xffd58a,
    CIEL = 0xd8ecff,
    EAU = 0x3f8fd0,
    BUIS = 0x3f7d3a,
    BUISL = 0x5c9c48;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const FY = 0.75,
    W = 4.6,
    T = 0.6,
    WC = W + T / 2,
    WO = W + T,
    ZF = 4.6,
    ZI = ZF - T / 2,
    ZO = ZF + T / 2,
    ZB = -6.0,
    ZJ = ZB + T / 2,
    ZBO = ZB - T / 2,
    HM = 6.4,
    YC = FY + HM,
    PW = 5.45,
    PZ0 = -6.5,
    PZ1 = 6.7,
    SW = 2.6,
    ZS = PZ1 + 2.0,
    DP = 1.3,
    DH = 4.3,
    ZC = 6.05,
    ZD = -1.0,
    RD = 3.3,
    DRH = 4.1,
    HP = 2.0;
  const VX = 3.6,
    VZ = [3.1, 1.3, -0.5, -2.3],
    GAU = ['feu', 'bois', 'elec', 'relique'],
    DRO = ['eau', 'terre', 'vent', 'sceau'],
    NX = [-4.0, -2.4, -0.8, 0.8, 2.4, 4.0],
    EZ = -5.05,
    EY = FY + 1.6,
    PIECES = [];
  for (const sd of [-1, 1])
    VZ.forEach((z, j) =>
      PIECES.push({
        k: (sd < 0 ? GAU : DRO)[j],
        x: sd * VX,
        y: FY + 0.96,
        z,
        ry: -sd * (PI / 2),
        plaque: [sd * (VX - 0.56), FY + 0.66, z, -sd * (PI / 2), 0.62],
        a: [[sd * (VX - 1.45), z]]
      })
    );
  PIECES.push({
    k: 'couronne',
    x: 0,
    y: FY + 1.2,
    z: ZD,
    ry: 0,
    plaque: [0, FY + 0.97, ZD + 1.26, 0, 0.6],
    a: [
      [0, ZD + 2.1],
      [0, ZD - 2.1]
    ]
  });
  NX.forEach((x, i) =>
    PIECES.push({ et: i, x, y: EY, z: EZ, ry: 0, plaque: [x, FY + 0.93, EZ + 0.33, 0, 0.55], a: [[x, -3.85]] })
  );
  const PCOL = {
    feu: K.EL.feu.main,
    eau: K.EL.eau.main,
    bois: K.EL.bois.main,
    terre: K.EL.terre.main,
    elec: K.EL.elec.main,
    vent: K.EL.vent.main,
    relique: 0xffcf5a,
    couronne: 0xffe08a,
    sceau: 0xff9d5c
  };
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), {
        p: [0, 0, -th / 2],
        r: [PI / 2, 0, 0],
        s: [1, 1, -1],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit
      })
    );
  const pan = (b, p, w, h, o) =>
    b.group({ p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(
        K.face([
          [-w / 2, -h / 2, 0],
          [w / 2, -h / 2, 0],
          [w / 2, h / 2, 0],
          [-w / 2, h / 2, 0]
        ]),
        { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0 : o.jit }
      )
    );
  const dalle = (b, x0, x1, z0, z1, y, c, jit) =>
    b.add(
      K.face([
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0]
      ]),
      { c, jit: jit || 0 }
    );
  const cintre = (r, y0, n) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const t = PI - (PI * i) / n;
      P.push([r * Math.cos(t), y0 + r * Math.sin(t)]);
    }
    return P;
  };
  const baie = (w, hs, n) => [[w / 2, 0], ...cintre(w / 2, hs, n).reverse(), [-w / 2, 0]];
  const etoile = (r1, r0, n) => {
    const S = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i * PI) / n,
        r = i % 2 ? r0 : r1;
      S.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
    return S;
  };
  const colonne = (b, x, y, z, h, r, o) => {
    b.add(K.box(r * 2.6, 0.16, r * 2.6), { p: [x, y + 0.08, z], c: MARBD, jit: 0 });
    b.add(K.cyl(r * 1.12, r * 1.18, 0.1, 10), { p: [x, y + 0.21, z], c: MARB, jit: 0 });
    b.add(K.cyl(r * 0.9, r, h - 0.62, 10), { p: [x, y + 0.24 + (h - 0.62) / 2, z], c: MARBD, c2: MARBL, jit: 0.015 });
    b.add(K.box(r * 2.5, 0.12, r * 2.0), { p: [x, y + h - 0.32, z], c: o.cap, c2: o.cap2, ch: o.ch, jit: 0 });
    for (const sd of [1, -1])
      b.add(K.cyl(0.11, 0.11, r * 2.0, 6), {
        p: [x + sd * r * 1.15, y + h - 0.42, z],
        r: [PI / 2, 0, 0],
        c: o.cap,
        c2: o.cap2,
        ch: o.ch,
        jit: 0
      });
    b.add(K.box(r * 2.7, 0.14, r * 2.7), { p: [x, y + h - 0.07, z], c: MARB, c2: MARBL, jit: 0 });
  };
  const figure = (b, x, y, z, ry, c, c2, ch, br) =>
    b.group({ p: [x, y, z], r: [0, ry, 0] }, b => {
      b.add(K.lathe([[0.3, 0], [0.27, 0.5], [0.19, 0.95], [0.16, 1.05]], 8), { c, c2, ch, jit: 0 });
      b.add(K.box(0.36, 0.42, 0.22, 0.85, 0.85), { p: [0, 1.25, 0], c, c2, ch, jit: 0 });
      b.add(K.ico(0.12, 0), { p: [0, 1.58, 0], c: c2, ch, jit: 0 });
      b.add(K.box(0.09, 0.5, 0.09), { p: [0.24, br ? 1.6 : 1.12, 0.03], r: [0, 0, br ? -0.35 : 0.12], c, c2, ch, jit: 0 });
      b.add(K.box(0.09, 0.48, 0.09), { p: [-0.23, 1.12, 0.05], r: [0.3, 0, -0.12], c, c2, ch, jit: 0 });
      if (br) b.add(K.torus(0.11, 0.025, 3, 8), { p: [0.33, 1.9, 0.03], c: c2, ch, jit: 0 });
    });
  const lion = (b, x, y, z, c, c2, ch) =>
    b.group({ p: [x, y, z], r: [0, 0, 0] }, b => {
      b.add(K.box(0.5, 0.36, 1.05, 0.85, 0.9), { p: [0, 0.22, -0.1], c, c2, ch, jit: 0 });
      b.add(K.ico(0.3, 1), { p: [0, 0.48, 0.32], s: [1.1, 1.05, 0.95], c, c2, ch, jit: 0 });
      b.add(K.box(0.26, 0.24, 0.3, 0.9, 0.8), { p: [0, 0.48, 0.55], c: c2, ch, jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.13, 0.1, 0.42), { p: [sd * 0.16, 0.05, 0.5], c, c2, ch, jit: 0 });
      b.add(K.tube([[0, 0.25, -0.62], [0.15, 0.12, -0.75], [0.25, 0.06, -0.55]], [0.05, 0.04, 0.03], 4), { c, ch, jit: 0 });
    });

  const musee = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(611),
      d = K.make(612),
      je = K.make(613),
      col = [],
      marb = L >= 2,
      dor = L >= 6,
      YP = marb ? YC + 0.6 : YC + 0.1,
      WL = marb ? MARBD : STUCD,
      WL2 = marb ? MARB : STUC,
      TR = dor ? OR : LAI,
      TR2 = dor ? 0xfff2c4 : LAIL,
      CAP = dor ? OR : MARB,
      CAP2 = dor ? 0xfff2c4 : MARBL,
      CAPch = dor ? 's' : 'm',
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    b.add(K.box(2 * PW, FY, PZ1 - PZ0), { p: [0, FY / 2, (PZ1 + PZ0) / 2], c: MARBDD, c2: marb ? MARBD : 0xb9ab92, jit: 0.02 });
    b.add(K.box(2 * PW + 0.12, 0.1, PZ1 - PZ0 + 0.12), {
      p: [0, FY - 0.05, (PZ1 + PZ0) / 2],
      c: marb ? MARB : STUC,
      jit: 0
    });
    b.add(K.box(2 * PW + 0.16, 0.16, PZ1 - PZ0 + 0.16), { p: [0, 0.08, (PZ1 + PZ0) / 2], c: MARBDD, jit: 0 });
    for (let k = 0; k < 4; k++) {
      const h = FY - 0.15 * (k + 1);
      b.add(K.box(2 * SW, h, 0.5), { p: [0, h / 2, PZ1 + 0.25 + k * 0.5], c: MARBD, c2: marb ? MARBL : MARB, jit: 0.02 });
    }
    for (const sd of [1, -1]) {
      b.add(K.box(0.5, FY + 0.12, ZS - PZ1 - 0.6), {
        p: [sd * (SW + 0.25), (FY + 0.12) / 2, PZ1 + (ZS - PZ1 - 0.6) / 2],
        c: MARBD,
        c2: marb ? MARB : STUC,
        jit: 0.02
      });
      b.add(K.box(0.8, 0.95, 0.8), { p: [sd * (SW + 0.35), 0.475, ZS - 0.4], c: MARBD, c2: marb ? MARBL : STUC, jit: 0.02 });
      b.add(K.box(0.9, 0.1, 0.9), { p: [sd * (SW + 0.35), 0.98, ZS - 0.4], c: marb ? MARB : STUCD, jit: 0 });
      chaine(sd * (SW + 0.25), PZ1 + 0.1, sd * (SW + 0.25), ZS - 0.8, 0.3);
      cerc(sd * (SW + 0.35), ZS - 0.4, 0.55);
    }

    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZO - ZBO), { p: [sd * WC, FY + HM / 2, (ZO + ZBO) / 2], c: WL, c2: WL2, jit: 0.02 });
      b.add(K.box(T + 0.16, 0.7, ZO - ZBO + 0.16), { p: [sd * WC, FY + 0.35, (ZO + ZBO) / 2], c: MARBDD, c2: MARBD, jit: 0.02 });
      b.add(K.box(T + 0.36, 0.34, ZO - ZBO + 0.36), {
        p: [sd * WC, YC - 0.12, (ZO + ZBO) / 2],
        c: dor ? ORD : MARBD,
        c2: dor ? OR : MARBL,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      b.add(K.box(T + 0.1, 0.12, ZO - ZBO + 0.1), { p: [sd * WC, YC - 0.75, (ZO + ZBO) / 2], c: WL2, jit: 0 });
      for (const z of [3.9, 1.5, -0.9, -3.3, -5.6]) {
        if (L >= 3 && z > -3.9 && z < 3.3) continue;
        if (marb) {
          b.add(K.box(0.14, HM - 1.3, 0.55), { p: [sd * (WO + 0.07), FY + 0.7 + (HM - 1.3) / 2, z], c: MARBD, c2: MARBL, jit: 0 });
          b.add(K.box(0.2, 0.25, 0.7), { p: [sd * (WO + 0.1), YC - 0.95, z], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
        }
      }
      for (const z of [2.7, 0.3, -2.1, -4.5]) {
        if (L >= 3 && z > -3.9 && z < 3.3) continue;
        plaque(b, baie(1.0, 1.7, 6), 0.1, {
          p: [sd * (WO + 0.02), FY + 1.9, z],
          ry: PI / 2,
          c: marb ? MARBDD : 0x6e5a40,
          c2: marb ? MARBD : 0x8a7454,
          jit: 0
        });
        if (!marb)
          for (const k of [1, -1])
            b.add(K.box(0.06, 2.0, 0.5), { p: [sd * (WO + 0.05), FY + 2.95, z + k * 0.78], c: 0x4f7a5a, c2: 0x6f9a70, jit: 0 });
      }
      chaine(sd * WC, ZBO + 0.1, sd * WC, ZO - 0.1, 0.5);
      b.add(K.box(WO - DP, HM, T), { p: [sd * (DP + (WO - DP) / 2), FY + HM / 2, ZF], c: WL, c2: WL2, jit: 0.02 });
      b.add(K.box(WO - DP + 0.08, 0.7, T + 0.16), { p: [sd * (DP + (WO - DP) / 2 + 0.04), FY + 0.35, ZF], c: MARBDD, c2: MARBD, jit: 0.02 });
      chaine(sd * (DP + 0.5), ZF, sd * WO, ZF, 0.5);
    }
    b.add(K.box(2 * WO, HM, T), { p: [0, FY + HM / 2, ZB], c: WL, c2: WL2, jit: 0.02 });
    b.add(K.box(2 * WO + 0.16, 0.7, T + 0.16), { p: [0, FY + 0.35, ZB], c: MARBDD, c2: MARBD, jit: 0.02 });
    b.add(K.box(2 * WO + 0.36, 0.34, T + 0.36), {
      p: [0, YC - 0.12, ZB],
      c: dor ? ORD : MARBD,
      c2: dor ? OR : MARBL,
      ch: dor ? 's' : 'm',
      jit: 0
    });
    chaine(-WC, ZB, WC, ZB, 0.5);
    {
      const zf = ZO + 0.04;
      b.add(K.box(2 * DP, HM - DH, T), { p: [0, FY + DH + (HM - DH) / 2, ZF], c: WL, c2: WL2, jit: 0.02 });
      pan(b, [0, FY + DH + 0.55, zf + 0.01], 2 * DP - 0.3, 0.8, { c: VITRE, c2: 0xfff0c8, ch: 'g' });
      for (let i = 1; i < 5; i++) b.add(K.box(0.05, 0.8, 0.05), { p: [-DP + 0.15 + i * ((2 * DP - 0.3) / 5), FY + DH + 0.55, zf + 0.03], c: dor ? OR : FER, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.28, DH + 1.1, 0.16), { p: [sd * (DP + 0.14), FY + (DH + 1.1) / 2, zf], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * DP + 0.56, 0.24, 0.18), { p: [0, FY + DH + 1.12, zf], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * DP + 0.9, 0.18, 0.4), { p: [0, FY + DH + 1.33, zf + 0.12], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      if (marb)
        plaque(
          b,
          [
            [-DP - 0.45, 0],
            [DP + 0.45, 0],
            [0, 0.6]
          ],
          0.3,
          { p: [0, FY + DH + 1.42, zf + 0.1], c: MARB, c2: MARBL, jit: 0 }
        );
      for (const sd of [1, -1]) b.add(K.box(0.1, DH, T), { p: [sd * (DP - 0.05), FY + DH / 2, ZF], c: MARBD, jit: 0 });
    }
    for (const sd of [1, -1]) {
      const x = sd * (DP + DP / 2 + 0.02),
        z = ZI - 0.08,
        c = marb ? (dor ? ORD : 0x6e4a26) : BOISD,
        c2 = marb ? (dor ? OR : LAI) : BOIS;
      d.add(K.box(DP - 0.04, DH - 0.06, 0.1), { p: [x, FY + DH / 2, z], c, c2, ch: marb ? 's' : 'm', jit: 0.02 });
      for (const y of [1.2, 2.6]) d.add(K.box(DP - 0.36, 1.0, 0.04), { p: [x, FY + y, z - 0.06], c: c2, ch: marb ? 's' : 'm', jit: 0 });
      d.add(K.torus(0.1, 0.025, 3, 8), { p: [x - sd * 0.4, FY + 1.9, z - 0.08], c: TR, ch: 's', jit: 0 });
    }

    const zt = marb ? ZC + 0.45 : ZO + 0.45,
      zb = L >= 4 ? ZF - 0.3 : ZBO - 0.35,
      ex = WO + 0.4,
      al = Math.atan2(HP, ex),
      sl = Math.hypot(ex, HP);
    for (const sd of [1, -1]) {
      b.add(K.box(sl + 0.2, 0.26, zt - zb), {
        p: [(sd * ex) / 2, YP + HP / 2, (zt + zb) / 2],
        r: [0, 0, -sd * al],
        c: marb ? ARDO : TUIL,
        c2: marb ? ARDOL : TUILL,
        jit: 0.03
      });
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4.4;
        b.add(K.box(0.08, 0.1, zt - zb + 0.02), {
          p: [sd * ex * (1 - u) + sd * Math.sin(al) * 0.13, YP + HP * u + Math.cos(al) * 0.13, (zt + zb) / 2],
          r: [0, 0, -sd * al],
          c: marb ? 0x46546a : 0x9a4430,
          jit: 0
        });
      }
    }
    b.add(K.box(0.3, 0.3, zt - zb + 0.1), { p: [0, YP + HP + 0.05, (zt + zb) / 2], r: [0, 0, PI / 4], c: dor ? OR : marb ? FER : TUIL, ch: dor ? 's' : 'm', jit: 0 });
    if (L >= 4) {
      const a = RD + 0.45,
        y = YP + 0.1,
        z0 = ZBO - 0.1,
        z1 = ZF;
      b.add(K.box(2 * WO + 0.2, 0.2, ZD - a - z0), { p: [0, y, (z0 + ZD - a) / 2], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      b.add(K.box(2 * WO + 0.2, 0.2, z1 - ZD - a), { p: [0, y, (z1 + ZD + a) / 2], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      for (const sd of [1, -1]) b.add(K.box(WO + 0.1 - a, 0.2, 2 * a), { p: [(sd * (WO + 0.1 + a)) / 2, y, ZD], c: MARBD, c2: 0xbdb4a4, jit: 0.02 });
      const tg = a * Math.tan(PI / 8);
      for (let k = 0; k < 4; k++)
        b.group({ p: [0, 0, ZD], r: [0, (k * PI) / 2, 0] }, b =>
          b.add(
            K.face([
              [a, y + 0.1, tg],
              [tg, y + 0.1, a],
              [a, y + 0.1, a]
            ]),
            { c: 0xbdb4a4, jit: 0 }
          )
        );
      for (const sd of [1, -1]) b.add(K.box(0.3, 0.6, z1 - z0), { p: [sd * (WO - 0.05), y + 0.4, (z0 + z1) / 2], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * WO, 0.6, 0.3), { p: [0, y + 0.4, z0 + 0.15], c: MARB, c2: MARBL, jit: 0 });
      if (dor) {
        for (const sd of [1, -1]) b.add(K.box(0.34, 0.06, z1 - z0), { p: [sd * (WO - 0.05), y + 0.72, (z0 + z1) / 2], c: OR, ch: 's', jit: 0 });
        b.add(K.box(2 * WO, 0.06, 0.34), { p: [0, y + 0.72, z0 + 0.15], c: OR, ch: 's', jit: 0 });
      }
    }
    if (marb) {
      for (const sd of [1, -1]) b.add(K.box(T, YP - YC, ZO - ZBO), { p: [sd * WC, (YC + YP) / 2, (ZO + ZBO) / 2], c: MARB, c2: MARBL, jit: 0 });
      for (const z of [ZF, ZB]) b.add(K.box(2 * WO, YP - YC, T), { p: [0, (YC + YP) / 2, z], c: MARB, c2: MARBL, jit: 0 });
    }
    for (const z of L >= 4 ? [ZF] : [ZB, ZF])
      plaque(
        b,
        [
          [-WO - 0.2, 0],
          [WO + 0.2, 0],
          [0, HP + 0.05]
        ],
        T,
        { p: [0, YP, z], c: WL, c2: WL2, jit: 0.02 }
      );
    if (!marb) {
      b.add(K.cyl(0.55, 0.55, 0.12, 12), { p: [0, YP + 0.85, ZO + 0.02], r: [PI / 2, 0, 0], c: MARBD, jit: 0 });
      b.add(K.cyl(0.42, 0.42, 0.14, 12), { p: [0, YP + 0.85, ZO + 0.03], r: [PI / 2, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.1, 0.1, 1.2), { p: [sd * 1.75, FY + DH + 1.75, ZO + 0.6], r: [0.5, 0, 0], c: BOISD, jit: 0 });
        b.add(K.cyl(0.1, 0.13, 0.4, 6), { p: [sd * 1.85, FY + 2.6, ZO + 0.22], c: FER, ch: 's', jit: 0 });
        b.add(K.cyl(0.08, 0.08, 0.28, 6), { p: [sd * 1.85, FY + 2.6, ZO + 0.22], c: VITRE, ch: 'g', jit: 0 });
      }
      b.add(K.box(2 * DP + 1.4, 0.12, 1.4), { p: [0, FY + DH + 1.95, ZO + 0.62], r: [0.42, 0, 0], c: BOIS, c2: BOISL, jit: 0.03 });
      b.add(K.box(1.8, 0.7, 0.08), { p: [WO + 0.75, FY + 3.6, ZO - 0.3], c: BOISD, c2: BOIS, jit: 0.02 });
      b.add(K.box(1.2, 0.08, 0.08), { p: [WO + 0.55, FY + 4.2, ZO - 0.3], c: FER, jit: 0 });
      plaque(b, etoile(0.26, 0.11, 5), 0.1, { p: [WO + 0.75, FY + 3.6, ZO - 0.3], c: OR, ch: 's', jit: 0 });
      b.add(K.cyl(0.32, 0.4, 0.7, 6), { p: [-(SW + 0.35), 1.38, ZS - 0.4], c: BOISD, c2: BOIS, jit: 0.02 });
      b.group({ p: [-(SW + 0.35), 2.15, ZS - 0.4], r: [0, 0.5, 0] }, b => {
        for (let i = 0; i < 9; i++) {
          const a = i * 0.75,
            r = 0.08 + i * 0.045;
          b.add(K.torus(r, 0.03 + i * 0.012, 4, 8, 0.8), { r: [0, 0, a], c: 0xc9a77a, c2: 0xe8cfa2, jit: 0 });
        }
      });
      b.add(K.cyl(0.04, 0.06, 0.8, 5), { p: [SW + 0.35, 1.43, ZS - 0.4], c: LAI, ch: 's', jit: 0 });
      b.add(K.sph(0.36, 10, 7), { p: [SW + 0.35, 2.15, ZS - 0.4], c: 0x2c4a7a, c2: 0x5a8acb, jit: 0.04 });
      b.add(K.torus(0.42, 0.025, 3, 14), { p: [SW + 0.35, 2.15, ZS - 0.4], r: [0.4, 0, 0.3], c: LAIL, ch: 's', jit: 0 });
    }

    if (marb) {
      const XC = [-4.65, -3.1, -1.55, 1.55, 3.1, 4.65],
        hc = YC - FY - 0.55;
      for (const x of XC) {
        colonne(b, x, FY, ZC, hc, 0.27, { cap: CAP, cap2: CAP2, ch: CAPch });
        cerc(x, ZC, 0.42);
      }
      for (const sd of [1, -1])
        b.add(K.box(0.5, hc, 0.4), { p: [sd * (WO - 0.1), FY + hc / 2, ZO + 0.2], c: MARBD, c2: MARBL, jit: 0 });
      const ye = FY + hc;
      b.add(K.box(2 * PW, 0.42, 1.8), { p: [0, ye + 0.21, (ZC + ZO) / 2 + 0.25], c: MARBD, c2: MARB, jit: 0 });
      b.add(K.box(2 * PW + 0.1, 0.5, 0.3), { p: [0, ye + 0.67, ZC + 0.2], c: MARB, c2: MARBL, jit: 0 });
      b.add(K.box(2 * PW + 0.3, 0.22, 0.5), { p: [0, ye + 1.03, ZC + 0.25], c: dor ? OR : MARBD, c2: dor ? 0xfff2c4 : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      for (let i = 0; i < 9; i++)
        b.add(K.cyl(0.11, 0.11, 0.06, 8), { p: [-4.8 + i * 1.2, ye + 0.67, ZC + 0.37], r: [PI / 2, 0, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      const yf = ye + 1.14,
        zf = ZC + 0.32;
      plaque(
        b,
        [
          [-PW - 0.15, 0],
          [PW + 0.15, 0],
          [0, YP + HP + 0.25 - yf]
        ],
        0.5,
        { p: [0, yf, zf - 0.1], c: MARB, c2: MARBL, jit: 0 }
      );
      plaque(
        b,
        [
          [-PW + 0.6, 0],
          [PW - 0.6, 0],
          [0, YP + HP - 0.25 - yf]
        ],
        0.1,
        { p: [0, yf + 0.18, zf + 0.12], c: 0xc9bfae, c2: MARBD, jit: 0 }
      );
      {
        const ym = yf + 0.95,
          zr = zf + 0.22;
        b.add(K.cyl(0.55, 0.55, 0.12, 14), { p: [0, ym, zr], r: [PI / 2, 0, 0], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
        plaque(b, etoile(0.42, 0.18, 6), 0.08, { p: [0, ym, zr + 0.06], c: dor ? 0xfff2c4 : MARB, ch: dor ? 's' : 'm', jit: 0 });
        ELK.forEach((el, i) => {
          const a = (i * PI) / 3;
          b.add(K.oct(0.07), { p: [Math.sin(a) * 0.42, ym + Math.cos(a) * 0.42, zr + 0.12], c: K.EL[el].main, ch: 'g', jit: 0 });
        });
        for (const sd of [1, -1]) {
          b.group({ p: [sd * 2.1, yf + 0.38, zr], r: [0, 0, -sd * 0.18] }, b => {
            b.add(K.box(1.5, 0.26, 0.2, 0.7, 1), { p: [sd * 0.2, 0, 0], c: MARBL, jit: 0 });
            b.add(K.sph(0.14, 8, 6), { p: [-sd * 0.62, 0.24, 0], c: MARBL, jit: 0 });
            b.add(K.box(0.5, 0.3, 0.18), { p: [-sd * 0.4, 0.18, 0], r: [0, 0, sd * 0.4], c: MARBL, jit: 0 });
          });
          b.add(K.torus(0.5, 0.06, 3, 8, PI), { p: [sd * 1.0, ym - 0.05, zr], r: [0, 0, PI], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.box(0.42, 0.3, 0.16, 0.7, 1), { p: [sd * 3.6, yf + 0.25, zr], c: MARBL, jit: 0 });
        }
      }
      const palm = [
        [-0.3, 0],
        [0.3, 0],
        [0.24, 0.3],
        [0.12, 0.5],
        [0, 0.62],
        [-0.12, 0.5],
        [-0.24, 0.3]
      ];
      plaque(b, palm, 0.12, { p: [0, YP + HP + 0.28, zf], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      for (const sd of [1, -1]) plaque(b, palm, 0.12, { p: [sd * PW, yf, zf], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      for (const sd of [1, -1]) {
        const x = sd * 4.15,
          z = 7.75;
        b.add(K.box(0.5, 0.4, 0.5), { p: [x, 0.2, z], c: MARBD, jit: 0 });
        b.add(K.cyl(0.07, 0.1, 2.6, 6), { p: [x, 1.7, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.36, 0.5, 0.36, 1.25, 1.25), { p: [x, 3.2, z], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
        b.add(K.cone(0.3, 0.32, 4), { p: [x, 3.62, z], r: [0, PI / 4, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
        cerc(x, z, 0.4);
      }
    }

    {
      const nx = 8,
        nz = 8,
        dx = (2 * W) / nx,
        dz = (ZI - ZJ) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++)
          dalle(d, -W + i * dx, -W + (i + 1) * dx, ZJ + j * dz, ZJ + (j + 1) * dz, FY + 0.02, (i + j) % 2 ? 0xbfb3a0 : MARBL, 0.02);
      d.add(K.prism(etoile(1.4, 0.6, 8), 0.02), { p: [0, FY + 0.02, ZD], c: dor ? OR : 0x8a7a68, ch: dor ? 's' : 'm', jit: 0 });
      const mur = marb ? ROUGE : 0xb08850,
        mur2 = marb ? ROUGEL : 0xc9a066,
        yh = FY + 1.1,
        yt = YC - 0.8;
      for (const sd of [1, -1]) {
        pan(d, [sd * (W - 0.01), (yh + yt) / 2, (ZI + ZJ) / 2], ZI - ZJ, yt - yh, { ry: -sd * (PI / 2), c: mur, c2: mur2 });
        d.add(K.box(0.06, 1.1, ZI - ZJ), { p: [sd * (W - 0.03), FY + 0.55, (ZI + ZJ) / 2], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
        d.add(K.box(0.1, 0.7, ZI - ZJ), { p: [sd * (W - 0.05), YC - 0.4, (ZI + ZJ) / 2], c: MARB, c2: MARBL, jit: 0 });
        d.add(K.box(0.14, 0.06, ZI - ZJ), { p: [sd * (W - 0.07), YC - 0.78, (ZI + ZJ) / 2], c: dor ? OR : 0xd9b46a, ch: 's', jit: 0 });
        for (const z of [4.0, 2.2, 0.4, -1.4, -3.2, -5.4]) {
          d.add(K.box(0.14, HM - 1.5, 0.45), { p: [sd * (W - 0.07), FY + 1.1 + (HM - 1.9) / 2, z], c: MARBD, c2: MARBL, jit: 0 });
          d.add(K.box(0.2, 0.22, 0.58), { p: [sd * (W - 0.1), YC - 0.9, z], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
          if (z > -5)
            d.add(K.cone(0.09, 0.22, 5), { p: [sd * (W - 0.22), FY + 2.95, z], r: [PI, 0, 0], c: TR, ch: 's', jit: 0 }).add(K.oct(0.07), {
              p: [sd * (W - 0.22), FY + 3.15, z],
              s: [1, 1.5, 1],
              c: VITRE,
              ch: 'g',
              jit: 0
            });
        }
      }
      pan(d, [0, (yh + yt) / 2, ZJ + 0.01], 2 * W, yt - yh, { c: mur, c2: mur2 });
      d.add(K.box(2 * W, 1.1, 0.06), { p: [0, FY + 0.55, ZJ + 0.02], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
      for (const z of [ZJ + 0.04, ZI - 0.04]) d.add(K.box(2 * W, 0.7, 0.1), { p: [0, YC - 0.4, z], c: MARB, c2: MARBL, jit: 0 });
      for (const sd of [1, -1]) {
        const wx = W - DP - 0.28;
        pan(d, [sd * (W - wx / 2), (yh + yt) / 2, ZI - 0.01], wx, yt - yh, { ry: PI, c: mur, c2: mur2 });
        d.add(K.box(wx, 1.1, 0.06), { p: [sd * (W - wx / 2), FY + 0.55, ZI - 0.02], c: marb ? MARBD : BOISD, c2: marb ? MARB : BOIS, jit: 0 });
        d.add(K.box(0.28, DH + 0.3, 0.1), { p: [sd * (DP + 0.14), FY + (DH + 0.3) / 2, ZI - 0.04], c: MARB, c2: MARBL, jit: 0 });
      }
      pan(d, [0, (FY + DH + 0.3 + yt) / 2, ZI - 0.01], 2 * DP + 0.56, yt - FY - DH - 0.3, { ry: PI, c: mur, c2: mur2 });
      d.add(K.box(2 * DP + 0.56, 0.22, 0.1), { p: [0, FY + DH + 0.35, ZI - 0.04], c: MARB, c2: MARBL, jit: 0 });
      const yp = YC - 0.02,
        cie = { rx: PI / 2, c: marb ? 0xe9dfc9 : 0xd8c49e };
      if (L >= 4) {
        pan(d, [0, yp, (ZD + RD + ZI) / 2], 2 * W, ZI - ZD - RD, cie);
        pan(d, [0, yp, (ZD - RD + ZJ) / 2], 2 * W, ZD - RD - ZJ, cie);
        for (const sd of [1, -1]) pan(d, [sd * (W + RD) / 2, yp, ZD], W - RD, 2 * RD, cie);
        const tg = RD * Math.tan(PI / 8);
        for (let k = 0; k < 4; k++)
          d.group({ p: [0, 0, ZD], r: [0, (k * PI) / 2, 0] }, b =>
            b.add(
              K.face([
                [RD, yp, tg],
                [RD, yp, RD],
                [tg, yp, RD]
              ]),
              { c: marb ? 0xe2d6bd : 0xd8c49e, jit: 0 }
            )
          );
      } else {
        pan(d, [0, yp, (ZI + ZJ) / 2], 2 * W, ZI - ZJ, cie);
        pan(d, [0, yp - 0.06, ZD], 4.4, 5.4, { rx: PI / 2, c: CIEL, c2: 0xffffff, ch: 'g' });
        for (let i = 0; i <= 4; i++) d.add(K.box(0.06, 0.08, 5.4), { p: [-2.2 + i * 1.1, yp - 0.1, ZD], c: dor ? OR : FER, ch: 's', jit: 0 });
        for (let i = 0; i <= 5; i++) d.add(K.box(4.4, 0.08, 0.06), { p: [0, yp - 0.1, ZD - 2.7 + i * 1.08], c: dor ? OR : FER, ch: 's', jit: 0 });
      }
      for (const z of [ZD + RD, ZD - RD]) d.add(K.box(2 * W, 0.4, 0.3), { p: [0, yp - 0.2, z], c: MARB, c2: MARBL, jit: 0 });
      for (const sd of [1, -1]) d.add(K.box(0.3, 0.4, 2 * RD), { p: [sd * RD, yp - 0.2, ZD], c: MARB, c2: MARBL, jit: 0 });
    }

    for (const P of PIECES) {
      if (P.et !== undefined || P.k === 'couronne') continue;
      const { x, z } = P,
        sd = Math.sign(x),
        y0 = FY + 0.02,
        mb = marb ? MARBD : BOISD,
        mb2 = marb ? MARB : BOIS,
        fr = marb ? TR : BOISD,
        fch = marb ? 's' : 'm';
      d.add(K.box(0.9, 0.84, 0.9), { p: [x, y0 + 0.42, z], c: mb, c2: mb2, jit: 0.02 });
      d.add(K.box(0.98, 0.07, 0.98), { p: [x, y0 + 0.86, z], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.98, 0.1, 0.98), { p: [x, y0 + 0.05, z], c: marb ? MARBDD : BOISD, jit: 0 });
      d.add(K.box(0.5, 0.06, 0.5), { p: [x, y0 + 0.92, z], c: VELOURS, c2: 0xb83a40, jit: 0 });
      for (const ax of [1, -1])
        for (const az of [1, -1]) d.add(K.box(0.05, 1.12, 0.05), { p: [x + ax * 0.45, y0 + 1.45, z + az * 0.45], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.98, 0.09, 0.98), { p: [x, y0 + 2.04, z], c: fr, c2: marb ? TR2 : BOIS, ch: fch, jit: 0 });
      d.add(K.box(0.86, 1.1, 0.86), { p: [x, y0 + 1.46, z], c: VERRE, c2: 0x1c3a48, ch: 'x', jit: 0 });
      d.add(K.box(0.05, 0.34, 0.62), { p: [x - sd * 0.52, y0 + 0.64, z], r: [0, 0, -sd * 0.62], c: fr, ch: fch, jit: 0 });
      d.add(K.box(0.12, 0.3, 0.3), { p: [x - sd * 0.5, y0 + 0.4, z], c: mb, jit: 0 });
      cerc(x, z, 0.65);
    }
    {
      const y0 = FY + 0.02;
      d.add(K.cyl(1.05, 1.1, 0.14, 16), { p: [0, y0 + 0.07, ZD], c: MARBD, c2: MARB, jit: 0 });
      d.add(K.cyl(0.82, 0.85, 0.12, 16), { p: [0, y0 + 0.2, ZD], c: marb ? MARB : MARBD, c2: MARBL, jit: 0 });
      d.add(K.cyl(0.86, 0.86, 0.03, 16, { open: true }), { p: [0, y0 + 0.25, ZD], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.28, 0.32, 0.72, 12), { p: [0, y0 + 0.62, ZD], c: MARBD, c2: MARBL, jit: 0.01 });
      d.add(K.cyl(0.42, 0.36, 0.12, 12), { p: [0, y0 + 1.04, ZD], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.box(0.56, 0.08, 0.56), { p: [0, y0 + 1.14, ZD], c: VELOURS, c2: 0xb83a40, jit: 0 });
      d.add(K.cyl(0.5, 0.5, 0.82, 14, { open: true }), { p: [0, y0 + 1.55, ZD], c: VERRE, c2: 0x1c3a48, ch: 'x', jit: 0 });
      d.add(K.dome(0.5, 14, 3), { p: [0, y0 + 1.96, ZD], c: 0x1c3a48, ch: 'x', jit: 0 });
      d.add(K.cyl(0.52, 0.52, 0.06, 14, { open: true }), { p: [0, y0 + 1.96, ZD], c: TR, ch: 's', jit: 0 });
      d.add(K.oct(0.08), { p: [0, y0 + 2.52, ZD], s: [1, 1.5, 1], c: TR, ch: 's', jit: 0 });
      d.add(K.box(0.07, 0.8, 0.07), { p: [0, y0 + 0.4, ZD + 1.32], c: TR, ch: 's', jit: 0 });
      d.add(K.box(0.6, 0.05, 0.36), { p: [0, y0 + 0.86, ZD + 1.3], r: [0.6, 0, 0], c: TR, ch: 's', jit: 0 });
      cerc(0, ZD, marb ? 1.5 : 1.15);
      if (!marb) cerc(0, ZD + 1.32, 0.3);
    }
    NX.forEach(x => {
      const y0 = FY + 0.02;
      for (const sd of [1, -1]) d.add(K.box(0.16, 2.7, 0.2), { p: [x + sd * 0.62, y0 + 1.35, ZJ + 0.1], c: MARB, c2: MARBL, jit: 0 });
      plaque(d, [...cintre(0.7, 0, 6), [0.78, 0], [0.78, 0.8], [-0.78, 0.8], [-0.78, 0]], 0.22, { p: [x, y0 + 2.7, ZJ + 0.1], c: CAP, c2: CAP2, ch: CAPch, jit: 0 });
      d.add(K.box(0.55, 0.16, 0.55), { p: [x, y0 + 0.08, EZ], c: MARBDD, jit: 0 });
      d.add(K.cyl(0.18, 0.22, 0.75, 8), { p: [x, y0 + 0.53, EZ], c: MARBD, c2: MARBL, jit: 0 });
      d.add(K.cyl(0.28, 0.2, 0.1, 8), { p: [x, y0 + 0.95, EZ], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.box(0.5, 0.05, 0.22), { p: [x, y0 + 0.9, EZ + 0.33], r: [0.55, 0, 0], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.1, 0.1, 0.03, 6), { p: [x, YC - 0.04, EZ], c: 0xfff2c4, ch: 'g', jit: 0 });
      cerc(x, EZ, 0.42);
    });
    d.add(K.box(2 * W - 0.4, 0.16, 0.08), { p: [0, FY + 3.95, ZJ + 0.06], c: TR, c2: TR2, ch: 's', jit: 0 });
    if (marb) plaque(d, etoile(0.55, 0.24, 6), 0.08, { p: [0, FY + 5.0, ZJ + 0.06], c: TR, c2: TR2, ch: 's', jit: 0 });
    for (const P of PIECES)
      if (P.et === undefined && !(P.k === 'couronne' && L >= 4))
        d.add(K.cyl(0.12, 0.08, 0.14, 6), { p: [P.x, YC - 0.08, P.z], c: 0xfff2c4, c2: TR, ch: 'g', jit: 0 });

    if (marb) {
      const poteau = (x, z) => {
          d.add(K.box(0.24, 0.05, 0.24), { p: [x, FY + 0.05, z], c: TR, ch: 's', jit: 0 });
          d.add(K.box(0.05, 0.9, 0.05), { p: [x, FY + 0.5, z], c: TR, ch: 's', jit: 0 });
          d.add(K.oct(0.06), { p: [x, FY + 0.97, z], c: TR, ch: 's', jit: 0 });
        },
        corde = (x0, z0, x1, z1) =>
          d.add(K.tube(K.curve([[x0, FY + 0.88, z0], [(x0 + x1) / 2, FY + 0.7, (z0 + z1) / 2], [x1, FY + 0.88, z1]], 3), 0.028, 3, { open: true }), {
            c: VELOURS,
            c2: 0xc04048,
            jit: 0
          });
      for (const sd of [1, -1]) {
        const xr = sd * 2.85,
          ZR = [3.95, 2.2, 0.4, -1.4, -3.1];
        ZR.forEach((z, i) => {
          poteau(xr, z);
          if (i) corde(xr, ZR[i - 1], xr, z);
        });
        chaine(xr, -3.1, xr, 3.95, 0.3);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4 + PI / 8,
          a1 = ((i + 1) * PI) / 4 + PI / 8;
        poteau(Math.sin(a) * 1.45, ZD + Math.cos(a) * 1.45);
        corde(Math.sin(a) * 1.45, ZD + Math.cos(a) * 1.45, Math.sin(a1) * 1.45, ZD + Math.cos(a1) * 1.45);
      }
      const XR = [-4.45, -3.2, -1.6, 0, 1.6, 3.2, 4.45];
      XR.forEach((x, i) => {
        poteau(x, -4.45);
        if (i) corde(XR[i - 1], -4.45, x, -4.45);
      });
      chaine(-4.45, -4.45, 4.45, -4.45, 0.3);
    }

    if (L >= 3) {
      const x0 = WO,
        x1 = 8.25,
        z0 = -3.75,
        z1 = 3.15,
        hw = 5.2,
        xm = (x0 + x1) / 2,
        zm = (z0 + z1) / 2;
      for (const sd of [1, -1]) {
        b.add(K.box(x1 - x0 + 0.1, 0.6, z1 - z0 + 0.1), { p: [sd * xm, 0.3, zm], c: MARBDD, c2: MARBD, jit: 0.02 });
        b.add(K.box(x1 - x0, hw, z1 - z0), { p: [sd * xm, hw / 2, zm], c: MARBD, c2: MARB, jit: 0.02 });
        b.add(K.box(x1 - x0 + 0.3, 0.3, z1 - z0 + 0.3), { p: [sd * xm, hw + 0.1, zm], c: dor ? ORD : MARBD, c2: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
        for (const [ax, az, len, ry] of [
          [sd * (x1 - 0.1), zm, z1 - z0, PI / 2],
          [sd * xm, z1 - 0.1, x1 - x0, 0],
          [sd * xm, z0 + 0.1, x1 - x0, 0]
        ]) {
          b.group({ p: [ax, hw + 0.25, az], r: [0, ry, 0] }, b => {
            b.add(K.box(len, 0.1, 0.24), { p: [0, 0.65, 0], c: MARB, c2: MARBL, jit: 0 });
            const n = Math.round(len / 0.75);
            for (let i = 0; i < n; i++) b.add(K.box(0.12, 0.5, 0.12, 0.6, 0.6), { p: [-len / 2 + (i + 0.5) * (len / n), 0.35, 0], c: MARB, jit: 0 });
          });
        }
        for (const z of [z0 + 0.1, z1 - 0.1])
          b.add(K.lathe([[0.1, 0], [0.22, 0.12], [0.2, 0.36], [0.12, 0.44], [0.18, 0.56]], 8), {
            p: [sd * (x1 - 0.1), hw + 1.0, z],
            c: dor ? OR : MARB,
            ch: dor ? 's' : 'm',
            jit: 0
          });
        for (const z of [-2.1, -0.3, 1.5]) {
          plaque(b, baie(1.05, 2.0, 6), 0.1, { p: [sd * (x1 + 0.02), 0.95, z], ry: PI / 2, c: marb ? MARBL : MARB, jit: 0 });
          plaque(b, baie(0.8, 1.9, 6), 0.14, { p: [sd * (x1 + 0.03), 1.0, z], ry: PI / 2, c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          b.add(K.box(0.18, 0.1, 1.2), { p: [sd * (x1 + 0.08), 0.92, z], c: MARBL, jit: 0 });
        }
        plaque(b, baie(1.1, 2.2, 6), 0.1, { p: [sd * xm, 0.95, z1 + 0.02], c: MARBL, jit: 0 });
        plaque(b, baie(0.85, 2.1, 6), 0.14, { p: [sd * xm, 1.0, z1 + 0.03], c: L >= 5 ? 0x8a7f72 : VITRE, c2: L >= 5 ? 0xa89c8c : 0xfff0c8, ch: L >= 5 ? 'm' : 'g', jit: 0 });
        chaine(sd * (x1 - 0.25), z0 + 0.25, sd * (x1 - 0.25), z1 - 0.25, 0.45);
        chaine(sd * (x0 + 0.3), z1 - 0.25, sd * (x1 - 0.25), z1 - 0.25, 0.45);
        chaine(sd * (x0 + 0.3), z0 + 0.25, sd * (x1 - 0.25), z0 + 0.25, 0.45);
      }
      PIECES.forEach((P, i) => {
        if (P.et !== undefined || P.k === 'couronne') return;
        const sd = Math.sign(P.x),
          xw = sd * (W - 0.06),
          y = FY + 4.15,
          SK = [
            [0x2c3a78, 0xff9d6c],
            [0x4a86c8, 0xcfe6ff],
            [0x1c2553, 0x6a4fb3],
            [0x6ab0e0, 0xfff0c8]
          ][i % 4];
        d.group({ p: [xw, y, P.z], r: [0, -sd * (PI / 2), 0] }, b => {
          b.add(K.box(1.32, 1.52, 0.08), { p: [0, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          pan(b, [0, 0.12, 0.05], 1.1, 1.06, { c: SK[1], c2: SK[0] });
          pan(b, [0, -0.5, 0.05], 1.1, 0.26, { c: 0xe8eef6, c2: 0xc9d6e6 });
          b.add(K.box(0.5 + (i % 3) * 0.12, 0.3, 0.02, 0.6, 1), { p: [(i % 2 ? -0.18 : 0.15), -0.28, 0.06], c: i % 2 ? 0x4f9a4c : 0x7a6a58, c2: 0x9be27a, jit: 0 });
          b.add(K.oct(0.11), { p: [(i % 2 ? 0.3 : -0.28), 0.36, 0.06], s: [1, 1, 0.2], c: i % 3 ? 0xfff2c4 : 0xffd27a, ch: 'g', jit: 0 });
        });
      });
    }

    let haut = YP + HP + 0.3;
    if (L >= 4) {
      const ap = RD + 0.225,
        cote = 2 * (RD + 0.45) * Math.tan(PI / 8),
        y1 = YC + DRH,
        Rc = (RD + 0.45) / Math.cos(PI / 8) + 0.05;
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        b.group({ p: [0, 0, ZD], r: [0, a, 0] }, b => {
          b.add(K.box(cote, DRH + 0.05, 0.45), { p: [0, YC - 0.05 + (DRH + 0.05) / 2, ap], c: MARBD, c2: MARB, jit: 0.02 });
          plaque(b, baie(0.7, 1.15, 6), 0.06, { p: [0, YC + 2.5, ap + 0.24], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          plaque(b, baie(0.7, 1.15, 6), 0.06, { p: [0, YC + 2.5, ap - 0.24], c: CIEL, c2: 0xffffff, ch: 'g', jit: 0 });
          b.add(K.box(cote - 0.1, 0.12, 0.08), { p: [0, YC + 2.2, ap - 0.26], c: TR, ch: 's', jit: 0 });
          b.add(K.box(0.2, DRH, 0.2), { p: [cote / 2, YC + DRH / 2, ap + 0.18], r: [0, PI / 8, 0], c: MARB, c2: MARBL, jit: 0 });
        });
      }
      b.add(K.cyl(Rc + 0.15, Rc + 0.15, 0.28, 8, { a0: PI / 8, open: true }), { p: [0, y1 + 0.1, ZD], c: dor ? OR : MARB, c2: dor ? 0xfff2c4 : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      const prof = [
        [Rc, 0],
        [Rc * 0.98, 0.6],
        [Rc * 0.9, 1.3],
        [Rc * 0.74, 2.0],
        [Rc * 0.5, 2.6],
        [Rc * 0.26, 2.95],
        [0.85, 3.0]
      ];
      b.add(K.lathe(prof, 8, { a0: PI / 8 }), { p: [0, y1 + 0.24, ZD], c: VERT, c2: VERTL, jit: 0.02 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8;
        for (let i = 0; i < prof.length - 1; i += 2) {
          const [r0, h0] = prof[i],
            [r1, h1] = prof[Math.min(prof.length - 1, i + 2)],
            ln = Math.hypot(r1 - r0, h1 - h0);
          b.group({ p: [0, y1 + 0.24, ZD], r: [0, a, 0] }, b =>
            b.add(K.box(0.14, ln + 0.05, 0.14), {
              p: [0, (h0 + h1) / 2, (r0 + r1) / 2 + 0.05],
              r: [Math.atan2(r1 - r0, h1 - h0), 0, 0],
              c: dor ? OR : MARBL,
              ch: dor ? 's' : 'm',
              jit: 0
            })
          );
        }
      }
      const yl = y1 + 3.24;
      b.add(K.cyl(0.95, 0.95, 0.12, 8, { a0: PI / 8 }), { p: [0, yl, ZD], c: MARB, jit: 0 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8;
        b.add(K.box(0.12, 1.1, 0.12), { p: [Math.sin(a) * 0.78, yl + 0.6, ZD + Math.cos(a) * 0.78], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      }
      b.add(K.cyl(0.62, 0.62, 1.0, 8), { p: [0, yl + 0.6, ZD], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
      b.add(K.cyl(1.0, 1.0, 0.12, 8, { a0: PI / 8 }), { p: [0, yl + 1.2, ZD], c: MARB, jit: 0 });
      b.add(K.dome(0.85, 8, 3), { p: [0, yl + 1.26, ZD], c: dor ? OR : VERT, c2: dor ? 0xfff2c4 : VERTL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.05, 0.08, 0.7, 6), { p: [0, yl + 2.35, ZD], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.sph(0.16, 8, 6), { p: [0, yl + 2.75, ZD], c: OR, ch: 's', jit: 0 });
      haut = yl + 2.9;
      const Ri = RD / Math.cos(PI / 8),
        pin = [
          [Ri, 0],
          [Ri * 0.97, 0.7],
          [Ri * 0.86, 1.4],
          [Ri * 0.66, 2.05],
          [Ri * 0.4, 2.55],
          [0.62, 2.8]
        ];
      for (let i = 0; i < pin.length - 1; i++) {
        d.add(K.lathe([pin[i + 1], pin[i]], 8, { a0: PI / 8 }), {
          p: [0, y1, ZD],
          c: i % 2 ? 0x2a3670 : 0xcdbf9f,
          c2: i % 2 ? 0x3c4c96 : 0xe6dcc4,
          ch: 'g',
          jit: 0
        });
        if (i % 2)
          for (let k = 0; k < 8; k++) {
            const a = (k * PI) / 4,
              r = (pin[i][0] + pin[i + 1][0]) / 2 - 0.12;
            d.add(K.oct(0.09), { p: [Math.sin(a) * r, y1 + (pin[i][1] + pin[i + 1][1]) / 2, ZD + Math.cos(a) * r], c: OR, ch: 'g', jit: 0 });
          }
      }
      for (let i = 1; i < pin.length - 1; i++)
        d.add(K.torus(pin[i][0] - 0.04, 0.035, 3, 8), { p: [0, y1 + pin[i][1], ZD], r: [PI / 2, PI / 8, 0], c: TR, ch: 's', jit: 0 });
      d.add(K.cyl(0.6, 0.6, 0.02, 8), { p: [0, y1 + 3.1, ZD], c: CIEL, c2: 0xffffff, ch: 'g', jit: 0 });
    }

    if (L >= 5) {
      for (const sd of [1, -1]) {
        lion(b, sd * (SW + 0.35), 1.03, ZS - 0.62, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm');
        const x = sd * 6.55,
          z = 5.0;
        b.add(K.cyl(1.0, 1.05, 0.4, 12), { p: [x, 0.2, z], c: MARBD, c2: MARB, jit: 0 });
        b.add(K.cyl(0.86, 0.86, 0.05, 12), { p: [x, 0.38, z], c: EAU, c2: 0x8fd2ff, ch: 's', jit: 0 });
        b.add(K.lathe([[0.1, 0], [0.12, 0.5], [0.36, 0.62], [0.4, 0.72]], 8), { p: [x, 0.4, z], c: MARB, c2: MARBL, jit: 0 });
        b.add(K.cyl(0.34, 0.34, 0.03, 8), { p: [x, 1.1, z], c: EAU, c2: 0x8fd2ff, ch: 's', jit: 0 });
        je.add(K.cyl(0.03, 0.09, 0.9, 6), { p: [x, 1.55, z], c: 0x9fd8ff, c2: 0xffffff, ch: 'x', jit: 0 });
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * PI) / 5;
          je.add(K.oct(0.04), { p: [x + Math.sin(a) * 0.25, 1.7 - i * 0.04, z + Math.cos(a) * 0.25], c: 0xcfeeff, ch: 'x', jit: 0 });
        }
        cerc(x, z, 1.05);
        const bx = sd * 6.55,
          bz = -5.05;
        for (let i = 0; i < 7; i++) {
          const a = (i * 2 * PI) / 8 + PI / 8;
          b.add(K.box(0.5, 0.5, 0.3), { p: [bx + Math.sin(a) * 0.75, 0.25, bz + Math.cos(a) * 0.75], r: [0, a, 0], c: BUIS, c2: BUISL, jit: 0.05 });
        }
        b.add(K.box(0.5, 0.7, 0.5), { p: [bx, 0.35, bz], c: MARBD, jit: 0 });
        figure(b, bx, 0.7, bz, sd * 0.6 + PI * 0.15, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm', sd > 0);
        for (const [tx, tz] of [
          [sd * 5.95, -6.6],
          [sd * 7.85, -4.3]
        ]) {
          b.add(K.cyl(0.12, 0.14, 0.4, 6), { p: [tx, 0.2, tz], c: PAL.bark, jit: 0 });
          b.add(K.cone(0.42, 1.5, 8), { p: [tx, 1.1, tz], c: BUIS, c2: BUISL, jit: 0.05 });
          cerc(tx, tz, 0.45);
        }
        cerc(bx, bz, 0.95);
        d.add(K.box(0.4, 1.3, 0.4, 0.8, 0.8), { p: [sd * 4.15, FY + 0.67, 4.0], c: MARBD, c2: MARB, jit: 0 });
        d.add(K.box(0.42, 0.36, 0.26, 0.7, 0.8), { p: [sd * 4.15, FY + 1.5, 4.0], c: MARB, c2: MARBL, jit: 0 });
        d.add(K.ico(0.15, 0), { p: [sd * 4.15, FY + 1.82, 4.0], c: MARBL, jit: 0 });
        cerc(sd * 4.15, 4.0, 0.35);
        figure(b, sd * 6.72, 1.0, 3.25, 0, dor ? ORD : MARB, dor ? OR : MARBL, dor ? 's' : 'm', sd < 0);
      }
    }

    if (dor) {
      const ban = (x, y, z, el, h) => {
        const E = K.EL[el];
        b.add(K.box(1.0, 0.07, 0.07), { p: [x, y + 0.04, z], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.86, h, 0.04), { p: [x, y - h / 2, z], c: E.dark, c2: E.main, jit: 0.02 });
        b.add(
          K.prism(
            [
              [-0.43, 0],
              [0.43, 0],
              [0.43, -0.5],
              [0, -0.25],
              [-0.43, -0.5]
            ],
            0.04
          ),
          { p: [x, y - h, z - 0.02], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, jit: 0 }
        );
        b.add(K.oct(0.13), { p: [x, y - h * 0.35, z + 0.04], c: E.glow, ch: 'g', jit: 0 });
        b.add(K.box(0.86, 0.06, 0.05), { p: [x, y - h * 0.08, z + 0.02], c: OR, ch: 's', jit: 0 });
      };
      const yb = YC - 0.55;
      [-3.88, -2.33, 2.33, 3.88].forEach((x, i) => ban(x, yb, ZC, ELK[[0, 1, 4, 5][i]], 2.6));
      ban(-6.72, 5.15, 3.2, 'bois', 1.8);
      ban(6.72, 5.15, 3.2, 'terre', 1.8);
      const yq = YP + HP + 0.3,
        zq = ZC - 0.1;
      b.add(K.box(2.0, 0.3, 1.2), { p: [0, yq + 0.15, zq], c: MARB, c2: MARBL, jit: 0 });
      for (let i = 0; i < 4; i++) {
        const x = -0.66 + i * 0.44,
          ext = i === 0 || i === 3;
        b.group({ p: [x, yq + 0.3, zq + 0.15], r: [ext ? -0.25 : -0.1, (i - 1.5) * 0.12, 0] }, b => {
          b.add(K.box(0.2, 0.26, 0.62, 0.9, 0.9), { p: [0, 0.62, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.13, 0.4, 0.16), { p: [0, 0.9, 0.3], r: [-0.5, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.12, 0.12, 0.3), { p: [0, 1.1, 0.46], r: [0.3, 0, 0], c: OR, ch: 's', jit: 0 });
          for (const lz of [0.24, -0.24])
            for (const lx of [0.06, -0.06])
              b.add(K.box(0.05, 0.5, 0.05), {
                p: [lx, lz > 0 && ext ? 0.55 : 0.25, lz + (lz > 0 && ext ? 0.12 : 0)],
                r: [lz > 0 && ext ? -1.1 : 0, 0, 0],
                c: ORD,
                c2: OR,
                ch: 's',
                jit: 0
              });
          b.add(K.cone(0.05, 0.36, 4), { p: [0, 0.6, -0.36], r: [-2.4, 0, 0], c: ORD, ch: 's', jit: 0 });
        });
      }
      b.add(K.box(0.7, 0.4, 0.4, 1, 0.8), { p: [0, yq + 0.6, zq - 0.45], c: ORD, c2: OR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.torus(0.24, 0.04, 3, 10), { p: [sd * 0.38, yq + 0.55, zq - 0.45], r: [0, PI / 2, 0], c: OR, ch: 's', jit: 0 });
      figure(b, 0, yq + 0.55, zq - 0.5, 0, ORD, OR, 's', true);
      haut = Math.max(haut, yq + 2.6);
      const yv = YC + DRH + 3.24 + 2.85 - 0.05;
      figure(b, 0, yv, ZD, 0, ORD, OR, 's', true);
      for (const sd of [1, -1])
        plaque(
          b,
          [
            [0, 0],
            [sd * 0.75, 0.35],
            [sd * 0.9, 0.85],
            [sd * 0.4, 0.55],
            [0, 0.4]
          ],
          0.04,
          { p: [sd * 0.08, yv + 1.05, ZD - 0.12], ry: sd * 0.35, c: ORD, c2: 0xfff2c4, ch: 's', jit: 0 }
        );
      haut = Math.max(haut, yv + 2.0);
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (L >= 5) parts.push({ name: 'jets', b: je, parent: 'body', pivot: [0, 1.1, 5.0], anim: [{ k: 'scl', axis: 'y', amp: 0.18, sp: 3.1 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      pieces: PIECES,
      col,
      marche: [
        [-PW, PW, PZ0, PZ1, FY + 0.02, FY + 0.02],
        [-SW, SW, PZ1, ZS, FY, 0]
      ],
      porte: [0, ZS + 0.9],
      lab: [0, haut + 1.6, ZF],
      rad: 9.4
    };
  };
  MODELS['vil.musee'] = musee;

  MODELS['mus.pieces'] = ctx => {
    const b = K.make(621),
      et = K.make(622),
      vus = new Set(ctx.f || []),
      st = ctx.st || [],
      voile = [
        [0.3, 0],
        [0.33, 0.06],
        [0.3, 0.26],
        [0.24, 0.5],
        [0.15, 0.68],
        [0.05, 0.77],
        [0, 0.78]
      ],
      cone = (x, y0, y1, z, r, c) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), {
          p: [x, (y0 + y1) / 2, z],
          c: K.shade(c, 0.12),
          c2: K.shade(c, 0.3),
          ch: 'x',
          jit: 0
        });
    for (const P of PIECES) {
      if (P.et !== undefined) {
        const S = st[P.et] || ['feu', 0],
          E = K.EL[S[0]] || K.EL.feu,
          on = !!S[1];
        pan(b, [P.x, FY + 1.6, ZJ + 0.03], 1.08, 2.5, { c: on ? E.deep : 0x24202c, c2: on ? E.dark : 0x3a3444 });
        if (on) {
          plaque(et, etoile(0.32, 0.14, 5), 0.1, { p: [P.x, P.y, P.z], c: E.main, c2: E.light, ch: 's', jit: 0 });
          et.add(K.oct(0.09), { p: [P.x, P.y, P.z + 0.07], c: E.glow, ch: 'g', jit: 0 });
          et.add(K.torus(0.44, 0.018, 3, 8), { p: [P.x, P.y, P.z - 0.04], c: E.light, ch: 'g', jit: 0 });
          cone(P.x, P.y - 0.55, YC - 0.1, P.z, 0.55, E.main);
          b.add(K.cyl(0.26, 0.26, 0.01, 8), { p: [P.x, FY + 1.03, P.z], c: K.shade(E.main, 0.22), ch: 'x', jit: 0 });
        } else plaque(et, etoile(0.3, 0.13, 5), 0.08, { p: [P.x, P.y, P.z], c: 0x8a847a, c2: 0xaaa498, jit: 0 });
        continue;
      }
      const c = PCOL[P.k] || 0xffcf5a,
        hy = P.k === 'couronne' && ctx.h ? YC + DRH + 2.75 : YC - 0.12;
      if (vus.has(P.k)) {
        const r = MODELS['lob.butin']({ kind: P.k });
        b.use(r.parts[0].b, { p: [P.x, P.y, P.z], r: [0, P.ry, 0] });
        cone(P.x, P.y - 0.05, hy, P.z, P.k === 'couronne' ? 0.75 : 0.52, c);
        b.add(K.cyl(0.36, 0.36, 0.01, 8), { p: [P.x, P.y + 0.01, P.z], c: K.shade(c, 0.3), ch: 'x', jit: 0 });
      } else {
        b.add(K.lathe(voile, 8), { p: [P.x, P.y, P.z], c: 0x45365e, c2: 0x7d6c9e, jit: 0.04 });
        b.add(K.torus(0.215, 0.022, 3, 8), { p: [P.x, P.y + 0.52, P.z], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
    }
    return {
      parts: [
        { name: 'body', b },
        { name: 'etoiles', b: et, parent: 'body', pivot: [0, EY, EZ], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.3 }] }
      ],
      bake: {},
      vus: [...vus]
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    RON = 0x8a5d34,
    RONL = 0xa4744a,
    POUT = 0x5a3a20,
    PLAN = PAL.plank,
    PLAND = 0x8c6238,
    CREPI = 0xf1e6cf,
    CREPID = 0xdccdb0,
    PIER = PAL.stone,
    PIERL = PAL.stoneL,
    PIERD = PAL.stoneD,
    BARD = 0x6e5236,
    BARDL = 0x8d6c48,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    ARDO = 0x4a566a,
    ARDOL = 0x6f7f98,
    VOLET = 0x4f78b0,
    VOLETL = 0x7aa0d0,
    VITRE = 0xffd98a,
    VITREL = 0xfff0c8,
    FER = PAL.iron,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ROUGE = 0x9a2f2a,
    ROUGEL = 0xc0453a,
    CREME = PAL.cream,
    HERBE = 0x5d9a4c,
    HERBEL = 0x7cba5c,
    FEUIL = 0x3f8a3c,
    TERRE = 0x6a4a2c,
    FLEURS = [0xff8fb0, 0xffe27a, 0xffffff, 0xb7a0ff, 0xff6a5a, 0xffb347];
  const FY = 0.3,
    T = 0.4,
    W = 3.8,
    WC = 4.0,
    WO = 4.2,
    ZF = 3.4,
    ZI = 3.2,
    ZO = 3.6,
    ZB = -3.4,
    ZJ = -3.2,
    ZBO = -3.6,
    HM = 3.0,
    YC = FY + HM,
    DP = 0.75,
    DH = 2.35,
    HE = 2.6,
    HP = 2.4,
    EX = 0.45,
    TX = -4.75,
    TZ = 4.15,
    TR = 1.15,
    RF = 7.7,
    GA = 0.3;
  const OF = [
      [-DP, DP, FY, FY + DH],
      [-3.0, -2.0, FY + 1.0, FY + 2.1],
      [2.0, 3.0, FY + 1.0, FY + 2.1]
    ],
    OB = [
      [-3.25, -2.45, FY + 1.3, FY + 2.3],
      [2.45, 3.25, FY + 1.3, FY + 2.3]
    ],
    OL = [[0.4, 1.4, FY + 1.0, FY + 2.1]],
    OR_ = [[-0.4, 0.6, FY + 1.0, FY + 2.1]];
  const CHEZ = [
      { k: 'lit', x: -3.1, y: FY + 0.8, z: -2.15, a: [[-1.75, -1.75]] },
      { k: 'or', x: -3.35, y: FY + 0.75, z: -0.5, a: [[-2.15, -0.45]] },
      {
        k: 'flat',
        x: 0,
        y: FY + 1.1,
        z: 0.7,
        a: [
          [0, 2.0],
          [0, -0.65]
        ]
      },
      { k: 'snd', x: 3.4, y: FY + 1.35, z: 1.5, a: [[2.2, 1.5]] },
      { k: 'dev', x: 3.5, y: FY + 1.2, z: -2.2, a: [[2.3, -2.2]] }
    ],
    TOILES = [[0, FY + 1.98, -2.52, 0, 0.6, 0.75]];
  for (let i = 0; i < 6; i++)
    TOILES.push([-W + 0.03, FY + (i < 3 ? 2.3 : 1.62), -2.75 + (i % 3) * 0.6, PI / 2, 0.38, 0.475]);

  const bx = (b, x0, x1, y0, y1, z0, z1, o) =>
    b.add(K.box(x1 - x0, y1 - y0, z1 - z0, o.tx, o.tz), {
      p: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
      r: o.r,
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: o.jit === undefined ? 0.02 : o.jit
    });
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), {
        p: [0, 0, -th / 2],
        r: [PI / 2, 0, 0],
        s: [1, 1, -1],
        c: o.c,
        c2: o.c2,
        ch: o.ch,
        jit: o.jit
      })
    );
  const mur = (b, ax, c, a0, a1, y0, y1, th, trous, o) => {
    const pc = (a, l, y, h) => {
      if (l < 0.01 || h < 0.01) return;
      if (ax === 'x') bx(b, a, a + l, y, y + h, c - th / 2, c + th / 2, o);
      else bx(b, c - th / 2, c + th / 2, y, y + h, a, a + l, o);
    };
    let u = a0;
    for (const t of trous.filter(t => t[2] < y1 && t[3] > y0).sort((p, q) => p[0] - q[0])) {
      pc(u, t[0] - u, y0, y1 - y0);
      pc(t[0], t[1] - t[0], y0, Math.max(0, t[2] - y0));
      pc(t[0], t[1] - t[0], t[3], Math.max(0, y1 - t[3]));
      u = t[1];
    }
    pc(u, a1 - u, y0, y1 - y0);
  };
  const rondins = (b, ax, c, a0, a1, trous, dy) => {
    let k = 0;
    for (let y = FY + 0.15 + dy; y < YC + 0.05; y += 0.3, k++) {
      const seg = (s, e) => {
        if (e - s < 0.05) return;
        b.add(K.cyl(0.19, 0.19, e - s, 7), {
          p: ax === 'x' ? [(s + e) / 2, y, c] : [c, y, (s + e) / 2],
          r: ax === 'x' ? [0, 0, PI / 2] : [PI / 2, 0, 0],
          c: k % 2 ? RON : RONL,
          jit: 0.06
        });
      };
      let u = a0 - 0.25;
      for (const t of trous.filter(t => y > t[2] - 0.1 && y < t[3] + 0.1).sort((p, q) => p[0] - q[0])) {
        seg(u, t[0]);
        u = t[1];
      }
      seg(u, a1 + 0.25);
    }
  };
  const colombage = (b, ax, c, out, a0, a1, y0, y1, trous, croix) => {
    const e = c + out * (T / 2 + 0.03),
      o = { c: POUT, jit: 0.03 },
      v = a =>
        ax === 'x'
          ? bx(b, a - 0.09, a + 0.09, y0, y1, e - 0.04, e + 0.04, o)
          : bx(b, e - 0.04, e + 0.04, y0, y1, a - 0.09, a + 0.09, o),
      h = (s, f, y) =>
        ax === 'x'
          ? bx(b, s, f, y - 0.09, y + 0.09, e - 0.045, e + 0.045, o)
          : bx(b, e - 0.045, e + 0.045, y - 0.09, y + 0.09, s, f, o),
      tr = trous.filter(t => t[2] < y1 && t[3] > y0),
      P = [a0 + 0.09, a1 - 0.09];
    for (const t of tr) P.push(t[0] - 0.09, t[1] + 0.09);
    P.sort((p, q) => p - q);
    for (const a of P) v(a);
    h(a0, a1, y0 + 0.09);
    h(a0, a1, y1 - 0.09);
    for (const t of tr) {
      if (t[2] > y0 + 0.3) h(t[0], t[1], t[2] - 0.09);
      if (t[3] < y1 - 0.3) h(t[0], t[1], t[3] + 0.09);
    }
    for (let i = 0; i < P.length - 1; i++) {
      const s = P[i] + 0.09,
        f = P[i + 1] - 0.09,
        l = f - s;
      if (l < 0.8 || tr.some(t => t[0] < f && t[1] > s)) continue;
      const hh = y1 - y0 - 0.36,
        an = Math.atan2(hh, l),
        len = Math.hypot(l, hh),
        m = (s + f) / 2,
        ym = (y0 + y1) / 2;
      for (const sg of croix ? [1, -1] : [i % 2 ? 1 : -1])
        b.add(K.box(len, 0.15, 0.08), {
          p: ax === 'x' ? [m, ym, e] : [e, ym, m],
          r: ax === 'x' ? [0, 0, sg * an] : [sg * an, PI / 2, 0],
          c: POUT,
          jit: 0.03
        });
    }
  };
  const fenetre = (b, d, ax, c, a, y0, y1, w, out, L, dor) => {
    const ry = ax === 'x' ? (out > 0 ? 0 : PI) : out > 0 ? PI / 2 : -PI / 2,
      G = { p: ax === 'x' ? [a, 0, c] : [c, 0, a], r: [0, ry, 0] },
      h = y1 - y0,
      ym = (y0 + y1) / 2,
      fc = dor ? OR : L >= 2 ? CREME : BOISD,
      fch = dor ? 's' : 'm';
    b.group(G, b => {
      bx(b, -w / 2, w / 2, y0, y1, -0.02, 0.02, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
      for (const sd of [1, -1]) {
        bx(b, sd * (w / 2) - 0.06, sd * (w / 2) + 0.06, y0, y1, -T / 2 - 0.03, T / 2 + 0.03, {
          c: fc,
          ch: fch,
          jit: 0
        });
        bx(
          b,
          -w / 2 - 0.06,
          w / 2 + 0.06,
          sd > 0 ? y1 - 0.06 : y0 - 0.06,
          sd > 0 ? y1 + 0.06 : y0 + 0.06,
          -T / 2 - 0.03,
          T / 2 + 0.03,
          { c: fc, ch: fch, jit: 0 }
        );
      }
      bx(b, -0.03, 0.03, y0, y1, -0.06, 0.06, { c: fc, ch: fch, jit: 0 });
      bx(b, -w / 2, w / 2, ym + h * 0.08 - 0.03, ym + h * 0.08 + 0.03, -0.06, 0.06, { c: fc, ch: fch, jit: 0 });
      bx(b, -w / 2 - 0.12, w / 2 + 0.12, y0 - 0.1, y0 - 0.02, T / 2 - 0.05, T / 2 + 0.16, {
        c: L >= 2 ? PIERL : BOISD,
        jit: 0
      });
      for (const sd of [1, -1])
        bx(b, sd * (w / 2 + 0.1), sd * (w + 0.12), y0, y1, T / 2 + 0.02, T / 2 + 0.07, {
          c: L >= 2 ? VOLET : BOIS,
          c2: L >= 2 ? VOLETL : BOISL,
          jit: 0.03
        });
      if (L >= 2) {
        bx(b, -w / 2 - 0.05, w / 2 + 0.05, y0 - 0.34, y0 - 0.12, T / 2 + 0.04, T / 2 + 0.3, {
          c: BOISD,
          c2: BOIS,
          jit: 0.03
        });
        for (let i = 0; i < 3; i++) {
          const x = -w / 2 + 0.12 + (i * (w - 0.24)) / 2;
          b.add(K.oct(0.1), { p: [x, y0 - 0.07, T / 2 + 0.17], s: [1, 0.8, 1], c: FEUIL, jit: 0.05 });
          b.add(K.oct(0.075), {
            p: [x + 0.03, y0 + 0.02, T / 2 + 0.2],
            c: FLEURS[(i + Math.round(Math.abs(a) * 3)) % 6],
            jit: 0.04
          });
        }
      }
    });
    if (d && L >= 2)
      d.group(G, d => {
        for (const sd of [1, -1])
          bx(d, sd * (w / 2 + 0.04), sd * (w / 2 + 0.34), y0 - 0.15, y1 + 0.2, -T / 2 - 0.1, -T / 2 - 0.04, {
            c: ROUGE,
            c2: ROUGEL,
            jit: 0.03
          });
        bx(d, -w / 2 - 0.4, w / 2 + 0.4, y1 + 0.22, y1 + 0.27, -T / 2 - 0.1, -T / 2 - 0.05, {
          c: dor ? OR : LAI,
          ch: 's',
          jit: 0
        });
      });
  };
  const toit = (b, y, ez, hp, xh, c, c2, cs, n) => {
    const al = Math.atan2(hp, ez),
      sl = Math.hypot(ez, hp) + 0.12;
    for (const sd of [1, -1]) {
      b.add(K.box(2 * xh, 0.22, sl), { p: [0, y + hp / 2, (sd * ez) / 2], r: [sd * al, 0, 0], c, c2, jit: 0.03 });
      for (let i = 0; i < n; i++) {
        const u = (i + 0.6) / (n + 0.4);
        b.add(K.box(2 * xh + 0.02, 0.07, 0.1), {
          p: [0, y + hp * (1 - u) + Math.cos(al) * 0.13, sd * (ez * u + Math.sin(al) * 0.13)],
          r: [sd * al, 0, 0],
          c: cs,
          jit: 0
        });
      }
    }
  };
  const pignon = (b, xc, y, zw, ez, hp, off, o) =>
    plaque(
      b,
      [
        [-zw, 0],
        [zw, 0],
        [zw, off + ((hp - off) * (ez - zw)) / ez],
        [0, hp],
        [-zw, off + ((hp - off) * (ez - zw)) / ez]
      ],
      T,
      { p: [xc, y, 0], ry: PI / 2, c: o.c, c2: o.c2, jit: 0.02 }
    );
  const massif = (b, x0, x1, z0, z1, y, n, s) => {
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n,
        x = x0 + (x1 - x0) * u + Math.sin(i * 2.3 + s) * 0.08,
        z = z0 + (z1 - z0) * ((i * 0.618 + s) % 1);
      b.add(K.oct(0.13), { p: [x, y + 0.1, z], s: [1, 0.8, 1], c: FEUIL, jit: 0.06 });
      b.add(K.oct(0.08), { p: [x + 0.04, y + 0.24, z - 0.03], c: FLEURS[(i + s) % 6], jit: 0.04 });
    }
  };

  const maison = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(721),
      d = K.make(722),
      fe = K.make(723),
      fu = K.make(724),
      di = K.make(725),
      col = [],
      cmb = L >= 2,
      et = L >= 3,
      dor = L >= 6,
      YR = et ? YC + HE : YC,
      ZE = et ? ZO + 0.25 : ZO,
      EZ = ZE + EX,
      RC = dor ? ARDO : cmb ? TUIL : BARD,
      RC2 = dor ? ARDOL : cmb ? TUILL : BARDL,
      RS = dor ? 0x3a4456 : cmb ? 0x9a4430 : 0x5a4029,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.45));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };
    let haut = YR + HP,
      lamp = [-1.9, FY + 2.0, ZO + 1.0];

    bx(b, -WO - 0.05, WO + 0.05, 0, FY - 0.04, ZBO - 0.05, ZO + 0.05, { c: PIERD, c2: PIER });
    bx(d, -W, W, FY - 0.04, FY, ZJ, ZI, { c: PLAND, c2: PLAN, jit: 0.01 });
    for (let i = 0; i < 9; i++)
      bx(d, -W + 0.42 + i * 0.84, -W + 0.44 + i * 0.84, FY, FY + 0.004, ZJ, ZI, { c: 0x6e4a26, jit: 0 });
    bx(b, -1.5, 1.5, 0, FY - 0.03, ZO, ZO + 0.7, { c: cmb ? PIER : BOISD, c2: cmb ? PIERL : BOIS });
    bx(b, -1.55, 1.55, FY - 0.04, FY, ZO, ZO + 0.72, { c: cmb ? PIERL : PLAN, jit: 0.02 });
    bx(b, -1.2, 1.2, 0, FY / 2, ZO + 0.7, ZO + 1.2, { c: cmb ? PIER : BOISD, c2: cmb ? PIERL : PLAN });
    for (const sd of [1, -1]) chaine(sd * WC, ZB, sd * WC, ZF, 0.45);
    chaine(-WC, ZB, WC, ZB, 0.45);
    for (const sd of [1, -1]) chaine(sd * (DP + 0.45), ZF, sd * WC, ZF, 0.45);

    if (!cmb) {
      rondins(b, 'x', ZF, -WC, WC, OF, 0);
      rondins(b, 'x', ZB, -WC, WC, OB.concat([[-0.75, 0.75, FY + 0.05, YC]]), 0);
      rondins(b, 'z', -WC, ZB, ZF, OL, 0.15);
      rondins(b, 'z', WC, ZB, ZF, OR_, 0.15);
      bx(b, -0.75, 0.75, FY, YC, ZB - T / 2, ZB + T / 2, { c: PIERD, c2: PIER });
      for (const z of [ZF, ZB])
        bx(b, -WO, WO, YC - 0.12, YC + 0.4, z - T / 2 - 0.02, z + T / 2 + 0.02, { c: RON, jit: 0.04 });
    } else {
      const ys = FY + 0.75,
        Wm = (ax, c, a0, a1, tr, out) => {
          mur(b, ax, c, a0, a1, 0, ys, T + 0.1, tr, { c: PIERD, c2: PIER, jit: 0.04 });
          mur(b, ax, c, a0, a1, ys, YC + (ax === 'x' ? 0.4 : 0.28), T, tr, { c: CREPID, jit: 0.015 });
          colombage(b, ax, c, out, a0, a1, ys, YC + 0.28, tr, false);
        };
      Wm('x', ZF, -WO, WO, OF, 1);
      Wm('x', ZB, -WO, WO, OB, -1);
      Wm('z', -WC, ZB + T / 2, ZF - T / 2, OL, -1);
      Wm('z', WC, ZB + T / 2, ZF - T / 2, OR_, 1);
      for (const sd of [1, -1]) {
        bx(d, sd * (W - 0.03), sd * W, FY, FY + 1.0, ZJ, ZI, { c: BOISD, c2: BOIS, jit: 0.02 });
        bx(d, sd * DP, sd * W, FY, FY + 1.0, ZI - 0.03, ZI, { c: BOISD, c2: BOIS, jit: 0.02 });
        bx(d, sd * (W - 0.05), sd * W, FY + 0.98, FY + 1.04, ZJ, ZI, { c: POUT, jit: 0 });
      }
      bx(d, -W, W, FY, FY + 1.0, ZJ, ZJ + 0.03, { c: BOISD, c2: BOIS, jit: 0.02 });
    }
    if (et) {
      bx(b, -WO - 0.1, WO + 0.1, YC + 0.0, YC + 0.28, -ZE - 0.02, ZE + 0.02, { c: POUT, c2: BOISD, jit: 0.03 });
      for (const sd of [1, -1])
        for (let i = 0; i < 7; i++) {
          const x = -3.6 + i * 1.2;
          b.add(K.box(0.16, 0.34, 0.36, 1, 0.3), {
            p: [x, YC - 0.15, sd * (ZO + 0.12)],
            r: [0, sd > 0 ? 0 : PI, 0],
            c: POUT,
            jit: 0.03
          });
        }
      const OEF = [
          [-2.95, -2.05, YC + 0.85, YC + 1.95],
          [-0.55, 0.55, YC + 0.3, YC + 2.15],
          [2.05, 2.95, YC + 0.85, YC + 1.95]
        ],
        OEB = [
          [-2.95, -2.05, YC + 0.85, YC + 1.95],
          [2.05, 2.95, YC + 0.85, YC + 1.95]
        ],
        OES = [[-0.5, 0.5, YC + 0.85, YC + 1.95]],
        y0 = YC + 0.28,
        y1 = YR + 0.42;
      for (const sd of [1, -1]) {
        const z = sd * (ZE - T / 2);
        mur(b, 'x', z, -WO, WO, y0, y1, T, sd > 0 ? OEF : OEB, { c: CREPI, jit: 0.015 });
        colombage(b, 'x', z, sd, -WO, WO, y0, y1, sd > 0 ? OEF : OEB, true);
        mur(b, 'z', sd * WC, -ZE + T, ZE - T, y0, YR, T, OES, { c: CREPI, jit: 0.015 });
        colombage(b, 'z', sd * WC, sd, -ZE + T, ZE - T, y0, YR, OES, true);
        for (const q of sd > 0 ? OEF : OEB)
          if (q[1] - q[0] < 1) fenetre(b, null, 'x', z, (q[0] + q[1]) / 2, q[2], q[3], 0.9, sd, L, dor);
        fenetre(b, null, 'z', sd * WC, 0, YC + 0.85, YC + 1.95, 1.0, sd, L, dor);
      }
      bx(b, -0.55, 0.55, YC + 0.3, YC + 2.15, ZE - T / 2 - 0.02, ZE - T / 2 + 0.02, {
        c: VITRE,
        c2: VITREL,
        ch: 'g',
        jit: 0
      });
      for (const x of [-0.55, 0, 0.55])
        bx(b, x - 0.05, x + 0.05, YC + 0.3, YC + 2.15, ZE - T / 2 - 0.06, ZE - T / 2 + 0.06, {
          c: dor ? OR : CREME,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      bx(b, -0.62, 0.62, YC + 2.15, YC + 2.25, ZE - T, ZE, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      const zb0 = ZE,
        zb1 = ZE + 1.05;
      bx(b, -1.8, 1.8, YC + 0.06, YC + 0.24, zb0 - 0.1, zb1, { c: PLAND, c2: PLAN });
      for (let i = 0; i <= 12; i++)
        bx(b, -1.75 + i * 0.29 - 0.03, -1.75 + i * 0.29 + 0.03, YC + 0.24, YC + 1.15, zb1 - 0.08, zb1 - 0.02, {
          c: BOISD,
          jit: 0.02
        });
      for (const sd of [1, -1])
        for (let i = 0; i < 3; i++)
          bx(b, sd * 1.77 - 0.03, sd * 1.77 + 0.03, YC + 0.24, YC + 1.15, zb0 + 0.12 + i * 0.3, zb0 + 0.18 + i * 0.3, {
            c: BOISD,
            jit: 0.02
          });
      bx(b, -1.82, 1.82, YC + 1.12, YC + 1.22, zb1 - 0.11, zb1 + 0.01, {
        c: dor ? OR : BOIS,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      for (const sd of [1, -1])
        bx(b, sd * 1.82 - 0.06, sd * 1.82 + 0.06, YC + 1.12, YC + 1.22, zb0, zb1, {
          c: dor ? OR : BOIS,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      bx(b, -1.6, 1.6, YC + 1.0, YC + 1.2, zb1 + 0.01, zb1 + 0.26, { c: BOISD, c2: BOIS });
      massif(b, -1.5, 1.5, zb1 + 0.14, zb1 + 0.14, YC + 1.12, 9, 2);
      for (const sd of [1, -1]) {
        bx(b, sd * 1.65 - 0.1, sd * 1.65 + 0.1, 0, YC + 0.06, zb1 - 0.2, zb1, { c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.12, 0.5, 0.5, 1, 0.25), { p: [sd * 1.65, YC - 0.2, zb1 - 0.35], r: [0, PI, 0], c: POUT, jit: 0 });
        cerc(sd * 1.65, zb1 - 0.1, 0.22);
      }
      if (dor) {
        plaque(
          b,
          [
            [-0.35, 0.45],
            [0.35, 0.45],
            [0.35, 0],
            [0, -0.42],
            [-0.35, 0]
          ],
          0.06,
          { p: [0, YC + 0.68, zb1 + 0.04], c: ORD, c2: OR, ch: 's', jit: 0 }
        );
        ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'].forEach((e, i) =>
          b.add(K.oct(0.06), {
            p: [-0.18 + (i % 3) * 0.18, YC + 0.82 - Math.floor(i / 3) * 0.2, zb1 + 0.09],
            c: K.EL[e].main,
            ch: 'g',
            jit: 0
          })
        );
      }
    }
    if (et)
      for (const sd of [1, -1])
        bx(b, -WO, WO, YR - 0.1, YR + 0.42, sd * (ZE - T / 2) - T / 2 - 0.02, sd * (ZE - T / 2) + T / 2 + 0.02, {
          c: POUT,
          jit: 0.03
        });
    for (const sd of [1, -1]) {
      pignon(b, sd * WC, YR, ZE, EZ, HP, 0.28, { c: cmb ? CREPI : BOIS, c2: cmb ? CREPID : BOISL });
      if (!cmb)
        for (let i = -3; i <= 3; i++)
          bx(
            b,
            sd * (WC + T / 2) - 0.03,
            sd * (WC + T / 2) + 0.03,
            YR + 0.28,
            YR + 0.28 + (HP - 0.28) * (1 - Math.abs(i) / 3.6),
            i * 0.95 - 0.05,
            i * 0.95 + 0.05,
            { c: BOISD, jit: 0 }
          );
      else {
        bx(b, sd * (WC + T / 2 + 0.01) - 0.04, sd * (WC + T / 2 + 0.01) + 0.04, YR + 0.3, YR + HP - 0.1, -0.09, 0.09, {
          c: POUT,
          jit: 0
        });
        b.add(K.cyl(0.32, 0.32, 0.1, 10), {
          p: [sd * (WC + T / 2), YR + 1.2, 0],
          r: [0, 0, PI / 2],
          c: VITRE,
          c2: VITREL,
          ch: 'g',
          jit: 0
        });
        b.add(K.torus(0.33, 0.05, 4, 12), {
          p: [sd * (WC + T / 2 + 0.02), YR + 1.2, 0],
          r: [0, PI / 2, 0],
          c: dor ? OR : POUT,
          ch: dor ? 's' : 'm',
          jit: 0
        });
      }
    }

    toit(b, YR + 0.28, EZ, HP - 0.28, WO + 0.4, RC, RC2, RS, cmb ? 6 : 4);
    bx(b, -WO - 0.45, WO + 0.45, YR + HP - 0.12, YR + HP + 0.06, -0.16, 0.16, { c: dor ? 0x3a4456 : RS, jit: 0 });
    if (dor) {
      for (let i = 0; i <= 12; i++)
        b.add(K.cone(0.06, 0.26, 4), {
          p: [-WO - 0.2 + (i * (2 * WO + 0.4)) / 12, YR + HP + 0.19, 0],
          c: OR,
          ch: 's',
          jit: 0
        });
      for (const sd of [1, -1]) {
        b.add(K.sph(0.13, 8, 5), { p: [sd * (WO + 0.38), YR + HP + 0.22, 0], c: OR, ch: 's', jit: 0 });
        b.add(K.cone(0.05, 0.6, 5), { p: [sd * (WO + 0.38), YR + HP + 0.62, 0], c: OR, ch: 's', jit: 0 });
      }
      haut = Math.max(haut, YR + HP + 0.92);
      for (const sd of [1, -1]) {
        const x = sd * 2.6,
          zf = EZ * 0.52,
          yb = YR + 0.28 + (HP - 0.28) * (1 - zf / EZ);
        bx(b, x - 0.5, x + 0.5, yb - 0.3, yb + 0.85, zf - 1.1, zf, { c: CREPI, jit: 0.02 });
        bx(b, x - 0.32, x + 0.32, yb - 0.1, yb + 0.7, zf - 0.02, zf + 0.03, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        bx(b, x - 0.04, x + 0.04, yb - 0.1, yb + 0.7, zf, zf + 0.06, { c: OR, ch: 's', jit: 0 });
        for (const k of [1, -1])
          b.add(K.box(0.84, 0.12, 1.3), {
            p: [x + k * 0.35, yb + 1.08, zf - 0.55],
            r: [0, 0, -k * 0.75],
            c: ARDO,
            c2: ARDOL,
            jit: 0.03
          });
        b.add(K.cone(0.04, 0.4, 4), { p: [x, yb + 1.5, zf - 0.05], c: OR, ch: 's', jit: 0 });
      }
    }

    const YT = YR + HP + 0.9,
      zc = ZBO - 0.37;
    bx(b, -0.72, 0.72, 0, YT - 0.2, ZBO - 0.74, ZBO, { c: PIERD, c2: PIERL, jit: 0.05 });
    bx(b, -0.84, 0.84, YT - 0.2, YT, ZBO - 0.86, ZBO + 0.12, { c: dor ? 0x3a4456 : PIERD, jit: 0 });
    for (let i = 0; i < Math.floor(YT / 0.9); i++)
      bx(b, -0.74, 0.74, 0.5 + i * 0.9, 0.56 + i * 0.9, ZBO - 0.76, ZBO - 0.1, { c: PIER, jit: 0 });
    for (const x of [-0.25, 0.25])
      b.add(K.cyl(0.14, 0.16, 0.4, 7), { p: [x, YT + 0.2, zc], c: 0xb5553a, c2: 0xd27350, jit: 0 });
    cerc(0, zc, 0.75);
    for (let i = 0; i < 4; i++)
      fu.add(K.ico(0.22 + i * 0.09, 0), {
        p: [Math.sin(i * 2.1) * 0.16 * i, YT + 0.5 + i * 0.5, zc + Math.cos(i * 2.1) * 0.12 * i],
        r: [i, i * 2, 0],
        c: K.mix(0xb8b6c0, 0xf4f4f8, i / 4),
        jit: 0.04
      });
    haut = Math.max(haut, YT + 0.4);

    {
      const zf = ZO + 0.03;
      for (const sd of [1, -1])
        bx(b, sd * DP - 0.08, sd * DP + 0.08, FY, FY + DH + 0.1, ZF - T / 2 - 0.03, zf + 0.03, {
          c: cmb ? POUT : BOISD,
          jit: 0
        });
      bx(b, -DP - 0.12, DP + 0.12, FY + DH, FY + DH + 0.18, ZF - T / 2 - 0.03, zf + 0.05, {
        c: cmb ? POUT : BOISD,
        jit: 0
      });
      for (const sd of [1, -1]) {
        bx(d, sd * (DP + 0.03), sd * (2 * DP - 0.02), FY + 0.02, FY + DH - 0.02, ZI - 0.1, ZI - 0.03, {
          c: cmb ? 0x2f5f8f : BOISD,
          c2: cmb ? 0x4a7ab0 : BOIS,
          jit: 0.02
        });
        for (const y of [0.45, 1.85])
          bx(d, sd * (DP + 0.06), sd * (2 * DP - 0.06), FY + y, FY + y + 0.08, ZI - 0.13, ZI - 0.09, {
            c: FER,
            ch: 's',
            jit: 0
          });
        d.add(K.torus(0.06, 0.02, 3, 8), {
          p: [sd * (2 * DP - 0.15), FY + 1.15, ZI - 0.14],
          c: dor ? OR : LAI,
          ch: 's',
          jit: 0
        });
      }
      if (!cmb) {
        bx(b, -1.95, -1.83, 0, FY + 2.0, ZO + 0.94, ZO + 1.06, { c: BOISD, jit: 0.03 });
        bx(b, -1.95, -1.5, FY + 1.9, FY + 1.98, ZO + 0.96, ZO + 1.04, { c: BOISD, jit: 0 });
        bx(b, -1.68, -1.48, FY + 1.6, FY + 1.86, ZO + 0.9, ZO + 1.1, { c: VITRE, ch: 'g', jit: 0 });
        bx(b, -1.72, -1.44, FY + 1.86, FY + 1.92, ZO + 0.86, ZO + 1.14, { c: FER, jit: 0 });
        lamp = [-1.58, FY + 1.73, ZO + 1.0];
        cerc(-1.89, ZO + 1.0, 0.2);
        b.add(K.box(2 * DP + 1.0, 0.1, 1.1), {
          p: [0, FY + DH + 0.55, ZO + 0.5],
          r: [0.42, 0, 0],
          c: BARD,
          c2: BARDL,
          jit: 0.03
        });
        for (const sd of [1, -1])
          b.add(K.box(0.08, 0.08, 0.9), {
            p: [sd * (DP + 0.3), FY + DH + 0.2, ZO + 0.35],
            r: [0.75, 0, 0],
            c: BOISD,
            jit: 0
          });
      } else {
        for (const sd of L >= 4 ? [1, -1] : [-1]) {
          bx(b, sd * 1.2 - 0.04, sd * 1.2 + 0.04, FY + 2.2, FY + 2.28, zf, zf + 0.3, { c: FER, jit: 0 });
          b.add(K.cyl(0.08, 0.06, 0.24, 6), {
            p: [sd * 1.2, FY + 2.0, zf + 0.3],
            c: VITRE,
            c2: VITREL,
            ch: 'g',
            jit: 0
          });
          b.add(K.cone(0.13, 0.14, 6), {
            p: [sd * 1.2, FY + 2.19, zf + 0.3],
            c: dor ? OR : FER,
            ch: dor ? 's' : 'm',
            jit: 0
          });
          b.add(K.cyl(0.07, 0.07, 0.04, 6), {
            p: [sd * 1.2, FY + 1.86, zf + 0.3],
            c: dor ? OR : FER,
            ch: dor ? 's' : 'm',
            jit: 0
          });
        }
        lamp = [-1.2, FY + 2.0, zf + 0.3];
        if (!et) {
          b.add(K.box(2 * DP + 0.9, 0.12, 1.0), {
            p: [0, FY + DH + 0.5, ZO + 0.45],
            r: [0.45, 0, 0],
            c: TUIL,
            c2: TUILL,
            jit: 0.03
          });
          for (const sd of [1, -1])
            b.add(K.box(0.1, 0.1, 0.8), {
              p: [sd * (DP + 0.25), FY + DH + 0.15, ZO + 0.3],
              r: [0.8, 0, 0],
              c: POUT,
              jit: 0
            });
        }
      }
    }

    for (const q of OF.slice(1)) fenetre(b, d, 'x', ZF, (q[0] + q[1]) / 2, q[2], q[3], 1.0, 1, L, dor);
    for (const q of OB) fenetre(b, d, 'x', ZB, (q[0] + q[1]) / 2, q[2], q[3], 0.8, -1, L, dor);
    fenetre(b, d, 'z', -WC, 0.9, FY + 1.0, FY + 2.1, 1.0, -1, L, dor);
    fenetre(b, d, 'z', WC, 0.1, FY + 1.0, FY + 2.1, 1.0, 1, L, dor);

    {
      bx(b, WO, WO + 0.75, 0, 0.08, -2.7, -0.5, { c: PLAND, jit: 0.02 });
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 7; i++) {
          if (r === 3 && (i < 1 || i > 5)) continue;
          b.add(K.cyl(0.13, 0.13, 0.6, 6), {
            p: [WO + 0.37, 0.2 + r * 0.24, -2.5 + i * 0.29 + (r % 2) * 0.14],
            r: [0, 0, PI / 2],
            c: i % 3 ? 0x9a6b3c : 0xc7955a,
            jit: 0.08
          });
        }
      bx(b, WO, WO + 0.08, 0, 1.4, -2.72, -2.62, { c: BOISD, jit: 0 });
      bx(b, WO + 0.68, WO + 0.76, 0, 1.15, -2.72, -2.62, { c: BOISD, jit: 0 });
      bx(b, WO + 0.68, WO + 0.76, 0, 1.15, -0.58, -0.48, { c: BOISD, jit: 0 });
      b.add(K.box(1.0, 0.07, 2.4), { p: [WO + 0.42, 1.3, -1.6], r: [0, 0, -0.35], c: RC, c2: RC2, jit: 0.03 });
      chaine(WO + 0.4, -2.5, WO + 0.4, -0.7, 0.42);
      b.add(K.cyl(0.3, 0.34, 0.55, 9), { p: [5.0, 0.27, 2.4], c: BOIS, c2: 0xc7955a, jit: 0.04 });
      b.add(K.box(0.05, 0.5, 0.05), { p: [5.08, 0.75, 2.4], r: [0, 0, -0.5], c: BOISL, jit: 0 });
      b.add(K.box(0.04, 0.16, 0.2), { p: [4.96, 0.58, 2.4], c: PAL.steel, ch: 's', jit: 0 });
      cerc(5.0, 2.4, 0.38);
      b.add(K.cyl(0.36, 0.32, 0.85, 10), { p: [4.7, 0.43, -3.15], c: BOIS, c2: BOISL, jit: 0.03 });
      for (const y of [0.18, 0.68])
        b.add(K.torus(0.35, 0.025, 3, 12), { p: [4.7, y, -3.15], r: [PI / 2, 0, 0], c: FER, jit: 0 });
      b.add(K.cyl(0.3, 0.3, 0.02, 10), { p: [4.7, 0.83, -3.15], c: 0x2e5f8a, ch: 's', jit: 0 });
      cerc(4.7, -3.15, 0.45);
    }

    if (L >= 4) {
      const yt = YR + 0.9;
      b.add(K.cyl(TR + 0.08, TR + 0.12, 1.0, 14), { p: [TX, 0.5, TZ], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.cyl(TR, TR, yt - 1.0, 14), { p: [TX, 1.0 + (yt - 1.0) / 2, TZ], c: CREPID, c2: CREPI, jit: 0.015 });
      b.add(K.cyl(TR + 0.18, TR + 0.05, 0.4, 14), { p: [TX, yt + 0.2, TZ], c: POUT, c2: BOISD, jit: 0.03 });
      for (let i = 0; i < 4; i++) {
        const a = -1.75 + i * 0.85,
          y = 1.9 + i * 1.4;
        if (y + 0.8 > yt) continue;
        b.group({ p: [TX + Math.sin(a) * TR, 0, TZ + Math.cos(a) * TR], r: [0, a, 0] }, b => {
          bx(b, -0.24, 0.24, y, y + 0.75, -0.04, 0.03, { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          bx(b, -0.3, 0.3, y + 0.75, y + 0.85, -0.05, 0.08, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
          bx(b, -0.32, 0.32, y - 0.1, y, -0.05, 0.14, { c: PIERL, jit: 0 });
          bx(b, -0.03, 0.03, y, y + 0.75, -0.05, 0.05, { c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
        });
      }
      b.add(K.cone(TR + 0.45, 3.4, 14), { p: [TX, yt + 0.4 + 1.7, TZ], c: RC, c2: RC2, jit: 0.03 });
      b.add(K.cyl(TR + 0.47, TR + 0.5, 0.12, 14), { p: [TX, yt + 0.42, TZ], c: RS, jit: 0 });
      const yp = yt + 0.4 + 3.4;
      b.add(K.sph(0.13, 8, 5), { p: [TX, yp + 0.05, TZ], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.cyl(0.025, 0.025, 1.0, 5), { p: [TX, yp + 0.5, TZ], c: dor ? OR : FER, ch: 's', jit: 0 });
      haut = Math.max(haut, yp + 1.0);
      if (dor) {
        const yg = yp + 0.75;
        b.add(K.box(0.9, 0.04, 0.04), { p: [TX, yg, TZ], r: [0, 0.6, 0], c: OR, ch: 's', jit: 0 });
        b.add(K.cone(0.08, 0.2, 4), {
          p: [TX + Math.cos(0.6) * 0.48, yg, TZ - Math.sin(0.6) * 0.48],
          r: [0, 0.6, -PI / 2],
          c: OR,
          ch: 's',
          jit: 0
        });
        for (let k = 0; k < 4; k++)
          b.add(K.box(0.6, 0.03, 0.03), { p: [TX, yg - 0.22, TZ], r: [0, (k * PI) / 4, 0], c: ORD, ch: 's', jit: 0 });
        b.group({ p: [TX, yg + 0.05, TZ], r: [0, 0.6, 0] }, b => {
          b.add(K.box(0.36, 0.22, 0.05, 0.8, 1), { p: [0, 0.2, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
          b.add(K.box(0.1, 0.22, 0.05), { p: [0.18, 0.38, 0], c: OR, ch: 's', jit: 0 });
          b.add(K.cone(0.06, 0.12, 4), { p: [0.18, 0.55, 0], c: 0xd9503f, ch: 's', jit: 0 });
          plaque(
            b,
            [
              [-0.16, 0.1],
              [-0.32, 0.5],
              [-0.12, 0.3],
              [-0.05, 0.12]
            ],
            0.04,
            { p: [0, 0.12, 0], c: OR, c2: 0xfff2c4, ch: 's', jit: 0 }
          );
          b.add(K.box(0.03, 0.14, 0.03), { p: [0, 0.04, 0], c: OR, ch: 's', jit: 0 });
        });
        haut = Math.max(haut, yg + 0.7);
      }
      cerc(TX, TZ, TR + 0.15);
    }

    if (L >= 5) {
      const n = 40,
        a0 = GA,
        a1 = 2 * PI - GA,
        pc = dor ? FER : 0xf2efe6,
        pc2 = dor ? OR : 0xffffff,
        pt = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n,
          [x, z] = pt(a, RF);
        b.add(K.box(0.12, 1.05, 0.12, 0.4, 0.4), {
          p: [x, 0.52, z],
          r: [0, a, 0],
          c: pc,
          c2: pc2,
          ch: dor ? 's' : 'm',
          jit: 0.02
        });
        if (i === n) continue;
        const am = a0 + ((a1 - a0) * (i + 0.5)) / n,
          [mx, mz] = pt(am, RF),
          len = (RF * (a1 - a0)) / n;
        b.add(K.box(len, 0.07, 0.05), { p: [mx, 0.72, mz], r: [0, am, 0], c: pc, jit: 0 });
        b.add(K.box(len, 0.07, 0.05), { p: [mx, 0.32, mz], r: [0, am, 0], c: pc, jit: 0 });
        for (const k of [-0.25, 0.25]) {
          const [px, pz] = pt(am + (k * len) / RF, RF);
          b.add(K.box(0.08, 0.92, 0.04, 0.3, 1), {
            p: [px, 0.46, pz],
            r: [0, am, 0],
            c: pc,
            c2: pc2,
            ch: dor ? 's' : 'm',
            jit: 0.02
          });
        }
      }
      for (let i = 0; i <= 96; i++) {
        const a = a0 + ((a1 - a0) * i) / 96,
          [x, z] = pt(a, RF);
        cerc(x, z, 0.28);
      }
      for (const sd of [1, -1]) {
        const [x, z] = pt(sd * GA, RF);
        bx(b, x - 0.24, x + 0.24, 0, 1.35, z - 0.24, z + 0.24, { c: PIERD, c2: PIERL, jit: 0.04 });
        bx(b, x - 0.3, x + 0.3, 1.35, 1.47, z - 0.3, z + 0.3, { c: PIERL, jit: 0 });
        if (dor) {
          b.add(K.sph(0.2, 8, 6), { p: [x, 1.72, z], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.cone(0.16, 0.22, 6), { p: [x, 2.0, z], c: OR, ch: 's', jit: 0 });
          for (let k = 0; k < 4; k++)
            b.add(K.box(0.03, 0.4, 0.03), {
              p: [x + Math.sin(k * 1.57) * 0.19, 1.7, z + Math.cos(k * 1.57) * 0.19],
              c: OR,
              ch: 's',
              jit: 0
            });
        } else b.add(K.sph(0.16, 8, 5, { t1: PI / 2 }), { p: [x, 1.47, z], c: PIERL, jit: 0 });
        cerc(x, z, 0.38);
        b.group({ p: [x - sd * 0.25, 0, z - 0.1], r: [0, -sd * 1.25, 0] }, b => {
          for (const y of [0.3, 0.85]) bx(b, -sd * 0.05, -sd * 1.1, y, y + 0.07, -0.025, 0.025, { c: pc, jit: 0 });
          for (let k = 0; k < 5; k++)
            b.add(K.box(0.07, 0.95, 0.035, 0.3, 1), {
              p: [-sd * (0.12 + k * 0.22), 0.52, 0],
              c: pc,
              c2: pc2,
              ch: dor ? 's' : 'm',
              jit: 0.02
            });
        });
      }
      for (let i = 0; i < 4; i++)
        b.add(K.cyl(0.42, 0.45, 0.06, 8), {
          p: [i % 2 ? 0.12 : -0.1, 0.03, ZO + 1.65 + i * 0.68],
          c: PIERL,
          c2: 0xc9ced4,
          jit: 0.04
        });
      for (const sd of [1, -1]) {
        bx(b, sd * 1.85, sd * 3.7, 0, 0.12, ZO + 0.05, ZO + 0.65, { c: TERRE, jit: 0.03 });
        massif(b, sd * 1.95, sd * 3.6, ZO + 0.2, ZO + 0.5, 0.12, 6, sd > 0 ? 1 : 4);
      }
      {
        const x = -5.5,
          z = -3.7;
        b.add(K.cyl(0.72, 0.78, 0.8, 12, { open: true }), { p: [x, 0.4, z], c: PIERD, c2: PIERL, jit: 0.05 });
        b.add(K.cyl(0.56, 0.56, 0.8, 12, { open: true }), { p: [x, 0.4, z], c: PIERD, jit: 0.03 });
        b.add(K.torus(0.65, 0.1, 4, 14), { p: [x, 0.82, z], r: [PI / 2, 0, 0], c: PIERL, jit: 0.03 });
        b.add(K.cyl(0.56, 0.56, 0.02, 12), { p: [x, 0.5, z], c: 0x1d3f5e, ch: 's', jit: 0 });
        for (const sd of [1, -1])
          bx(b, x - 0.06, x + 0.06, 0.8, 2.1, z + sd * 0.62 - 0.06, z + sd * 0.62 + 0.06, { c: BOISD, jit: 0.02 });
        for (const sd of [1, -1])
          b.add(K.box(1.1, 0.06, 0.95), {
            p: [x + sd * 0.38, 2.32, z],
            r: [0, 0, -sd * 0.6],
            c: RC,
            c2: RC2,
            jit: 0.03
          });
        b.add(K.cyl(0.08, 0.08, 1.25, 7), { p: [x, 1.75, z], r: [PI / 2, 0, 0], c: BOIS, jit: 0 });
        b.add(K.box(0.04, 0.35, 0.04), { p: [x, 1.6, z + 0.7], c: FER, jit: 0 });
        b.add(K.cyl(0.003, 0.003, 0.5, 3), { p: [x, 1.45, z], c: PAL.rope, jit: 0 });
        b.add(K.cyl(0.13, 0.1, 0.22, 8), { p: [x, 1.12, z], c: BOIS, c2: BOISL, jit: 0 });
        cerc(x, z, 0.95);
      }
      for (const [z0, z1] of [
        [-2.6, -0.8],
        [-0.4, 1.4]
      ]) {
        bx(b, 5.2, 6.8, 0, 0.3, z0, z1, { c: BOISD, c2: BOIS, jit: 0.03 });
        bx(b, 5.28, 6.72, 0.29, 0.33, z0 + 0.08, z1 - 0.08, { c: TERRE, jit: 0.03 });
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 4; i++) {
            const x = 5.5 + r * 0.5,
              z = z0 + 0.3 + i * ((z1 - z0 - 0.6) / 3),
              k = (r + (z0 < -1 ? 0 : 1)) % 3;
            if (k === 0)
              b.add(K.ico(0.17, 0), { p: [x, 0.42, z], s: [1, 0.75, 1], c: 0x6fbd5d, c2: 0xa8e08a, jit: 0.06 });
            else if (k === 1) {
              b.add(K.cone(0.05, 0.16, 4), { p: [x, 0.36, z], r: [PI, 0, 0], c: 0xff8a2a, jit: 0 });
              b.add(K.cone(0.08, 0.22, 4), { p: [x, 0.5, z], c: 0x5fae4a, jit: 0.05 });
            } else if (i % 2)
              b.add(K.ico(0.2, 0), { p: [x, 0.45, z], s: [1, 0.7, 1], c: 0xe07a22, c2: 0xffa040, jit: 0.04 });
            else b.add(K.oct(0.14), { p: [x, 0.42, z], c: 0x4f9a4c, jit: 0.06 });
          }
        chaine(6.0, z0 + 0.4, 6.0, z1 - 0.4, 0.62);
      }
      {
        const x = 6.2,
          z = -3.55;
        b.add(K.cyl(0.04, 0.04, 1.9, 5), { p: [x, 0.95, z], c: BOISD, jit: 0 });
        bx(b, x - 0.6, x + 0.6, 1.35, 1.42, z - 0.03, z + 0.03, { c: BOISD, jit: 0 });
        b.add(K.box(0.42, 0.6, 0.22, 0.8, 0.9), { p: [x, 1.25, z], c: 0x6a5acd, c2: 0x8e80e0, jit: 0.05 });
        for (const sd of [1, -1])
          b.add(K.box(0.4, 0.14, 0.14), { p: [x + sd * 0.38, 1.38, z], c: 0x6a5acd, jit: 0.05 });
        b.add(K.ico(0.16, 0), { p: [x, 1.72, z], c: 0xe8c890, jit: 0.04 });
        b.add(K.cone(0.3, 0.26, 8), { p: [x, 1.88, z], c: 0xd9b45a, c2: 0xe8cc70, jit: 0.04 });
        cerc(x, z, 0.22);
      }
      {
        const x = 3.4,
          z = -5.3;
        b.add(K.cyl(0.14, 0.2, 2.0, 7), { p: [x, 1.0, z], c: PAL.bark, c2: PAL.barkD, jit: 0.04 });
        b.add(K.ico(1.25, 1), { p: [x, 2.85, z], s: [1, 0.85, 1], c: PAL.leafD, c2: PAL.leafL, jit: 0.06 });
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4,
            r = 0.9 + (i % 3) * 0.15;
          b.add(K.ico(0.1, 0), {
            p: [x + Math.sin(a) * r, 2.5 + (i % 4) * 0.25, z + Math.cos(a) * r],
            c: 0xd9302a,
            jit: 0.04
          });
        }
        cerc(x, z, 0.4);
      }
      bx(b, -4.95, -4.5, 0.42, 0.5, 0.2, 1.6, { c: BOIS, c2: BOISL, jit: 0.03 });
      for (const z of [0.3, 1.5]) bx(b, -4.9, -4.55, 0, 0.42, z - 0.05, z + 0.05, { c: BOISD, jit: 0 });
      bx(b, -5.0, -4.92, 0.5, 0.95, 0.2, 1.6, { c: BOIS, jit: 0.03 });
      chaine(-4.72, 0.3, -4.72, 1.5, 0.38);
    }
    if (dor)
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.28, 0.22, 0.45, 8), { p: [sd * 1.55, 0.22, ZO + 1.0], c: 0xb5553a, c2: 0xd27350, jit: 0.02 });
        b.add(K.ico(0.38, 1), { p: [sd * 1.55, 0.78, ZO + 1.0], c: 0x2f7d45, c2: 0x48a25a, jit: 0.05 });
        cerc(sd * 1.55, ZO + 1.0, 0.36);
      }

    bx(d, -W, W, YC - 0.1, YC, ZJ, ZI, { c: PLAND, jit: 0.02 });
    for (const x of [-1.9, 0, 1.9]) bx(d, x - 0.12, x + 0.12, YC - 0.36, YC - 0.1, ZJ, ZI, { c: POUT, jit: 0.03 });
    bx(d, -1.85, 1.85, FY, FY + 0.012, -1.45, 2.25, { c: dor ? 0x1f3d7a : 0x7a1f24, jit: 0 });
    bx(d, -1.65, 1.65, FY, FY + 0.016, -1.25, 2.05, { c: dor ? 0x2f5fa8 : 0xb03a34, jit: 0 });
    bx(d, -1.4, 1.4, FY, FY + 0.02, -1.0, 1.8, { c: dor ? 0x3a6fc0 : 0xc4573e, jit: 0 });
    b.add(K.cyl(0.55, 0.55, 0.024, 12), {
      p: [0, FY + 0.012, 0.4],
      c: dor ? OR : 0xe8c890,
      ch: dor ? 's' : 'm',
      jit: 0
    });

    {
      const z0 = ZJ,
        z1 = ZJ + 0.62;
      for (const sd of [1, -1]) bx(d, sd * 0.65, sd * 1.1, FY, FY + 1.15, z0, z1, { c: PIERD, c2: PIER, jit: 0.05 });
      bx(d, -1.1, 1.1, FY + 1.0, FY + 1.15, z0, z1, { c: PIER, jit: 0.03 });
      bx(d, -1.0, 1.0, FY + 1.28, YC - 0.1, z0, z1 - 0.06, {
        c: cmb ? CREPID : PIERD,
        c2: cmb ? CREPI : PIER,
        jit: 0.03
      });
      bx(d, -1.3, 1.3, FY + 1.15, FY + 1.3, z0, z1 + 0.14, { c: POUT, c2: BOISD, jit: 0.02 });
      bx(d, -0.65, 0.65, FY, FY + 1.0, z0, z0 + 0.05, { c: 0x2a2420, jit: 0 });
      bx(d, -1.35, 1.35, FY, FY + 0.06, z0, z1 + 0.42, { c: PIER, c2: PIERL, jit: 0.04 });
      for (const sd of [1, -1])
        bx(d, sd * 0.32 - 0.03, sd * 0.32 + 0.03, FY + 0.06, FY + 0.3, z0 + 0.25, z0 + 0.5, { c: FER, jit: 0 });
      for (const k of [-1, 1])
        d.add(K.cyl(0.08, 0.08, 0.75, 6), {
          p: [0, FY + 0.2 + (k > 0 ? 0.1 : 0), z0 + 0.32 + k * 0.06],
          r: [0, k * 0.3, PI / 2],
          c: 0x5a3a20,
          jit: 0.06
        });
      d.add(K.box(0.7, 0.04, 0.3), { p: [0, FY + 0.09, z0 + 0.32], c: 0xff7a2e, ch: 'g', jit: 0 });
      for (let i = 0; i < 5; i++)
        fe.add(K.cone(0.11 - (i % 2) * 0.03, 0.45 - (i % 2) * 0.12, 5), {
          p: [-0.24 + i * 0.12, FY + 0.45 - (i % 2) * 0.05, z0 + 0.32 + Math.sin(i * 2) * 0.04],
          c: i % 2 ? 0xff9d3c : 0xff6a2a,
          c2: 0xffe08a,
          ch: 'g',
          jit: 0
        });
      for (const sd of [1, -1]) {
        d.add(K.cyl(0.05, 0.07, 0.16, 6), { p: [sd * 0.95, FY + 1.38, z0 + 0.4], c: dor ? OR : LAI, ch: 's', jit: 0 });
        d.add(K.cyl(0.03, 0.03, 0.18, 5), { p: [sd * 0.95, FY + 1.55, z0 + 0.4], c: CREME, jit: 0 });
        d.add(K.oct(0.035), { p: [sd * 0.95, FY + 1.68, z0 + 0.4], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
      }
      d.add(K.box(0.24, 0.3, 0.12), { p: [0.6, FY + 1.45, z0 + 0.42], c: BOISD, c2: BOIS, jit: 0 });
      d.add(K.cyl(0.08, 0.08, 0.02, 10), { p: [0.6, FY + 1.48, z0 + 0.49], r: [PI / 2, 0, 0], c: CREME, jit: 0 });
      d.add(K.cyl(0.07, 0.05, 0.18, 7), { p: [-0.6, FY + 1.39, z0 + 0.4], c: 0x4f78b0, c2: 0x7aa0d0, ch: 's', jit: 0 });
      const fc = dor ? OR : BOISD,
        fch = dor ? 's' : 'm',
        t0 = TOILES[0],
        zz = t0[2] - 0.02;
      for (const sd of [1, -1]) {
        bx(
          d,
          sd * (t0[4] / 2) - 0.06,
          sd * (t0[4] / 2) + 0.06,
          t0[1] - t0[5] / 2 - 0.06,
          t0[1] + t0[5] / 2 + 0.06,
          zz - 0.02,
          zz + 0.05,
          { c: fc, ch: fch, jit: 0 }
        );
        bx(
          d,
          -t0[4] / 2 - 0.06,
          t0[4] / 2 + 0.06,
          t0[1] + sd * (t0[5] / 2 + 0.03) - 0.03,
          t0[1] + sd * (t0[5] / 2 + 0.03) + 0.03,
          zz - 0.02,
          zz + 0.05,
          { c: fc, ch: fch, jit: 0 }
        );
      }
      chaine(-1.0, ZJ + 0.45, 1.0, ZJ + 0.45, 0.42);
    }
    d.group({ p: [1.55, FY, -1.45], r: [0, -2.25, 0] }, d => {
      bx(d, -0.42, 0.42, 0.1, 0.45, -0.38, 0.38, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      bx(d, -0.36, 0.36, 0.45, 0.55, -0.3, 0.34, { c: ROUGEL, jit: 0.03 });
      bx(d, -0.42, 0.42, 0.45, 1.25, -0.42, -0.24, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      for (const sd of [1, -1])
        bx(d, sd * 0.42 - 0.1, sd * 0.42 + 0.06 * sd, 0.45, 0.72, -0.38, 0.38, { c: 0x7a1f24, c2: ROUGE, jit: 0.03 });
      for (const [x, z] of [
        [-0.35, -0.32],
        [0.35, -0.32],
        [-0.35, 0.32],
        [0.35, 0.32]
      ])
        bx(d, x - 0.04, x + 0.04, 0, 0.1, z - 0.04, z + 0.04, { c: BOISD, jit: 0 });
      bx(d, -0.3, 0.3, 0.56, 0.64, -0.1, 0.3, { c: 0xe8c890, jit: 0.02 });
    });
    cerc(1.55, -1.45, 0.55);
    d.add(K.cyl(0.24, 0.2, 0.3, 8), { p: [1.45, FY + 0.15, -2.85], c: 0xb58652, c2: 0xd9a86a, jit: 0.05 });
    for (let i = 0; i < 3; i++)
      d.add(K.cyl(0.06, 0.06, 0.4, 6), {
        p: [1.4 + i * 0.07, FY + 0.34, -2.85 + (i - 1) * 0.08],
        r: [0.4, 0, PI / 2 - 0.2],
        c: 0x9a6b3c,
        jit: 0.06
      });
    cerc(1.45, -2.85, 0.3);
    {
      const x = -0.55,
        z = -2.05,
        c = 0xe0903a,
        c2 = 0xf4b86a;
      d.add(K.cyl(0.32, 0.32, 0.03, 10), { p: [x, FY + 0.015, z], c: 0x6a4fb3, jit: 0 });
      d.add(K.sph(0.2, 8, 5), { p: [x, FY + 0.13, z], s: [1.25, 0.6, 0.95], c, c2, jit: 0.03 });
      d.add(K.ico(0.1, 1), { p: [x + 0.2, FY + 0.15, z + 0.08], c, c2, jit: 0.02 });
      for (const k of [-1, 1])
        d.add(K.cone(0.035, 0.08, 4), { p: [x + 0.22 + k * 0.05, FY + 0.26, z + 0.06], c, jit: 0 });
      d.add(
        K.tube(
          [
            [x - 0.2, FY + 0.06, z - 0.08],
            [x - 0.05, FY + 0.06, z - 0.2],
            [x + 0.15, FY + 0.06, z - 0.15]
          ],
          0.04,
          5
        ),
        { c, jit: 0 }
      );
      cerc(x, z, 0.3);
    }
    {
      const x0 = -W,
        x1 = -2.4,
        z0 = ZJ,
        z1 = -1.1,
        q = [0xc0453a, CREME, 0x4f78b0, 0xe8c890, 0x5fae4a, 0xc0453a, 0x4f78b0, CREME];
      bx(d, x0, x1, FY + 0.15, FY + 0.32, z0 + 0.05, z1, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, x0 + 0.05, x1 - 0.05, FY + 0.32, FY + 0.5, z0 + 0.1, z1 - 0.05, { c: 0xf4f1e8, jit: 0 });
      for (let i = 0; i < 8; i++) {
        const cx = i % 2,
          cz = Math.floor(i / 2);
        bx(
          d,
          x0 + 0.02 + cx * 0.69,
          x0 + 0.71 + cx * 0.69,
          FY + 0.5,
          FY + 0.58,
          z0 + 0.66 + cz * 0.33,
          z0 + 0.99 + cz * 0.33,
          { c: q[i], jit: 0.02 }
        );
      }
      bx(d, x0 + 0.1, x1 - 0.1, FY + 0.5, FY + 0.6, z0 + 0.62, z0 + 0.72, { c: 0xf4f1e8, jit: 0 });
      for (const k of [0, 1])
        d.add(K.box(0.6, 0.16, 0.38, 0.85, 0.8), {
          p: [x0 + 0.38 + k * 0.66, FY + 0.6, z0 + 0.32],
          c: 0xffffff,
          c2: 0xf3e6c8,
          jit: 0
        });
      bx(d, x0, x1, FY, FY + 1.25, z0, z0 + 0.08, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, x0 - 0.02, x1 + 0.04, FY + 1.22, FY + 1.3, z0 - 0.02, z0 + 0.12, {
        c: dor ? OR : POUT,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      bx(d, x0, x1, FY, FY + 0.75, z1 - 0.08, z1, { c: BOISD, c2: BOIS, jit: 0.02 });
      for (const x of [x0 + 0.05, x1 - 0.05])
        bx(d, x - 0.05, x + 0.05, FY, FY + 0.85, z1 - 0.1, z1 + 0.02, { c: POUT, jit: 0 });
      cerc(-3.1, -2.75, 0.75);
      cerc(-3.1, -2.05, 0.75);
      cerc(-3.1, -1.4, 0.72);
      bx(d, -2.25, -1.75, FY, FY + 0.6, ZJ + 0.05, ZJ + 0.55, { c: BOISD, c2: BOIS, jit: 0.02 });
      bx(d, -2.28, -1.72, FY + 0.6, FY + 0.65, ZJ + 0.02, ZJ + 0.58, { c: BOISL, jit: 0 });
      d.add(K.cyl(0.06, 0.08, 0.06, 7), { p: [-2.0, FY + 0.68, ZJ + 0.3], c: dor ? OR : LAI, ch: 's', jit: 0 });
      d.add(K.cyl(0.035, 0.035, 0.16, 5), { p: [-2.0, FY + 0.79, ZJ + 0.3], c: CREME, jit: 0 });
      d.add(K.oct(0.035), { p: [-2.0, FY + 0.92, ZJ + 0.3], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
      d.add(K.box(0.2, 0.05, 0.28), { p: [-1.9, FY + 0.68, ZJ + 0.4], r: [0, 0.3, 0], c: 0x4f78b0, jit: 0 });
      cerc(-2.0, ZJ + 0.3, 0.38);
      for (const t of TOILES.slice(1))
        for (const sd of [1, -1]) {
          bx(
            d,
            -W,
            -W + 0.05,
            t[1] - t[5] / 2 - 0.05,
            t[1] + t[5] / 2 + 0.05,
            t[2] + sd * (t[4] / 2) - 0.04,
            t[2] + sd * (t[4] / 2) + 0.04,
            { c: dor ? OR : POUT, ch: dor ? 's' : 'm', jit: 0 }
          );
          bx(
            d,
            -W,
            -W + 0.05,
            t[1] + sd * (t[5] / 2 + 0.02) - 0.03,
            t[1] + sd * (t[5] / 2 + 0.02) + 0.03,
            t[2] - t[4] / 2 - 0.04,
            t[2] + t[4] / 2 + 0.04,
            { c: dor ? OR : POUT, ch: dor ? 's' : 'm', jit: 0 }
          );
        }
    }
    {
      const x = -3.35,
        z = -0.5,
        h = 0.5;
      bx(d, x - 0.32, x + 0.32, FY, FY + h, z - 0.48, z + 0.48, { c: BOISD, c2: BOIS, jit: 0.03 });
      for (const k of [-0.3, 0.3])
        bx(d, x - 0.34, x + 0.34, FY, FY + h + 0.01, z + k - 0.04, z + k + 0.04, {
          c: dor ? OR : FER,
          ch: 's',
          jit: 0
        });
      d.group({ p: [x - 0.32, FY + h, z], r: [0, 0, 1.25] }, d => {
        bx(d, 0, 0.64, 0, 0.14, -0.48, 0.48, { c: BOISD, c2: BOIS, jit: 0.03 });
        for (const k of [-0.3, 0.3])
          bx(d, -0.01, 0.65, -0.01, 0.15, k - 0.04, k + 0.04, { c: dor ? OR : FER, ch: 's', jit: 0 });
      });
      bx(d, x + 0.28, x + 0.35, FY + h - 0.18, FY + h - 0.04, z - 0.07, z + 0.07, {
        c: dor ? OR : LAI,
        ch: 's',
        jit: 0
      });
      const n = 4 + L * 3;
      for (let i = 0; i < n; i++) {
        const a = i * 2.39,
          r = 0.05 + (i / n) * 0.24,
          y = FY + h - 0.02 + (1 - i / n) * (0.04 + L * 0.025);
        d.add(K.cyl(0.05, 0.05, 0.015, 7), {
          p: [x + Math.sin(a) * r * 0.9, y, z + Math.cos(a) * r * 1.6],
          r: [0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)],
          c: OR,
          ch: 's',
          jit: 0
        });
      }
      if (L >= 3)
        d.add(K.ico(0.12, 0), {
          p: [x, FY + h + 0.04 + L * 0.02, z],
          s: [1.4, 0.6, 2.2],
          c: ORD,
          c2: OR,
          ch: 's',
          jit: 0
        });
      if (L >= 5)
        ['feu', 'eau', 'bois'].forEach((e, i) =>
          d.add(K.oct(0.05), {
            p: [x - 0.1 + i * 0.1, FY + h + 0.09 + L * 0.02, z - 0.15 + i * 0.15],
            c: K.EL[e].main,
            ch: 'g',
            jit: 0
          })
        );
      cerc(x, z, 0.62);
    }
    {
      const x0 = -W,
        x1 = -3.4,
        z0 = 1.85,
        z1 = 3.05,
        BK = [0x9a2f2a, 0x2f5f8f, 0x3f7d3a, 0xc9952a, 0x6a4fb3, 0x7a4a26];
      for (const z of [z0, z1]) bx(d, x0, x1, FY, FY + 2.2, z - 0.04, z + 0.04, { c: BOISD, jit: 0.02 });
      for (let s = 0; s < 4; s++) {
        const y = FY + 0.1 + s * 0.6;
        bx(d, x0, x1, y - 0.03, y, z0, z1, { c: BOIS, jit: 0.02 });
        if (s === 3) continue;
        let z = z0 + 0.06,
          k = s;
        while (z < z1 - 0.2) {
          const w = 0.08 + ((k * 7) % 4) * 0.025,
            hh = 0.34 + ((k * 5) % 3) * 0.05;
          bx(d, x0 + 0.04, x1 - 0.03, y, y + hh, z, z + w * 2, { c: BK[k % 6], jit: 0.04 });
          z += w * 2 + 0.01;
          k++;
          if (k % 4 === 0) z += 0.12;
        }
      }
      d.add(K.cyl(0.1, 0.08, 0.22, 7), { p: [-3.6, FY + 2.0, 2.2], c: 0xb5553a, jit: 0.02 });
      d.add(K.ico(0.2, 0), { p: [-3.6, FY + 2.25, 2.2], c: PAL.leafD, c2: PAL.leafL, jit: 0.05 });
      d.add(
        K.lathe(
          [
            [0, 0],
            [0.1, 0.02],
            [0.12, 0.14],
            [0.06, 0.24],
            [0.07, 0.28],
            [0, 0.28]
          ],
          8
        ),
        { p: [-3.6, FY + 1.9, 2.75], c: 0x4f78b0, c2: 0x8fd6ff, ch: 's', jit: 0 }
      );
      chaine(-3.6, 2.0, -3.6, 2.9, 0.42);
    }
    {
      const x = 0,
        z = 0.7;
      d.add(K.cyl(0.65, 0.65, 0.06, 14), { p: [x, FY + 0.76, z], c: BOIS, c2: BOISL, jit: 0.02 });
      d.add(K.cyl(0.08, 0.1, 0.72, 7), { p: [x, FY + 0.38, z], c: BOISD, jit: 0 });
      for (let k = 0; k < 4; k++)
        d.add(K.box(0.7, 0.06, 0.1), { p: [x, FY + 0.03, z], r: [0, (k * PI) / 4 + PI / 8, 0], c: BOISD, jit: 0 });
      d.add(
        K.lathe(
          [
            [0.0, -0.22],
            [0.12, -0.18],
            [0.3, -0.1],
            [0.42, -0.03],
            [0.46, 0.0]
          ],
          12
        ),
        { p: [x, FY + 0.99, z], c: 0x55516f, c2: 0x8f8aa3, jit: 0.06 }
      );
      d.add(K.cyl(0.46, 0.46, 0.02, 14), { p: [x, FY + 0.985, z], c: HERBE, c2: HERBEL, jit: 0 });
      for (let i = 0; i < 4; i++)
        d.add(K.oct(0.035), {
          p: [x + Math.sin(i * 1.6) * 0.32, FY + 0.82, z + Math.cos(i * 1.6) * 0.32],
          s: [1, 1.8, 1],
          c: 0x8fd6ff,
          ch: 'g',
          jit: 0
        });
      for (let i = 0; i < 3; i++)
        for (let k = 0; k < 3; k++) {
          const a = i * 2.1 + 0.5 + k * 0.12;
          d.add(K.ico(0.045 + (k % 2) * 0.02, 0), {
            p: [x + Math.sin(a) * 0.56, FY + 1.05 + (k % 2) * 0.02, z + Math.cos(a) * 0.56],
            s: [1.5, 0.7, 1.2],
            c: 0xffffff,
            jit: 0.03
          });
        }
      cerc(x, z, 0.78);
      for (const sd of [1, -1]) {
        d.group({ p: [sd * 1.02, FY, z - 0.1], r: [0, -sd * (PI / 2) + sd * 0.25, 0] }, d => {
          bx(d, -0.22, 0.22, 0.42, 0.48, -0.22, 0.22, { c: BOIS, jit: 0.02 });
          for (const [px, pz] of [
            [-0.18, -0.18],
            [0.18, -0.18],
            [-0.18, 0.18],
            [0.18, 0.18]
          ])
            bx(d, px - 0.03, px + 0.03, 0, 0.42, pz - 0.03, pz + 0.03, { c: BOISD, jit: 0 });
          bx(d, -0.22, 0.22, 0.48, 1.0, -0.22, -0.18, { c: BOISD, c2: BOIS, jit: 0.02 });
          bx(d, -0.18, 0.18, 0.49, 0.53, -0.18, 0.2, { c: dor ? 0x2f5fa8 : 0xc0453a, jit: 0 });
        });
        cerc(sd * 1.02, z - 0.1, 0.33);
      }
      const yl = YC - 1.05;
      for (let k = 0; k < 3; k++)
        d.add(K.box(0.02, 0.7, 0.02), {
          p: [Math.sin(k * 2.1) * 0.2, yl + 0.45, z + Math.cos(k * 2.1) * 0.2],
          r: [Math.cos(k * 2.1) * 0.35, 0, -Math.sin(k * 2.1) * 0.35],
          c: FER,
          jit: 0
        });
      d.add(K.torus(0.5, 0.05, 4, 16), {
        p: [0, yl, z],
        r: [PI / 2, 0, 0],
        c: dor ? OR : BOISD,
        ch: dor ? 's' : 'm',
        jit: 0
      });
      for (let k = 0; k < 6; k++) {
        const a = (k * PI) / 3,
          px = Math.sin(a) * 0.5,
          pz = z + Math.cos(a) * 0.5;
        d.add(K.cyl(0.03, 0.03, 0.14, 5), { p: [px, yl + 0.1, pz], c: CREME, jit: 0 });
        d.add(K.oct(0.035), { p: [px, yl + 0.22, pz], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
        if (dor)
          d.add(K.oct(0.04), {
            p: [Math.sin(a + 0.5) * 0.45, yl - 0.14, z + Math.cos(a + 0.5) * 0.45],
            s: [1, 2, 1],
            c: 0xcfeeff,
            ch: 's',
            jit: 0
          });
      }
    }
    {
      const x0 = 3.2,
        x1 = W,
        z0 = -3.0,
        z1 = -1.4;
      bx(d, x0, x1, FY + 0.86, FY + 0.94, z0, z1, { c: BOISL, c2: 0xd9a86a, jit: 0.02 });
      for (const [px, pz] of [
        [x0 + 0.06, z0 + 0.06],
        [x0 + 0.06, z1 - 0.06],
        [x1 - 0.06, z0 + 0.06],
        [x1 - 0.06, z1 - 0.06]
      ])
        bx(d, px - 0.05, px + 0.05, FY, FY + 0.86, pz - 0.05, pz + 0.05, { c: BOISD, jit: 0 });
      bx(d, x0 + 0.05, x1 - 0.05, FY + 0.25, FY + 0.3, z0 + 0.05, z1 - 0.05, { c: BOIS, jit: 0.02 });
      for (let i = 0; i < 3; i++)
        bx(d, x0 + 0.1 + i * 0.15, x0 + 0.22 + i * 0.15, FY + 0.3, FY + 0.5, z0 + 0.2, z0 + 0.6, {
          c: BOISD,
          jit: 0.05
        });
      bx(d, x0 - 0.02, x0 + 0.14, FY + 0.94, FY + 1.06, z1 - 0.3, z1 - 0.1, { c: FER, ch: 's', jit: 0 });
      d.add(K.cyl(0.015, 0.015, 0.3, 4), {
        p: [x0 - 0.05, FY + 1.0, z1 - 0.2],
        r: [0, 0, PI / 2],
        c: PAL.steel,
        ch: 's',
        jit: 0
      });
      for (let i = 0; i < 3; i++)
        d.add(K.cyl(0.05, 0.05, 0.6, 7), {
          p: [x0 + 0.25 + i * 0.1, FY + 0.99, -2.6 + i * 0.05],
          r: [PI / 2, 0.1 * i, 0],
          c: i === 1 ? 0x8fb8e0 : 0xf3e6c8,
          jit: 0
        });
      d.add(K.box(0.42, 0.01, 0.55), { p: [x0 + 0.3, FY + 0.95, -1.95], r: [0, 0.15, 0], c: 0x3a6fc0, jit: 0 });
      d.add(K.box(0.04, 0.012, 0.3), { p: [x0 + 0.3, FY + 0.96, -1.95], r: [0, 0.6, 0], c: 0xffffff, jit: 0 });
      d.group({ p: [x0 + 0.3, FY + 0.94, -2.35], r: [0, 0.4, 0] }, d => {
        d.add(K.box(0.2, 0.14, 0.16), { p: [0, 0.07, 0], c: CREPI, jit: 0 });
        d.add(K.box(0.24, 0.1, 0.2, 1, 0), { p: [0, 0.19, 0], r: [0, PI / 2, 0], c: TUIL, jit: 0 });
      });
      d.add(K.box(0.06, 0.04, 0.3), { p: [x0 + 0.15, FY + 0.96, -2.0], r: [0, 0.5, 0], c: BOISD, jit: 0 });
      d.add(K.box(0.08, 0.08, 0.1), { p: [x0 + 0.2, FY + 0.98, -1.87], c: FER, ch: 's', jit: 0 });
      bx(d, W - 0.04, W, FY + 1.25, FY + 2.35, z0 + 0.05, z1 - 0.05, { c: BOISD, c2: BOIS, jit: 0.02 });
      const tz = (z0 + z1) / 2;
      d.add(K.box(0.02, 0.22, 0.55), {
        p: [W - 0.07, FY + 1.98, tz - 0.42],
        r: [0.08, 0, 0],
        c: 0x7d8790,
        c2: 0x9aa4ad,
        jit: 0
      });
      d.add(K.box(0.04, 0.12, 0.18), { p: [W - 0.07, FY + 1.95, tz - 0.05], c: BOIS, jit: 0 });
      d.add(K.box(0.03, 0.45, 0.04), { p: [W - 0.07, FY + 1.7, tz + 0.25], c: BOISL, jit: 0 });
      d.add(K.box(0.05, 0.08, 0.2), { p: [W - 0.07, FY + 1.95, tz + 0.25], c: FER, ch: 's', jit: 0 });
      d.add(K.box(0.02, 0.4, 0.04), { p: [W - 0.07, FY + 1.6, tz + 0.55], c: LAI, ch: 's', jit: 0 });
      d.add(K.box(0.02, 0.04, 0.3), { p: [W - 0.07, FY + 1.42, tz + 0.42], c: LAI, ch: 's', jit: 0 });
      for (const k of [-1, 1])
        d.add(K.box(0.02, 0.35, 0.03), {
          p: [W - 0.07, FY + 1.75, tz - 0.6 + k * 0.05],
          r: [k * 0.2, 0, 0],
          c: PAL.steel,
          ch: 's',
          jit: 0
        });
      d.add(K.cyl(0.08, 0.1, 0.08, 8), { p: [3.45, FY + 0.98, -1.65], c: LAI, ch: 's', jit: 0 });
      d.add(
        K.lathe(
          [
            [0.0, 0],
            [0.07, 0.02],
            [0.09, 0.12],
            [0.05, 0.24],
            [0.06, 0.28],
            [0, 0.28]
          ],
          8
        ),
        { p: [3.45, FY + 1.02, -1.65], c: 0xfff0c8, ch: 'g', jit: 0 }
      );
      chaine(3.5, -2.8, 3.5, -1.6, 0.5);
    }
    {
      const x = 3.4,
        z = 1.5;
      bx(d, x - 0.32, x + 0.32, FY, FY + 0.8, z - 0.35, z + 0.35, { c: BOISD, c2: BOIS, jit: 0.02 });
      for (const k of [-0.17, 0.17])
        bx(d, x - 0.34, x - 0.32, FY + 0.12, FY + 0.68, z + k - 0.14, z + k + 0.14, { c: BOIS, jit: 0 });
      bx(d, x - 0.25, x + 0.25, FY + 0.8, FY + 0.95, z - 0.25, z + 0.25, { c: 0x6e4a26, c2: BOIS, jit: 0.02 });
      d.add(K.cyl(0.2, 0.2, 0.02, 14), { p: [x, FY + 0.96, z], c: 0x2a2420, jit: 0 });
      di.add(K.cyl(0.18, 0.18, 0.015, 14), { p: [x, FY + 0.975, z], c: 0x1c1a1e, ch: 's', jit: 0 });
      di.add(K.cyl(0.06, 0.06, 0.018, 10), { p: [x, FY + 0.976, z], c: 0xc0453a, jit: 0 });
      di.add(K.box(0.04, 0.02, 0.1), { p: [x, FY + 0.987, z + 0.03], c: 0xffcf5a, jit: 0 });
      d.add(K.box(0.03, 0.03, 0.26), { p: [x + 0.12, FY + 1.02, z - 0.05], r: [0, 0.5, 0], c: LAI, ch: 's', jit: 0 });
      d.add(K.cyl(0.02, 0.02, 0.32, 5), {
        p: [x + 0.17, FY + 1.08, z - 0.18],
        r: [0.4, 0, -0.3],
        c: LAI,
        ch: 's',
        jit: 0
      });
      d.group({ p: [x + 0.14, FY + 1.02, z - 0.14], r: [0, 0, 1.05] }, d => {
        const H = [
          [0.03, 0],
          [0.04, 0.15],
          [0.07, 0.3],
          [0.14, 0.44],
          [0.25, 0.53],
          [0.36, 0.57]
        ];
        d.add(K.lathe(H, 12), { c: dor ? ORD : LAI, c2: dor ? OR : LAIL, ch: 's', jit: 0 });
        d.add(K.lathe(H.map(q => [q[0] * 0.94, q[1] + 0.005]).reverse(), 12), {
          c: 0x6e4a26,
          c2: dor ? ORD : LAI,
          ch: 's',
          jit: 0
        });
      });
      cerc(x, z, 0.55);
      bx(d, 3.42, 3.48, FY, FY + 1.85, 2.82, 2.88, { c: BOISD, jit: 0 });
      d.add(K.cyl(0.2, 0.24, 0.04, 8), { p: [3.45, FY + 0.02, 2.85], c: BOISD, jit: 0 });
      d.add(K.box(0.36, 0.9, 0.12, 0.6, 0.8), { p: [3.45, FY + 1.3, 2.75], c: 0x3b5a8a, c2: 0x4f78b0, jit: 0.03 });
      d.add(K.cyl(0.13, 0.2, 0.16, 8), { p: [3.45, FY + 1.95, 2.85], c: 0x5e3f22, jit: 0 });
      d.add(K.cyl(0.26, 0.26, 0.02, 10), { p: [3.45, FY + 1.87, 2.85], c: 0x5e3f22, jit: 0 });
      cerc(3.45, 2.85, 0.3);
    }
    if (cmb)
      for (const sd of [1, -1]) {
        d.add(K.box(0.08, 0.2, 0.06), { p: [sd * 1.6, FY + 2.0, ZJ + 0.03], c: dor ? OR : LAI, ch: 's', jit: 0 });
        d.add(K.oct(0.05), { p: [sd * 1.6, FY + 2.17, ZJ + 0.1], s: [1, 1.6, 1], c: 0xffd27a, ch: 'g', jit: 0 });
        d.add(K.cyl(0.08, 0.05, 0.12, 8), { p: [sd * 1.6, FY + 2.1, ZJ + 0.1], c: 0xfff0c8, ch: 'g', jit: 0 });
      }
    if (cmb) {
      d.add(K.cyl(0.16, 0.12, 0.32, 8), { p: [-2.0, FY + 0.16, 2.85], c: 0xb5553a, c2: 0xd27350, jit: 0.02 });
      for (let k = 0; k < 3; k++)
        d.add(K.ico(0.22, 0), {
          p: [-2.0 + Math.sin(k * 2.1) * 0.12, FY + 0.45 + k * 0.17, 2.85 + Math.cos(k * 2.1) * 0.12],
          c: PAL.leafD,
          c2: PAL.leafL,
          jit: 0.06
        });
      cerc(-2.0, 2.85, 0.3);
      d.add(K.cyl(0.05, 0.04, 0.16, 7), { p: [0.42, FY + 0.87, 0.95], c: 0x8fd6ff, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++)
        d.add(K.oct(0.04), {
          p: [0.42 + Math.sin(i * 1.6) * 0.05, FY + 1.0, 0.95 + Math.cos(i * 1.6) * 0.05],
          c: FLEURS[i],
          jit: 0
        });
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      {
        name: 'feu',
        b: fe,
        parent: 'body',
        pivot: [0, FY + 0.25, ZJ + 0.32],
        anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 10 }]
      },
      {
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [0, YT + 0.35, zc],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.4 },
          { k: 'scl', axis: 'y', amp: 0.1, sp: 0.8 }
        ]
      },
      { name: 'disque', b: di, parent: 'body', pivot: [3.4, FY + 0.975, 1.5] }
    ];
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      chez: CHEZ,
      col,
      marche: [
        [-WO, WO, ZBO, ZO, FY, FY],
        [-1.5, 1.5, ZO, ZO + 0.7, FY, FY],
        [-1.2, 1.2, ZO + 0.7, ZO + 1.2, FY, 0.02]
      ],
      porte: [0, 7.4],
      lab: [0, haut + 1.4, 0.5],
      lamp,
      feu: [0, FY + 0.5, ZJ + 0.45],
      devl: [3.45, FY + 1.2, -1.65],
      mq: [0, FY + 1.0, 0.7, 0.44],
      toiles: TOILES,
      rad: 8.2
    };
  };
  MODELS['vil.maison'] = maison;
}
{
  const { PAL } = K,
    PI = Math.PI;
  const PIER = 0xcdbfa4,
    PIERL = 0xe6dcc6,
    PIERD = 0xa3957c,
    PIERDD = 0x7a6e5c,
    CREPI = 0xf1e6cc,
    CREPID = 0xdacaa8,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    CHENE = 0x4a3020,
    CHENEL = 0x6a4a30,
    BARD = 0x7d6650,
    BARDL = 0xa38a6a,
    TUIL = 0x9a3d2c,
    TUILL = 0xc25a3e,
    FER = PAL.iron,
    FERL = PAL.ironL,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    CUIV = 0xb8652e,
    CUIVL = 0xf0a060,
    BRIQ = 0x9c4a34,
    BRIQL = 0xc4704e,
    VITRE = 0xffbf62,
    VITREL = 0xffe6b0,
    TOILE = 0xb8382f,
    TOILEL = 0xf1e4c4,
    VERT = 0x3d6e4a,
    VERTL = 0x5f9468,
    FEUIL = 0x3f7d36,
    FEUILL = 0x76b04e,
    RAISIN = 0x5a2e78,
    RAISINL = 0x9a63c0,
    BIERE = 0xe8a33a,
    MOUSSE = 0xfff4dc;
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const Y0 = 0.12,
    HM = 4.0,
    W = 4.3,
    T = 0.5,
    WC = W + T / 2,
    WO = W + T,
    ZF = 4.0,
    ZI = ZF - T / 2,
    ZO = ZF + T / 2,
    ZB = -4.6,
    ZJ = ZB + T / 2,
    ZBO = ZB - T / 2,
    DP = 0.85,
    DH = 2.65,
    Y2 = HM + 0.25,
    H2 = 2.7,
    YT = Y2 + H2,
    J = 0.4,
    WO2 = WO + J,
    ZO2 = ZO + J,
    XF = 0.9,
    XD = 4.5,
    ZD = 6.9,
    YD = 0.22;
  const DEF = { x: W - 0.15, y: Y0 + 1.72, z: -0.1, ry: -PI / 2, w: 2.8, h: 1.4 },
    REC = { x: XF, y: Y0 + 2.97, z: ZJ + 0.78, ry: 0, w: 2.2, h: 1.1 },
    VOIR = [0, 1, 2].map(i => ({ k: 'defi', i, a: [W - 1.35, DEF.z + (i - 1) * 0.93], r: 1.1 })).concat([{ k: 'record', a: [XF, -2.15], r: 1.3 }]),
    TRO = [XF, Y0 + 1.66, ZJ + 0.93];
  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), { p: [0, 0, -th / 2], r: [PI / 2, 0, 0], s: [1, 1, -1], c: o.c, c2: o.c2, ch: o.ch, jit: o.jit })
    );
  const pan = (b, p, w, h, o) =>
    b.group({ p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(
        K.face([
          [-w / 2, -h / 2, 0],
          [w / 2, -h / 2, 0],
          [w / 2, h / 2, 0],
          [-w / 2, h / 2, 0]
        ]),
        { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0 : o.jit }
      )
    );
  const dalle = (b, x0, x1, z0, z1, y, c, jit) =>
    b.add(
      K.face([
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0]
      ]),
      { c, jit: jit || 0 }
    );
  const poutre = (b, a, c, s, e, o) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      dz = c[2] - a[2],
      l = Math.hypot(dx, dy, dz),
      h = Math.hypot(dx, dz);
    b.add(K.box(l, e, s), {
      p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
      r: [0, h > 1e-6 ? Math.atan2(-dz, dx) : 0, Math.atan2(dy, h)],
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: o.jit === undefined ? 0.03 : o.jit
    });
  };
  const chope = (b, x, y, z, ry, c, plein) =>
    b.group({ p: [x, y, z], r: [0, ry, 0] }, b => {
      b.add(K.cyl(0.075, 0.08, 0.17, 6), { p: [0, 0.085, 0], c: c || BOIS, c2: c ? K.mix(c, 0xffffff, 0.3) : BOISL, ch: c ? 's' : 'm', jit: 0 });
      b.add(K.box(0.035, 0.12, 0.035), { p: [0.11, 0.09, 0], c: c || BOISD, ch: c ? 's' : 'm', jit: 0 });
      if (plein) b.add(K.cyl(0.08, 0.075, 0.04, 6), { p: [0, 0.18, 0], c: MOUSSE, jit: 0 });
    });
  const tonneau = (b, x, y, z, r, l, debout, ry) =>
    b.group({ p: [x, y, z], r: debout ? [0, ry || 0, 0] : [PI / 2, 0, ry || 0] }, b => {
      b.add(K.lathe([[r * 0.86, -l / 2], [r, -l / 4], [r * 1.04, 0], [r, l / 4], [r * 0.86, l / 2]], 8), { c: BOIS, c2: BOISL, jit: 0.04 });
      for (const t of [-0.33, 0.33]) b.add(K.cyl(r * 1.02, r * 1.02, 0.06, 8, { open: true }), { p: [0, t * l, 0], c: FER, ch: 's', jit: 0 });
      for (const sd of [1, -1]) b.add(K.cyl(r * 0.84, r * 0.84, 0.02, 8), { p: [0, (sd * l) / 2, 0], c: BOISD, c2: BOIS, jit: 0 });
    });
  const fenetre = (b, p, ry, w, h, o) =>
    b.group({ p, r: [0, ry, 0] }, b => {
      pan(b, [0, 0, 0.02], w, h, { c: VITRE, c2: VITREL, ch: 'g' });
      b.add(K.box(0.06, h, 0.1), { p: [0, 0, 0.03], c: o.cad || CHENE, jit: 0 });
      if (h > 0.7) b.add(K.box(w, 0.06, 0.1), { p: [0, h * 0.12, 0.03], c: o.cad || CHENE, jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.12, h + 0.12, 0.12), { p: [sd * (w / 2 + 0.03), 0, 0.03], c: o.cad || CHENE, jit: 0 });
        if (o.vol) b.add(K.box(w / 2, h, 0.05), { p: [sd * (w * 0.72 + 0.12), 0, 0.2], r: [0, sd * 0.5, 0], c: o.vol, c2: K.mix(o.vol, 0xffffff, 0.22), jit: 0.03 });
      }
      b.add(K.box(w + 0.24, 0.12, 0.12), { p: [0, h / 2 + 0.06, 0.03], c: o.cad || CHENE, jit: 0 });
      b.add(K.box(w + 0.3, 0.1, 0.24), { p: [0, -h / 2 - 0.05, 0.08], c: o.app || PIERL, jit: 0 });
      if (o.fl) {
        b.add(K.box(w + 0.1, 0.22, 0.26), { p: [0, -h / 2 - 0.2, 0.22], c: BOISD, c2: BOIS, jit: 0.03 });
        const n = Math.round(w / 0.24);
        for (let i = 0; i < n; i++)
          b.add(K.oct(0.1), {
            p: [-w / 2 + 0.11 + (i * (w - 0.22)) / Math.max(1, n - 1), -h / 2 - 0.05 + (i % 2) * 0.04, 0.24],
            c: [0xff7aa0, 0xffe27a, 0xffffff, 0xb7a0ff, 0xff9a5a][i % 5],
            jit: 0.05
          });
        b.add(K.box(w, 0.08, 0.2), { p: [0, -h / 2 - 0.1, 0.18], c: FEUIL, c2: FEUILL, jit: 0.04 });
      }
    });
  const pignon = (x, yb, y0, yR, ex) => {
    const yx = y0 + (yR - y0) * (1 - x / ex) - 0.12;
    return [
      [-x, yb],
      [x, yb],
      [x, yx],
      [0, yR - 0.14],
      [-x, yx]
    ];
  };
  const toit = (b, y0, yR, ex, z0, z1, c, c2, rang, fa) => {
    const HP = yR - y0,
      al = Math.atan2(HP, ex),
      sl = Math.hypot(ex, HP);
    for (const sd of [1, -1]) {
      b.add(K.box(sl + 0.2, 0.24, z1 - z0), { p: [(sd * ex) / 2, y0 + HP / 2, (z0 + z1) / 2], r: [0, 0, -sd * al], c, c2, jit: 0.03 });
      const n = Math.max(3, Math.round(sl / 0.55));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / (n + 0.3);
        b.add(K.box(0.07, 0.09, z1 - z0 + 0.02), {
          p: [sd * ex * (1 - u) + sd * Math.sin(al) * 0.12, y0 + HP * u + Math.cos(al) * 0.12, (z0 + z1) / 2],
          r: [0, 0, -sd * al],
          c: rang,
          jit: 0
        });
      }
    }
    b.add(K.box(0.32, 0.32, z1 - z0 + 0.1), { p: [0, yR + 0.04, (z0 + z1) / 2], r: [0, 0, PI / 4], c: fa || rang, ch: fa === OR ? 's' : 'm', jit: 0 });
  };
  const rives = (b, y0, yR, ex, z, dor) => {
    for (const sd of [1, -1]) poutre(b, [sd * (ex + 0.05), y0 - 0.05, z], [0, yR + 0.12, z], 0.2, 0.14, { c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
    b.add(K.cyl(0.06, 0.09, 0.5, 6), { p: [0, yR + 0.42, z], c: dor ? OR : FER, ch: 's', jit: 0 });
    b.add(K.oct(0.12), { p: [0, yR + 0.75, z], s: [1, 1.5, 1], c: dor ? OR : FERL, ch: 's', jit: 0 });
  };
  const colomb = (b, p, ry, u0, u1, v0, v1, pas, trou, c, dor) =>
    b.group({ p, r: [0, ry, 0] }, b => {
      const n = Math.max(1, Math.round((u1 - u0) / pas)),
        du = (u1 - u0) / n,
        o = { c: c || CHENE, c2: CHENEL, jit: 0.04 };
      for (let i = 0; i <= n; i++) b.add(K.box(0.16, v1 - v0, 0.08), { p: [u0 + i * du, (v0 + v1) / 2, 0], c: o.c, c2: o.c2, jit: 0.04 });
      b.add(K.box(u1 - u0 + 0.16, 0.18, 0.1), { p: [(u0 + u1) / 2, v0 + 0.09, 0.01], c: o.c, jit: 0.03 });
      b.add(K.box(u1 - u0 + 0.16, 0.18, 0.1), { p: [(u0 + u1) / 2, v1 - 0.09, 0.01], c: dor ? ORD : o.c, c2: dor ? OR : undefined, ch: dor ? 's' : 'm', jit: 0.03 });
      for (let i = 0; i < n; i++) {
        const a = u0 + i * du,
          m = a + du / 2;
        if ((trou || []).some(t => m > t[0] && m < t[1])) continue;
        poutre(b, [a + 0.08, v0 + 0.18, 0], [a + du - 0.08, v1 - 0.18, 0], 0.07, 0.13, o);
        poutre(b, [a + du - 0.08, v0 + 0.18, 0], [a + 0.08, v1 - 0.18, 0], 0.07, 0.13, o);
      }
    });

  const taverne = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(711),
      d = K.make(712),
      fe = K.make(713),
      fu = K.make(714),
      pa = K.make(715),
      br = K.make(716),
      gi = K.make(717),
      col = [],
      dor = L >= 6,
      tuile = L >= 2,
      etage = L >= 3,
      terr = L >= 4,
      bras = L >= 5,
      yd = terr ? YD : 0,
      TR = dor ? OR : LAI,
      TR2 = dor ? 0xfff2c4 : LAIL,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };
    let haut = 0;

    for (const sd of [1, -1]) {
      b.add(K.box(0.16, 0.35, ZO - ZBO + 0.32), { p: [sd * (WO + 0.06), 0.17, (ZO + ZBO) / 2], c: PIERDD, c2: PIERD, jit: 0.03 });
      b.add(K.box(WO - DP - 0.2, 0.35, 0.16), { p: [sd * (DP + 0.2 + (WO - DP - 0.2) / 2), 0.17, ZO + 0.06], c: PIERDD, c2: PIERD, jit: 0.03 });
    }
    b.add(K.box(2 * WO + 0.32, 0.35, 0.16), { p: [0, 0.17, ZBO - 0.06], c: PIERDD, c2: PIERD, jit: 0.03 });
    for (const sd of [1, -1]) {
      b.add(K.box(T, HM, ZO - ZBO), { p: [sd * WC, HM / 2, (ZO + ZBO) / 2], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.box(WO - DP, HM, T), { p: [sd * (DP + (WO - DP) / 2), HM / 2, ZF], c: PIERD, c2: PIER, jit: 0.04 });
      chaine(sd * WC, ZBO + 0.1, sd * WC, ZO - 0.1, 0.5);
      chaine(sd * (DP + 0.5), ZF, sd * WO, ZF, 0.5);
      for (const z of [ZO, ZBO])
        for (let k = 0; k < 7; k++) {
          const y = 0.4 + k * 0.52,
            lx = k % 2 ? 0.8 : 0.5,
            lz = k % 2 ? 0.5 : 0.8;
          b.add(K.box(lx, 0.46, lz), { p: [sd * (WO - lx / 2 + 0.03), y + 0.23, z - Math.sign(z) * (lz / 2 - 0.03)], c: PIERL, jit: 0.05 });
        }
    }
    b.add(K.box(2 * WO, HM, T), { p: [0, HM / 2, ZB], c: PIERD, c2: PIER, jit: 0.04 });
    chaine(-WC, ZB, WC, ZB, 0.5);
    b.add(K.box(2 * DP, HM - DH, T), { p: [0, DH + (HM - DH) / 2, ZF], c: PIERD, c2: PIER, jit: 0.04 });
    for (const sd of [1, -1]) b.add(K.box(0.3, 0.24, ZO - ZBO + 0.3), { p: [sd * (WO - 0.05), HM - 0.05, (ZO + ZBO) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
    for (const z of [ZO, ZBO]) b.add(K.box(2 * WO + 0.3, 0.24, 0.3), { p: [0, HM - 0.05, z - Math.sign(z) * 0.05], c: dor && z > 0 ? ORD : CHENE, c2: dor && z > 0 ? OR : CHENEL, ch: dor && z > 0 ? 's' : 'm', jit: 0.03 });
    {
      for (const sd of [1, -1]) b.add(K.box(0.3, DH, T + 0.1), { p: [sd * (DP + 0.1), DH / 2, ZF], c: PIERL, c2: 0xf2ebdc, jit: 0.03 });
      b.add(K.box(2 * DP + 0.9, 0.36, T + 0.16), { p: [0, DH + 0.18, ZF], c: CHENE, c2: CHENEL, jit: 0.03 });
      b.add(K.box(2 * DP, Y0, T), { p: [0, Y0 / 2, ZF], c: PIERL, jit: 0 });
      for (const sd of [1, -1]) {
        const x = sd * (DP + DP / 2 + 0.04),
          z = ZI - 0.08;
        d.add(K.box(DP - 0.04, DH - 0.1, 0.1), { p: [x, Y0 + (DH - 0.1) / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
        for (const y of [0.5, 1.4, 2.2]) d.add(K.box(DP - 0.1, 0.08, 0.04), { p: [x, Y0 + y, z - 0.06], c: FER, ch: 's', jit: 0 });
        d.add(K.torus(0.07, 0.02, 3, 8), { p: [x - sd * 0.28, Y0 + 1.2, z - 0.09], c: dor ? OR : FER, ch: 's', jit: 0 });
      }
    }
    for (const sd of [1, -1]) {
      fenetre(b, [sd * 2.75, 1.85, ZO + 0.04], 0, 1.0, 1.25, { vol: VERT, fl: tuile });
      fenetre(b, [sd * (WO + 0.04), 1.85, 2.55], (sd * PI) / 2, 0.9, 1.2, { vol: VERT, fl: tuile });
    }
    fenetre(b, [-1.55, 2.0, ZBO - 0.04], PI, 0.7, 0.9, { vol: VERT });

    let y0, yR, ex, zr0, zr1;
    if (!etage) {
      y0 = HM + 0.06;
      yR = tuile ? HM + 3.7 : HM + 2.3;
      ex = WO + 0.5;
      zr0 = ZBO - 0.45;
      zr1 = ZO + 0.55;
      toit(b, y0, yR, ex, zr0, zr1, tuile ? TUIL : BARD, tuile ? TUILL : BARDL, tuile ? 0x7a2e22 : 0x5e4a38);
      for (const z of [ZF, ZB]) plaque(b, pignon(WO, HM + 0.07, y0, yR, ex), T, { p: [0, 0, z], c: tuile ? CREPID : BOISD, c2: tuile ? CREPI : BOIS, jit: 0.02 });
      for (const z of [zr1, zr0]) rives(b, y0, yR, ex, z, false);
      if (tuile) {
        const yp = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex) - 0.2;
        b.group({ p: [0, 0, ZO + 0.03], r: [0, 0, 0] }, b => {
          b.add(K.box(2 * WO, 0.2, 0.1), { p: [0, HM + 0.2, 0], c: CHENE, jit: 0.03 });
          for (const x of [-3.4, -1.9, 1.9, 3.4]) {
            const h = yp(x) - HM - 0.1;
            b.add(K.box(0.16, h, 0.08), { p: [x, HM + 0.1 + h / 2, 0], c: CHENE, c2: CHENEL, jit: 0.04 });
          }
          for (const sd of [1, -1]) {
            poutre(b, [sd * 1.9, HM + 0.3, 0], [sd * 3.4, yp(3.4) - 0.1, 0], 0.07, 0.14, { c: CHENE });
            poutre(b, [sd * 3.4, HM + 0.3, 0], [sd * 4.6, yp(4.6) - 0.05, 0], 0.07, 0.14, { c: CHENE });
            b.add(K.box(0.14, yp(0.75) - HM - 0.3, 0.08), { p: [sd * 0.75, (yp(0.75) + HM + 0.3) / 2, 0], c: CHENE, jit: 0.04 });
          }
        });
        fenetre(b, [0, HM + 1.35, ZO + 0.06], 0, 0.95, 1.05, { cad: CHENE });
        for (const sd of [1, -1]) fenetre(b, [sd * 2.65, HM + 0.85, ZO + 0.06], 0, 0.45, 0.55, { cad: CHENE });
      }
      haut = yR + 0.9;
    } else {
      b.add(K.box(2 * WO2, 0.26, ZO2 - ZBO), { p: [0, HM + 0.12, (ZO2 + ZBO) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
      b.add(K.box(2 * WO2 - 0.04, H2, ZO2 - ZBO - 0.02), { p: [0, Y2 + H2 / 2, (ZO2 + ZBO) / 2], c: CREPID, c2: CREPI, jit: 0.02 });
      for (let i = 0; i < 8; i++) {
        const x = -WO + 0.4 + (i * (2 * WO - 0.8)) / 7;
        poutre(b, [x, HM - 0.7, ZO + 0.02], [x, HM - 0.02, ZO2 - 0.05], 0.18, 0.16, { c: CHENE });
      }
      for (const sd of [1, -1])
        for (let i = 0; i < 7; i++) {
          const z = ZBO + 0.4 + (i * (ZO - ZBO - 0.8)) / 6;
          poutre(b, [sd * (WO + 0.02), HM - 0.7, z], [sd * (WO2 - 0.05), HM - 0.02, z], 0.18, 0.16, { c: CHENE });
        }
      const FEN = [-2.9, 0, 2.9],
        FES = [2.1, -2.4];
      colomb(b, [0, 0, ZO2 + 0.01], 0, -WO2 + 0.08, WO2 - 0.08, Y2, YT, 1.2, FEN.map(x => [x - 0.6, x + 0.6]), null, dor);
      colomb(b, [0, 0, ZBO - 0.01], PI, -WO2 + 0.08, WO2 - 0.08, Y2, YT, 1.2, [[-2.6, -1.4], [1.4, 2.6]], null, false);
      for (const sd of [1, -1])
        b.group({ p: [sd * (WO2 + 0.01), 0, (ZO2 + ZBO) / 2], r: [0, (sd * PI) / 2, 0] }, g => {
          const hl = (ZO2 - ZBO) / 2 - 0.08;
          colomb(g, [0, 0, 0], 0, -hl, hl, Y2, YT, 1.25, FES.map(z => [-sd * (z - (ZO2 + ZBO) / 2) - 0.6, -sd * (z - (ZO2 + ZBO) / 2) + 0.6]), null, false);
        });
      for (const x of FEN)
        if (x) fenetre(b, [x, Y2 + 1.45, ZO2 + 0.06], 0, 0.95, 1.2, { vol: 0x8e3a2c, fl: true });
      fenetre(b, [0, Y2 + 1.2, ZO2 + 0.06], 0, 1.0, 1.95, { cad: CHENE });
      for (const sd of [1, -1]) for (const z of FES) fenetre(b, [sd * (WO2 + 0.06), Y2 + 1.45, z], (sd * PI) / 2, 0.9, 1.15, { vol: 0x8e3a2c, fl: true });
      for (const x of [-2.0, 2.0]) fenetre(b, [x, Y2 + 1.45, ZBO - 0.06], PI, 0.9, 1.15, { vol: 0x8e3a2c });
      y0 = YT + 0.05;
      ex = WO2 + 0.45;
      yR = YT + 3.4;
      zr0 = ZBO - 0.4;
      zr1 = ZO2 + 0.5;
      toit(b, y0, yR, ex, zr0, zr1, TUIL, TUILL, 0x7a2e22, dor ? OR : null);
      for (const z of [ZO2 - 0.25, ZBO + 0.25]) plaque(b, pignon(WO2, YT, y0, yR, ex), 0.5, { p: [0, 0, z], c: CREPID, c2: CREPI, jit: 0.02 });
      for (const z of [zr1, zr0]) rives(b, y0, yR, ex, z, dor);
      {
        const yp = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex) - 0.2;
        b.group({ p: [0, 0, ZO2 + 0.03] }, b => {
          for (const x of [-3.6, -2.0, 2.0, 3.6]) {
            const h = yp(x) - YT - 0.05;
            b.add(K.box(0.16, h, 0.08), { p: [x, YT + 0.05 + h / 2, 0], c: CHENE, c2: CHENEL, jit: 0.04 });
          }
          for (const sd of [1, -1]) {
            poutre(b, [sd * 2.0, YT + 0.2, 0], [sd * 3.6, yp(3.6) - 0.1, 0], 0.07, 0.14, { c: CHENE });
            poutre(b, [sd * 3.6, YT + 0.2, 0], [sd * 4.9, yp(4.9) - 0.05, 0], 0.07, 0.14, { c: CHENE });
          }
        });
        b.add(K.cyl(0.55, 0.55, 0.12, 12), { p: [0, YT + 1.35, ZO2 + 0.05], r: [PI / 2, 0, 0], c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
        b.add(K.cyl(0.43, 0.43, 0.14, 12), { p: [0, YT + 1.35, ZO2 + 0.06], r: [PI / 2, 0, 0], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        for (const a of [0, PI / 2]) b.add(K.box(0.86, 0.05, 0.05), { p: [0, YT + 1.35, ZO2 + 0.14], r: [0, 0, a], c: CHENE, jit: 0 });
        const yx = x => y0 + (yR - y0) * (1 - Math.abs(x) / ex);
        for (const sd of [1, -1])
          for (const z of [1.3, -2.2]) {
            const xf = sd * 3.8,
              yb = yx(3.8) - 0.1,
              yh = yb + 1.25;
            b.add(K.box(1.9, 1.25, 1.3), { p: [sd * 2.85, yb + 0.62, z], c: CREPID, c2: CREPI, jit: 0.02 });
            fenetre(b, [xf + sd * 0.03, yb + 0.6, z], (sd * PI) / 2, 0.6, 0.75, { cad: CHENE });
            for (const s2 of [1, -1])
              b.add(K.box(2.0, 0.16, 0.95), { p: [sd * 2.85, yh + 0.32, z + s2 * 0.38], r: [s2 * 0.62, 0, 0], c: TUIL, c2: TUILL, jit: 0.03 });
            b.add(K.box(2.05, 0.18, 0.18), { p: [sd * 2.85, yh + 0.62, z], r: [PI / 4, 0, 0], c: 0x7a2e22, jit: 0 });
          }
      }
      haut = yR + 0.9;
      {
        const zb = ZO2 + 1.3,
          xb = 2.45;
        b.add(K.box(2 * xb, 0.18, zb - ZO2), { p: [0, Y2 - 0.04, (zb + ZO2) / 2], c: BOIS, c2: BOISL, jit: 0.03 });
        for (const sd of [1, -1]) {
          b.add(K.box(0.24, Y2 - yd, 0.24), { p: [sd * (xb - 0.2), yd + (Y2 - yd) / 2 - 0.1, zb - 0.2], c: CHENE, c2: CHENEL, jit: 0.03 });
          b.add(K.box(0.4, 0.12, 0.4), { p: [sd * (xb - 0.2), yd + 0.06, zb - 0.2], c: PIERD, jit: 0 });
          poutre(b, [sd * (xb - 0.2), Y2 - 1.0, zb - 0.2], [sd * (xb - 0.9), Y2 - 0.15, zb - 0.2], 0.14, 0.14, { c: CHENE });
          cerc(sd * (xb - 0.2), zb - 0.2, 0.22);
        }
        const rail = (x0, z0, x1, z1) => {
          const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.4));
          for (let i = 0; i <= n; i++) b.add(K.box(0.07, 0.85, 0.07), { p: [x0 + ((x1 - x0) * i) / n, Y2 + 0.48, z0 + ((z1 - z0) * i) / n], c: BOISD, jit: 0 });
          poutre(b, [x0, Y2 + 0.93, z0], [x1, Y2 + 0.93, z1], 0.12, 0.1, { c: dor ? OR : CHENE, ch: dor ? 's' : 'm', jit: 0 });
        };
        rail(-xb, zb, xb, zb);
        for (const sd of [1, -1]) rail(sd * xb, ZO2, sd * xb, zb);
        for (const sd of [1, -1]) {
          b.add(K.cyl(0.2, 0.15, 0.3, 7), { p: [sd * 1.9, Y2 + 0.2, zb - 0.35], c: 0xb0603a, jit: 0.04 });
          b.add(K.ico(0.26, 0), { p: [sd * 1.9, Y2 + 0.48, zb - 0.35], c: FEUIL, c2: FEUILL, jit: 0.06 });
          for (let i = 0; i < 4; i++) b.add(K.oct(0.07), { p: [sd * 1.9 + Math.sin(i * 1.7) * 0.18, Y2 + 0.62, zb - 0.35 + Math.cos(i * 1.7) * 0.18], c: [0xff7aa0, 0xffe27a, 0xffffff, 0xff9a5a][i], jit: 0 });
        }
        if (dor)
          ELK.forEach((el, i) => {
            const x = -2.0 + i * 0.8,
              E = K.EL[el];
            b.add(K.box(0.56, 1.15, 0.04), { p: [x, Y2 + 0.32, zb + 0.08], c: E.dark, c2: E.main, jit: 0 });
            plaque(b, [[-0.28, 0], [0.28, 0], [0, -0.28]], 0.04, { p: [x, Y2 - 0.25, zb + 0.08], c: E.dark, jit: 0 });
            b.add(K.box(0.62, 0.06, 0.08), { p: [x, Y2 + 0.92, zb + 0.08], c: OR, ch: 's', jit: 0 });
            b.add(K.cyl(0.17, 0.17, 0.04, 8), { p: [x, Y2 + 0.38, zb + 0.11], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
            b.add(K.oct(0.12), { p: [x, Y2 + 0.38, zb + 0.14], s: [1, 1.3, 0.5], c: E.glow, c2: E.light, ch: 'g', jit: 0 });
          });
      }
    }
    {
      const yc = yR + 0.7,
        zc = ZBO - 0.32;
      b.add(K.box(1.3, yc, 0.7, 0.92, 0.9), { p: [XF, yc / 2, zc], c: PIERD, c2: PIER, jit: 0.04 });
      b.add(K.box(1.35, 0.22, 0.85), { p: [XF, yc + 0.05, zc + 0.05], c: PIERL, jit: 0 });
      b.add(K.box(0.7, 0.18, 0.4), { p: [XF, yc + 0.22, zc + 0.05], c: 0x2a2320, jit: 0 });
      cerc(XF, zc, 0.6);
      if (!bras)
        for (let i = 0; i < 5; i++) {
          const a = i * 1.3,
            r = 0.1 + i * 0.1;
          fu.add(K.ico(0.25 + i * 0.09, 0), { p: [XF + Math.sin(a) * r, yc + 0.5 + i * 0.6, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 5), jit: 0.05 });
        }
      haut = Math.max(haut, yc + 0.3);
    }

    if (!etage) {
      const za = ZO + 2.1;
      for (let i = 0; i < 9; i++) {
        const x = -2.6 + (i + 0.5) * (5.2 / 9);
        poutre(b, [x, HM - 0.25, ZO + 0.1], [x, HM - 0.95, za + 0.25], 5.2 / 9 + 0.01, 0.06, { c: i % 2 ? TOILEL : TOILE, jit: 0.02 });
      }
      for (let i = 0; i < 9; i++) {
        const x = -2.6 + (i + 0.5) * (5.2 / 9);
        plaque(b, [[-5.2 / 18, 0], [5.2 / 18, 0], [0, -0.22]], 0.02, { p: [x, HM - 0.97, za + 0.27], c: i % 2 ? TOILEL : TOILE, jit: 0 });
      }
      for (const sd of [1, -1]) {
        b.add(K.box(0.16, HM - 0.9, 0.16), { p: [sd * 2.45, (HM - 0.9) / 2, za], c: CHENE, c2: CHENEL, jit: 0.03 });
        poutre(b, [sd * 2.45, HM - 1.6, za], [sd * 2.45, HM - 1.0, za - 0.6], 0.12, 0.12, { c: CHENE });
        cerc(sd * 2.45, za, 0.2);
      }
      poutre(b, [-2.6, HM - 0.92, za], [2.6, HM - 0.92, za], 0.14, 0.14, { c: CHENE });
    }
    {
      const ze = ZO + 0.08,
        ye = DH + 0.75;
      b.add(K.box(2.2, 0.62, 0.08), { p: [0, ye, ze], c: dor ? 0x3b2716 : BOISD, c2: dor ? 0x5a3a22 : BOIS, jit: 0.03 });
      b.add(K.box(2.3, 0.08, 0.1), { p: [0, ye + 0.33, ze], c: TR, ch: 's', jit: 0 });
      b.add(K.box(2.3, 0.08, 0.1), { p: [0, ye - 0.33, ze], c: TR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.11, 0.12, 0.26, 8), { p: [sd * 0.62, ye, ze + 0.08], c: ORD, c2: OR, ch: 's', jit: 0 });
        b.add(K.cyl(0.12, 0.11, 0.06, 8), { p: [sd * 0.62, ye + 0.15, ze + 0.08], c: MOUSSE, jit: 0 });
        b.add(K.torus(0.07, 0.022, 3, 6, PI), { p: [sd * 0.62 + 0.12, ye, ze + 0.08], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      }
      for (let i = 0; i < 3; i++) b.add(K.box(0.18, 0.05, 0.04), { p: [-0.25 + i * 0.25, ye + 0.02 * (i % 2), ze + 0.07], r: [0, 0, 0.3 - i * 0.3], c: TR2, ch: 's', jit: 0 });
    }
    {
      const xb = -2.75;
      b.add(K.box(1.9, 0.08, 0.42), { p: [xb, yd + 0.48, ZO + 0.32], c: BOISL, jit: 0.03 });
      for (const k of [-0.75, 0.75]) b.add(K.box(0.08, 0.46, 0.36), { p: [xb + k, yd + 0.23, ZO + 0.32], c: BOISD, jit: 0 });
      chaine(xb - 0.8, ZO + 0.35, xb + 0.8, ZO + 0.35, 0.3);
      for (const q of terr ? [[2.45, ZO + 0.65]] : [[2.45, ZO + 0.65], [3.9, ZO + 0.7]]) {
        tonneau(b, q[0], yd + 0.5, q[1], 0.36, 1.0, true, q[0]);
        chope(b, q[0] - 0.1, yd + 1.0, q[1] + 0.08, 0.4, null, true);
        chope(b, q[0] + 0.14, yd + 1.0, q[1] - 0.1, 2.2, null, false);
        cerc(q[0], q[1], 0.48);
      }
      b.group({ p: [1.25, yd, ZO + 1.55], r: [0, -0.35, 0] }, g => {
        g.add(K.box(0.62, 0.86, 0.05), { p: [0, 0.75, 0.13], r: [-0.17, 0, 0], c: 0x2d3330, jit: 0 });
        g.add(K.box(0.7, 0.94, 0.05), { p: [0, 0.75, 0.11], r: [-0.17, 0, 0], c: BOIS, jit: 0 });
        g.add(K.box(0.66, 0.94, 0.05), { p: [0, 0.75, -0.13], r: [0.17, 0, 0], c: BOISD, jit: 0 });
        for (let i = 0; i < 4; i++) g.add(K.box(0.38 - (i % 2) * 0.12, 0.035, 0.02), { p: [-0.04, 0.98 - i * 0.14, 0.175 + i * 0.024], r: [-0.17, 0, 0], c: 0xf2efe4, jit: 0 });
      });
      cerc(1.25, ZO + 1.55, 0.35);
    }
    if (tuile) {
      const xs = 3.9,
        ys = etage ? Y2 - 0.65 : HM - 0.75,
        zs = ZO + (etage ? 0.45 : 0.05);
      poutre(b, [xs, ys, zs], [xs, ys, zs + 1.5], 0.07, 0.07, { c: dor ? OR : FER, ch: 's', jit: 0 });
      poutre(b, [xs, ys - 0.6, zs], [xs, ys, zs + 0.9], 0.05, 0.05, { c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.torus(0.18, 0.025, 3, 10), { p: [xs, ys - 0.2, zs + 0.35], r: [0, PI / 2, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
      for (const z of [zs + 0.75, zs + 1.35]) b.add(K.box(0.03, 0.22, 0.03), { p: [xs, ys - 0.12, z], c: FER, ch: 's', jit: 0 });
      b.add(K.box(0.12, 0.8, 0.82), { p: [xs, ys - 0.62, zs + 1.05], c: dor ? 0x3b2716 : BOISD, c2: dor ? 0x5a3a22 : BOIS, jit: 0.03 });
      b.add(K.box(0.08, 0.9, 0.92), { p: [xs, ys - 0.62, zs + 1.05], c: TR, ch: 's', jit: 0 });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.14, 0.15, 0.34, 8), { p: [xs + sd * 0.07, ys - 0.66, zs + 1.0], s: [0.5, 1, 1], c: ORD, c2: OR, ch: 's', jit: 0 });
        b.add(K.cyl(0.15, 0.14, 0.07, 8), { p: [xs + sd * 0.07, ys - 0.46, zs + 1.0], s: [0.5, 1, 1], c: MOUSSE, jit: 0 });
        b.add(K.torus(0.09, 0.025, 3, 6, PI), { p: [xs + sd * 0.07, ys - 0.66, zs + 1.15], r: [0, -PI / 2, -PI / 2], c: OR, ch: 's', jit: 0 });
      }
      for (const sd of [1, -1]) {
        b.add(K.box(0.08, 0.08, 0.4), { p: [sd * 1.35, 2.75, ZO + 0.2], c: FER, ch: 's', jit: 0 });
        b.add(K.box(0.24, 0.34, 0.24), { p: [sd * 1.35, 2.52, ZO + 0.38], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.cone(0.2, 0.18, 4), { p: [sd * 1.35, 2.78, ZO + 0.38], r: [0, PI / 4, 0], c: TR, ch: 's', jit: 0 });
      }
    }

    if (terr) {
      b.add(K.box(2 * XD, YD, ZD - ZO), { p: [0, YD / 2, (ZD + ZO) / 2], c: BOISD, c2: BOIS, jit: 0.02 });
      for (let i = 0; i < 12; i++) dalle(b, -XD, XD, ZO + (i * (ZD - ZO)) / 12, ZO + ((i + 0.92) * (ZD - ZO)) / 12, YD + 0.005, i % 2 ? BOISL : PAL.plank, 0.03);
      const rail = (x0, z0, x1, z1) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.9));
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            z = z0 + ((z1 - z0) * i) / n;
          b.add(K.box(0.12, 0.85, 0.12), { p: [x, YD + 0.42, z], c: CHENE, jit: 0.03 });
        }
        poutre(b, [x0, YD + 0.86, z0], [x1, YD + 0.86, z1], 0.12, 0.1, { c: dor ? OR : BOISL, ch: dor ? 's' : 'm', jit: 0 });
        poutre(b, [x0, YD + 0.45, z0], [x1, YD + 0.45, z1], 0.07, 0.07, { c: BOISD, jit: 0 });
        chaine(x0, z0, x1, z1, 0.2);
      };
      for (const sd of [1, -1]) {
        rail(sd * XD, ZD - 0.06, sd * 1.25, ZD - 0.06);
        rail(sd * XD, ZO + 0.6, sd * XD, ZD - 0.06);
      }
      for (const sd of [1, -1]) {
        const x = sd * 3.45,
          z = 6.05;
        b.add(K.cyl(0.45, 0.45, 0.06, 10), { p: [x, YD + 0.78, z], c: BOISL, jit: 0.03 });
        b.add(K.cyl(0.06, 0.18, 0.75, 6), { p: [x, YD + 0.38, z], c: BOISD, jit: 0 });
        for (const k of [1, -1]) b.add(K.cyl(0.18, 0.16, 0.48, 7), { p: [x + k * 0.68, YD + 0.24, z], c: BOIS, c2: BOISL, jit: 0.03 });
        chope(b, x - 0.12, YD + 0.81, z + 0.1, 1, null, true);
        chope(b, x + 0.16, YD + 0.81, z - 0.08, 3, null, true);
        cerc(x, z, 0.75);
      }
      const LAMP = [0xff6a4a, 0xffd25a, 0x7ee07a, 0x6ac8ff, 0xff9ad8, 0xffa040],
        guirlande = (a, c, n, f) => {
          const P = [];
          for (let i = 0; i <= 8; i++) {
            const t = i / 8;
            P.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t - f * Math.sin(PI * t), a[2] + (c[2] - a[2]) * t]);
          }
          b.add(K.tube(P, 0.012, 3, { open: true }), { c: 0x2a2320, jit: 0 });
          for (let i = 1; i < n; i++) {
            const t = i / n,
              x = a[0] + (c[0] - a[0]) * t,
              y = a[1] + (c[1] - a[1]) * t - f * Math.sin(PI * t),
              z = a[2] + (c[2] - a[2]) * t;
            b.add(K.oct(0.13), { p: [x, y - 0.13, z], s: [1, 1.25, 1], r: [0, i, 0], c: LAMP[i % LAMP.length], ch: 'g', jit: 0 });
          }
        };
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.07, 0.09, 3.2, 6), { p: [sd * (XD - 0.05), YD + 1.6, ZD - 0.08], c: CHENE, c2: CHENEL, jit: 0 });
        b.add(K.oct(0.1), { p: [sd * (XD - 0.05), YD + 3.25, ZD - 0.08], c: dor ? OR : FER, ch: 's', jit: 0 });
        guirlande([sd * (XD - 0.05), YD + 3.1, ZD - 0.08], [sd * (WO - 0.1), HM - 0.2, ZO + 0.08], 7, 0.35);
      }
      guirlande([-(XD - 0.05), YD + 3.1, ZD - 0.08], [XD - 0.05, YD + 3.1, ZD - 0.08], 13, 0.55);
      const X0 = -WO - 0.25,
        X1 = -7.55,
        ZT = [1.75, -0.6, -2.95],
        yt = 2.75;
      for (const x of [X0, X1])
        for (const z of ZT) {
          b.add(K.box(0.18, yt, 0.18), { p: [x, yt / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
          cerc(x, z, 0.2);
        }
      for (const x of [X0, X1]) b.add(K.box(0.18, 0.2, ZT[0] - ZT[2] + 0.4), { p: [x, yt + 0.08, (ZT[0] + ZT[2]) / 2], c: CHENE, jit: 0.03 });
      for (let i = 0; i < 9; i++) b.add(K.box(X0 - X1 + 0.4, 0.12, 0.12), { p: [(X0 + X1) / 2, yt + 0.24, ZT[2] - 0.1 + (i * (ZT[0] - ZT[2] + 0.2)) / 8], c: BOIS, jit: 0.03 });
      for (const q of [[X1, ZT[0]], [X1, ZT[2]], [X0, ZT[1]]])
        b.add(K.tube(K.curve([[q[0], 0, q[1]], [q[0] + 0.12, 0.8, q[1] + 0.1], [q[0] - 0.1, 1.6, q[1] - 0.08], [q[0] + 0.05, yt + 0.2, q[1]]], 6), [0.09, 0.08, 0.07, 0.06, 0.06, 0.05, 0.05], 4, { open: true }), { c: PAL.barkD, c2: PAL.bark, jit: 0.06 });
      for (let i = 0; i < 16; i++) {
        const x = X1 + 0.35 + ((i * 0.37) % 1) * (X0 - X1 - 0.6),
          z = ZT[2] + 0.1 + ((i * 0.61) % 1) * (ZT[0] - ZT[2] - 0.2);
        b.add(K.ico(0.42 + (i % 3) * 0.08, 0), { p: [x, yt + 0.38, z], s: [1.2, 0.5, 1.2], r: [0, i, 0], c: FEUIL, c2: FEUILL, jit: 0.07 });
      }
      for (let i = 0; i < 9; i++) {
        const x = X1 + 0.5 + ((i * 0.43) % 1) * (X0 - X1 - 0.9),
          z = ZT[2] + 0.4 + ((i * 0.71) % 1) * (ZT[0] - ZT[2] - 0.8);
        b.add(K.cone(0.13, 0.32, 5), { p: [x, yt - 0.02, z], r: [PI, i, 0], c: RAISIN, c2: RAISINL, jit: 0.05 });
      }
      {
        const xt = (X0 + X1) / 2,
          zt0 = ZT[2] + 0.55,
          zt1 = ZT[0] - 0.55;
        b.add(K.box(0.85, 0.08, zt1 - zt0), { p: [xt, 0.78, (zt0 + zt1) / 2], c: BOISL, jit: 0.03 });
        for (const z of [zt0 + 0.3, zt1 - 0.3]) b.add(K.box(0.7, 0.74, 0.08), { p: [xt, 0.37, z], c: BOISD, jit: 0 });
        for (const sd of [1, -1]) {
          b.add(K.box(0.34, 0.07, zt1 - zt0 - 0.2), { p: [xt + sd * 0.72, 0.46, (zt0 + zt1) / 2], c: BOIS, jit: 0.03 });
          for (const z of [zt0 + 0.4, zt1 - 0.4]) b.add(K.box(0.3, 0.44, 0.07), { p: [xt + sd * 0.72, 0.22, z], c: BOISD, jit: 0 });
        }
        for (let i = 0; i < 5; i++) chope(b, xt + (i % 2 ? 0.2 : -0.22), 0.82, zt0 + 0.5 + i * ((zt1 - zt0 - 1) / 4), i, null, i % 2 === 0);
        chaine(xt, zt0, xt, zt1, 0.75);
      }
      for (const z of [ZT[0], ZT[2]]) guirlande([X1, yt + 0.05, z], [X0, yt + 0.05, z], 5, 0.25);
      guirlande([X1, yt + 0.05, ZT[2]], [X1, yt + 0.05, ZT[0]], 9, 0.35);
    }

    if (bras) {
      const X0 = WO + 0.2,
        X1 = 7.3,
        Z0 = -3.25,
        Z1 = 1.6,
        ya = HM - 0.35,
        yb = 2.75;
      for (const x of [X1])
        for (const z of [Z0, (Z0 + Z1) / 2, Z1]) {
          b.add(K.box(0.2, yb, 0.2), { p: [x, yb / 2, z], c: CHENE, c2: CHENEL, jit: 0.03 });
          cerc(x, z, 0.22);
        }
      for (const z of [Z0, Z1]) b.add(K.box(0.2, ya, 0.2), { p: [X0, ya / 2, z], c: CHENE, jit: 0.03 });
      poutre(b, [X1, yb, Z0 - 0.1], [X1, yb, Z1 + 0.1], 0.22, 0.22, { c: CHENE });
      {
        const al = Math.atan2(yb - ya, X1 - X0),
          l = Math.hypot(X1 - X0 + 0.25, ya - yb);
        b.add(K.box(l, 0.2, Z1 - Z0 + 0.3), { p: [(X0 + X1 + 0.25) / 2, (ya + yb) / 2 + 0.12, (Z0 + Z1) / 2], r: [0, 0, al], c: TUIL, c2: TUILL, jit: 0.03 });
        for (let i = 0; i < 4; i++) {
          const u = (i + 0.5) / 4;
          b.add(K.box(0.07, 0.09, Z1 - Z0 + 0.32), { p: [X0 + (X1 - X0) * u + 0.1, ya + (yb - ya) * u + 0.24, (Z0 + Z1) / 2], r: [0, 0, al], c: 0x7a2e22, jit: 0 });
        }
      }
      dalle(b, X0, X1 + 0.1, Z0 - 0.1, Z1 + 0.1, 0.03, PIERD, 0.05);
      const cuve = (x, z, r, h) => {
        b.add(K.cyl(r + 0.12, r + 0.16, 0.55, 10), { p: [x, 0.28, z], c: BRIQ, c2: BRIQL, jit: 0.05 });
        b.add(K.box(0.4, 0.26, 0.1), { p: [x, 0.25, z + r + 0.13], c: 0xff7a2e, c2: 0xffd27a, ch: 'g', jit: 0 });
        b.add(K.cyl(r, r * 0.96, h, 12), { p: [x, 0.55 + h / 2, z], c: CUIV, c2: CUIVL, ch: 's', jit: 0.02 });
        b.add(K.dome(r, 12, 3), { p: [x, 0.55 + h, z], c: CUIV, c2: CUIVL, ch: 's', jit: 0 });
        for (const t of [0.2, 0.8]) b.add(K.cyl(r + 0.02, r + 0.02, 0.05, 12, { open: true }), { p: [x, 0.55 + h * t, z], c: dor ? OR : LAIL, ch: 's', jit: 0 });
        b.add(K.cyl(0.14, 0.14, 0.1, 8), { p: [x, 0.58 + h + r * 0.98, z], c: LAIL, ch: 's', jit: 0 });
        b.add(K.tube(K.curve([[x, 0.6 + h + r, z], [x, 1.05 + h + r, z], [x - 0.5, 1.2 + h + r, z], [X0 - 0.45, ya - 0.5, z]], 8), 0.07, 5, { open: true }), { c: CUIV, c2: CUIVL, ch: 's', jit: 0 });
        cerc(x, z, r + 0.2);
      };
      cuve(6.2, -1.95, 0.75, 1.35);
      cuve(6.25, 0.3, 0.68, 1.15);
      for (let i = 0; i < 4; i++) b.add(K.box(0.5, 0.42, 0.36, 0.8, 0.8), { p: [X0 + 0.45 + (i % 2) * 0.5, 0.21 + Math.floor(i / 2) * 0.38, Z1 - 0.3 - (i % 2) * 0.05], r: [0, i * 0.3, 0], c: 0xc9b07a, c2: 0xe3d0a0, jit: 0.05 });
      cerc(X0 + 0.7, Z1 - 0.3, 0.5);
      tonneau(b, 6.85, 0.4, 1.2, 0.36, 0.9, false, 0);
      tonneau(b, 6.7, 0.4, Z0 + 0.5, 0.36, 0.9, false, PI / 2);
      poutre(b, [X0 + 0.25, 0.1, Z0 + 1.0], [X0 + 0.55, 2.2, Z0 + 0.9], 0.06, 0.06, { c: BOISL, jit: 0 });
      {
        const xc = 6.55,
          zc = -3.6,
          hc = 12.4;
        b.add(K.box(1.0, hc, 1.0, 0.82, 0.82), { p: [xc, hc / 2, zc], c: BRIQ, c2: BRIQL, jit: 0.04 });
        for (const y of [hc * 0.35, hc * 0.7]) b.add(K.box(0.98 - (y / hc) * 0.17, 0.12, 0.98 - (y / hc) * 0.17), { p: [xc, y, zc], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(1.05, 0.35, 1.05), { p: [xc, hc + 0.1, zc], c: PIERL, jit: 0 });
        b.add(K.box(0.6, 0.12, 0.6), { p: [xc, hc + 0.3, zc], c: 0x2a2320, jit: 0 });
        cerc(xc, zc, 0.6);
        for (let i = 0; i < 6; i++) {
          const a = i * 1.1,
            r = 0.15 + i * 0.12;
          fu.add(K.ico(0.3 + i * 0.11, 0), { p: [xc + Math.sin(a) * r, hc + 0.7 + i * 0.7, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 6), jit: 0.05 });
        }
        haut = Math.max(haut, hc + 0.5);
      }
    }

    let gp = null;
    if (dor) {
      gp = [0, yR + 1.1, zr1 - 0.25];
      gi.add(K.cyl(0.03, 0.03, 0.7, 5), { p: [gp[0], gp[1] + 0.1, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.box(1.4, 0.05, 0.05), { p: [gp[0], gp[1] + 0.25, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.cone(0.1, 0.25, 4), { p: [gp[0] + 0.78, gp[1] + 0.25, gp[2]], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      plaque(gi, [[0, 0.2], [-0.32, 0.06], [-0.32, -0.06], [0, -0.2]], 0.03, { p: [gp[0] - 0.62, gp[1] + 0.25, gp[2]], c: OR, ch: 's', jit: 0 });
      gi.add(K.cyl(0.15, 0.16, 0.34, 8), { p: [gp[0], gp[1] + 0.62, gp[2]], c: ORD, c2: OR, ch: 's', jit: 0 });
      gi.add(K.cyl(0.16, 0.15, 0.07, 8), { p: [gp[0], gp[1] + 0.82, gp[2]], c: 0xfff2c4, ch: 's', jit: 0 });
      gi.add(K.torus(0.09, 0.025, 3, 6, PI), { p: [gp[0] + 0.16, gp[1] + 0.63, gp[2]], r: [0, 0, -PI / 2], c: OR, ch: 's', jit: 0 });
      b.add(K.cyl(0.07, 0.1, 0.3, 6), { p: [gp[0], gp[1] - 0.15, gp[2]], c: OR, ch: 's', jit: 0 });
      haut = Math.max(haut, gp[1] + 1.0);
    }

    {
      const n = 20,
        dx = (2 * W) / n;
      for (let i = 0; i < n; i++) dalle(d, -W + i * dx, -W + (i + 1) * dx, ZJ, ZI + 0.25, Y0 + 0.005, i % 3 === 0 ? BOIS : i % 3 === 1 ? PAL.plank : 0x9a6c3e, 0.04);
      const yl = Y0 + 1.05,
        yh = HM - 0.32,
        mur = (p, w, ry) => {
          pan(d, [p[0], (yl + yh) / 2, p[1]], w, yh - yl, { ry, c: CREPID, c2: CREPI });
          d.group({ p: [p[0], 0, p[1]], r: [0, ry, 0] }, g => {
            g.add(K.box(w, yl - Y0, 0.06), { p: [0, (yl + Y0) / 2, 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
            g.add(K.box(w, 0.08, 0.1), { p: [0, yl, 0.04], c: CHENE, jit: 0 });
            const m = Math.max(1, Math.round(w / 1.4));
            for (let i = 0; i <= m; i++) g.add(K.box(0.16, yh - yl, 0.06), { p: [-w / 2 + 0.08 + (i * (w - 0.16)) / m, (yl + yh) / 2, 0.03], c: CHENE, c2: CHENEL, jit: 0.04 });
          });
        };
      for (const sd of [1, -1]) mur([sd * (W - 0.01), (ZI + ZJ) / 2], ZI - ZJ, (-sd * PI) / 2);
      mur([0, ZJ + 0.01], 2 * W, 0);
      for (const sd of [1, -1]) {
        const wx = W - DP - 0.2;
        mur([sd * (W - wx / 2), ZI - 0.01], wx, PI);
      }
      pan(d, [0, (DH + 0.36 + yh) / 2, ZI - 0.01], 2 * DP + 0.4, yh - DH - 0.36, { ry: PI, c: CREPID, c2: CREPI });
      d.add(K.box(2 * DP + 0.9, 0.34, 0.1), { p: [0, DH + 0.18, ZI - 0.04], c: CHENE, c2: CHENEL, jit: 0.03 });
      pan(d, [0, HM - 0.1, (ZI + ZJ) / 2], 2 * W, ZI - ZJ, { rx: PI / 2, c: 0x7a5434 });
      for (let i = 0; i < 11; i++) d.add(K.box(2 * W, 0.18, 0.14), { p: [0, HM - 0.2, ZJ + 0.3 + (i * (ZI - ZJ - 0.6)) / 10], c: CHENE, c2: CHENEL, jit: 0.04 });
      for (const x of [-1.7, 2.55]) {
        d.add(K.box(0.3, 0.32, ZI - ZJ), { p: [x, HM - 0.42, (ZI + ZJ) / 2], c: CHENE, c2: CHENEL, jit: 0.03 });
        for (const z of [ZI - 0.2, ZJ + 0.2]) poutre(d, [x, HM - 1.0, z], [x, HM - 0.55, z - Math.sign(z) * 0.5], 0.2, 0.18, { c: CHENE });
      }
      const fd = (p, ry, w, h) =>
        d.group({ p, r: [0, ry, 0] }, g => {
          g.add(K.box(w, h, 0.04), { c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          g.add(K.box(w + 0.2, 0.12, 0.2), { p: [0, -h / 2 - 0.06, 0.06], c: BOISL, jit: 0 });
          for (const a of [0, 1]) g.add(K.box(a ? 0.05 : w, a ? h : 0.05, 0.06), { p: [0, 0, 0.03], c: CHENE, jit: 0 });
          for (const sd of [1, -1]) g.add(K.box(0.1, h + 0.1, 0.08), { p: [sd * (w / 2 + 0.05), 0, 0.03], c: CHENE, jit: 0 });
        });
      for (const sd of [1, -1]) {
        fd([sd * 2.75, 1.85, ZI - 0.09], PI, 1.0, 1.25);
        fd([sd * (W - 0.09), 1.85, 2.55], (-sd * PI) / 2, 0.9, 1.2);
      }
      fd([-1.55, 2.0, ZJ + 0.09], 0, 0.7, 0.9);
      for (const q of [[-1.45, ZI - 0.05, PI], [1.45, ZI - 0.05, PI], [-W + 0.05, -2.95, PI / 2], [W - 0.05, 1.75, -PI / 2]])
        d.group({ p: [q[0], Y0 + 2.45, q[1]], r: [0, q[2], 0] }, g => {
          g.add(K.box(0.06, 0.06, 0.3), { p: [0, 0.18, 0.15], c: FER, ch: 's', jit: 0 });
          g.add(K.box(0.2, 0.28, 0.2), { p: [0, 0, 0.3], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          g.add(K.cone(0.17, 0.14, 4), { p: [0, 0.2, 0.3], r: [0, PI / 4, 0], c: TR, ch: 's', jit: 0 });
        });
    }

    {
      const xc = -2.85,
        z0 = -2.3,
        z1 = 1.3,
        lc = z1 - z0,
        zm = (z0 + z1) / 2;
      d.add(K.box(0.6, 1.0, lc), { p: [xc, Y0 + 0.5, zm], c: CHENE, c2: CHENEL, jit: 0.03 });
      for (let i = 0; i < 5; i++) d.add(K.box(0.04, 0.6, lc / 5 - 0.16), { p: [xc + 0.31, Y0 + 0.5, z0 + (i + 0.5) * (lc / 5)], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(0.78, 0.08, lc + 0.12), { p: [xc + 0.05, Y0 + 1.04, zm], c: BOISL, c2: 0xd2a26a, jit: 0.02 });
      d.add(K.cyl(0.03, 0.03, lc, 6), { p: [xc + 0.42, Y0 + 0.16, zm], r: [PI / 2, 0, 0], c: TR, c2: TR2, ch: 's', jit: 0 });
      for (const z of [-2.0, -1.6, -1.2]) {
        d.add(K.cyl(0.05, 0.07, 0.45, 6), { p: [xc - 0.1, Y0 + 1.3, z], c: TR, c2: TR2, ch: 's', jit: 0 });
        d.add(K.box(0.05, 0.22, 0.05), { p: [xc - 0.1, Y0 + 1.62, z], r: [0, 0, 0.3], c: CHENE, jit: 0 });
        d.add(K.box(0.14, 0.04, 0.06), { p: [xc + 0.02, Y0 + 1.42, z], c: TR, ch: 's', jit: 0 });
      }
      chope(d, xc + 0.18, Y0 + 1.08, 0.2, 0.5, null, true);
      chope(d, xc + 0.15, Y0 + 1.08, 0.5, 2.0, LAI, true);
      chope(d, xc + 0.2, Y0 + 1.08, -2.0, 1.2, null, true);
      d.add(K.cyl(0.2, 0.12, 0.1, 8), { p: [xc + 0.05, Y0 + 1.13, 0.95], c: BOISD, jit: 0 });
      for (let i = 0; i < 4; i++) d.add(K.ico(0.055, 0), { p: [xc + 0.05 + Math.sin(i * 1.6) * 0.09, Y0 + 1.2 + (i > 2 ? 0.06 : 0), 0.95 + Math.cos(i * 1.6) * 0.09], c: i % 2 ? 0xd8402e : 0x8cc04a, jit: 0.04 });
      chaine(xc, z0, xc, z1, 0.38);
      cerc(xc, z1 + 0.1, 0.38);
      for (const y of [1.35, 1.85, 2.35]) {
        d.add(K.box(0.34, 0.06, lc), { p: [-W + 0.18, Y0 + y, zm], c: BOIS, c2: BOISL, jit: 0.03 });
        for (let i = 0; i < 6; i++) {
          const z = z0 + 0.2 + i * ((lc - 0.4) / 5),
            c = [0x2f6a3a, 0x7a2e40, 0x3a5a8a, 0x9a7a2a, 0x5a3a7a][(i + y * 3) % 5 | 0];
          d.add(K.cyl(0.055, 0.06, 0.24, 5), { p: [-W + 0.2, Y0 + y + 0.15, z], c, c2: K.mix(c, 0xffffff, 0.35), ch: 's', jit: 0 });
          d.add(K.cone(0.04, 0.12, 4), { p: [-W + 0.2, Y0 + y + 0.33, z], c, ch: 's', jit: 0 });
        }
      }
      d.add(K.box(0.14, 0.14, lc + 0.4), { p: [xc + 0.05, HM - 1.15, zm], c: CHENE, jit: 0.03 });
      for (const z of [z0 + 0.1, z1 - 0.1]) d.add(K.box(0.04, 0.95, 0.04), { p: [xc + 0.05, HM - 0.65, z], c: FER, jit: 0 });
      for (let i = 0; i < 5; i++) {
        const z = z0 + 0.3 + i * ((lc - 0.6) / 4);
        d.add(K.box(0.02, 0.1, 0.02), { p: [xc + 0.05, HM - 1.27, z], c: FER, jit: 0 });
        chope(d, xc + 0.05, HM - 1.49, z, i * 0.9, i % 3 === 1 ? LAI : null, false);
      }
      for (const q of [[-3.6, -2.75], [-3.2, -2.75]]) {
        d.add(K.box(0.02, 0.4, 0.02), { p: [q[0], HM - 0.6, q[1]], c: PAL.rope, jit: 0 });
        d.add(K.sph(0.13, 7, 5), { p: [q[0], HM - 1.0, q[1]], s: [1, 1.7, 1], c: 0x9a4a2e, c2: 0xc87a50, jit: 0.04 });
      }
    }
    {
      const zt = -3.8;
      for (const x of [-3.85, -2.95]) {
        tonneau(d, x, Y0 + 0.62, zt, 0.42, 0.95, false, 0);
        d.add(K.cyl(0.03, 0.03, 0.16, 5), { p: [x, Y0 + 0.5, zt + 0.55], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
        d.add(K.box(0.05, 0.12, 0.05), { p: [x, Y0 + 0.43, zt + 0.62], c: TR, ch: 's', jit: 0 });
      }
      tonneau(d, -3.4, Y0 + 1.36, zt, 0.38, 0.9, false, 0);
      for (const sd of [1, -1]) d.add(K.box(1.95, 0.14, 0.12), { p: [-3.4, Y0 + 0.14, zt + sd * 0.32], c: CHENE, jit: 0 });
      cerc(-3.4, zt, 0.95);
      cerc(-2.75, zt + 0.1, 0.55);
      tonneau(d, -1.3, Y0 + 0.45, -3.85, 0.33, 0.85, true, 0);
      chope(d, -1.3, Y0 + 0.88, -3.85, 0.3, null, false);
      cerc(-1.3, -3.85, 0.45);
    }
    {
      const SK = PAL.skin;
      pa.group({ p: [-3.6, Y0, -0.5], r: [0, PI / 2, 0] }, g => {
        for (const sd of [1, -1]) g.add(K.cyl(0.1, 0.09, 0.8, 6), { p: [sd * 0.12, 0.4, 0], c: 0x3b3a44, jit: 0 });
        g.add(K.sph(0.36, 9, 7), { p: [0, 1.02, 0.02], s: [1, 1.15, 0.9], c: 0xf2eee2, c2: 0xffffff, jit: 0 });
        g.add(K.box(0.62, 0.5, 0.08, 1, 1), { p: [0, 1.15, 0.27], c: 0x5a3a24, c2: 0x7a5232, jit: 0.03 });
        g.add(K.box(0.56, 0.75, 0.06, 1.05, 1), { p: [0, 0.68, 0.33], c: 0xf3ead6, c2: 0xe8dcc0, jit: 0.02 });
        g.add(K.box(0.6, 0.06, 0.38), { p: [0, 0.98, 0.1], c: 0xe8dcc0, jit: 0 });
        g.add(K.cyl(0.11, 0.12, 0.12, 7), { p: [0, 1.46, 0], c: SK, jit: 0 });
        g.add(K.sph(0.2, 9, 7), { p: [0, 1.66, 0.01], s: [1, 1.05, 1], c: SK, c2: K.mix(SK, 0xffffff, 0.15), flat: false, jit: 0 });
        g.add(K.sph(0.06, 6, 4), { p: [0, 1.64, 0.2], c: 0xe0866a, flat: false, jit: 0 });
        for (const sd of [1, -1]) {
          g.add(K.box(0.04, 0.05, 0.02), { p: [sd * 0.075, 1.72, 0.185], c: 0x1c2127, jit: 0 });
          g.add(K.box(0.09, 0.03, 0.03), { p: [sd * 0.08, 1.77, 0.18], r: [0, 0, sd * 0.2], c: 0x6a4a30, jit: 0 });
          g.add(K.cone(0.04, 0.17, 5), { p: [sd * 0.1, 1.585, 0.185], r: [0.25, 0, -sd * 2.2], c: 0x5a3a22, c2: 0x7a5a38, jit: 0 });
          g.add(K.ico(0.08, 0), { p: [sd * 0.17, 1.7, -0.04], s: [0.7, 1.2, 1], c: 0x6a4a30, jit: 0.05 });
          g.add(K.ico(0.05, 0), { p: [sd * 0.2, 1.66, 0.02], c: SK, jit: 0 });
        }
        g.add(K.tube([[0.27, 1.32, 0], [0.4, 1.05, 0.12], [0.3, 1.0, 0.33]], [0.09, 0.08, 0.075], 5), { c: 0xf2eee2, jit: 0 });
        g.add(K.ico(0.07, 0), { p: [0.27, 1.02, 0.38], c: SK, jit: 0 });
      });
      br.group({ p: [-3.6, Y0, -0.5], r: [0, PI / 2, 0] }, g => {
        g.add(K.tube([[-0.27, 1.32, 0], [-0.38, 1.08, 0.15], [-0.18, 1.12, 0.36]], [0.09, 0.08, 0.075], 5), { c: 0xf2eee2, jit: 0 });
        g.add(K.ico(0.07, 0), { p: [-0.14, 1.13, 0.4], c: PAL.skin, jit: 0 });
        chope(g, -0.1, 1.0, 0.44, 0, LAI, false);
        g.add(K.box(0.16, 0.18, 0.03), { p: [-0.02, 1.16, 0.44], r: [0.2, 0.3, 0.4], c: 0xf3ead6, jit: 0 });
      });
      cerc(-3.6, -0.5, 0.38);
    }
    {
      const FW = bras ? 3.0 : 2.5,
        zf = ZJ + 0.45,
        yo = 1.2;
      for (const sd of [1, -1]) d.add(K.box(0.4, yo + 0.33, 0.9), { p: [XF + sd * (FW / 2 - 0.2), Y0 + (yo + 0.33) / 2, ZJ + 0.45], c: PIERD, c2: PIERL, jit: 0.04 });
      d.add(K.box(FW, 0.34, 0.9), { p: [XF, Y0 + yo + 0.16, ZJ + 0.45], c: PIERD, c2: PIER, jit: 0.03 });
      d.add(K.box(FW - 0.8, yo, 0.05), { p: [XF, Y0 + yo / 2, ZJ + 0.03], c: 0x221c1a, c2: 0x3a302a, jit: 0.03 });
      for (const sd of [1, -1]) d.add(K.box(0.05, yo, 0.85), { p: [XF + sd * (FW / 2 - 0.42), Y0 + yo / 2, ZJ + 0.45], c: 0x2a221e, jit: 0 });
      d.add(K.box(FW + 0.4, 0.1, 0.65), { p: [XF, Y0 + 0.05, ZJ + 1.15], c: PIERL, c2: 0xece2cc, jit: 0.03 });
      d.add(K.box(FW - 0.8, 0.12, 0.8), { p: [XF, Y0 + 0.08, zf], c: 0x3a2e28, jit: 0 });
      d.add(K.box(FW - 0.9, 0.08, 0.6), { p: [XF, Y0 + 0.16, zf], c: 0xff7a2e, c2: 0xffb060, ch: 'g', jit: 0.05 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.05, 0.4, 0.05), { p: [XF + sd * 0.45, Y0 + 0.3, zf + 0.25], c: FER, ch: 's', jit: 0 });
        d.add(K.oct(0.06), { p: [XF + sd * 0.45, Y0 + 0.52, zf + 0.25], c: TR, ch: 's', jit: 0 });
      }
      for (let i = 0; i < 3; i++) d.add(K.cyl(0.09, 0.1, FW - 1.3, 6), { p: [XF, Y0 + 0.3 + (i === 2 ? 0.14 : 0), zf - 0.05 + (i - 0.5) * 0.18 * (i === 2 ? 0 : 1)], r: [0, i * 0.2 - 0.2, PI / 2], c: PAL.barkD, c2: PAL.bark, jit: 0.05 });
      for (let i = 0; i < (bras ? 5 : 4); i++) {
        const x = XF - (FW - 1.3) / 2 + 0.15 + (i * (FW - 1.6)) / ((bras ? 5 : 4) - 1);
        fe.add(K.cone(0.16 - (i % 2) * 0.04, 0.6 - (i % 2) * 0.18, 5), { p: [x, Y0 + 0.68 - (i % 2) * 0.09, zf + 0.02], r: [0, i, 0], c: 0xff7a2e, c2: 0xffe08a, ch: 'g', jit: 0 });
      }
      if (!bras) {
        d.add(K.box(0.04, 0.6, 0.04), { p: [XF, Y0 + yo - 0.3, zf - 0.05], c: FER, jit: 0 });
        d.add(K.lathe([[0.0, 0], [0.22, 0.02], [0.27, 0.16], [0.24, 0.32], [0.26, 0.35]], 9), { p: [XF, Y0 + 0.5, zf - 0.05], c: 0x262a2e, c2: 0x4a5058, ch: 's', jit: 0 });
        d.add(K.torus(0.24, 0.015, 3, 8, PI), { p: [XF, Y0 + 0.86, zf - 0.05], c: FER, jit: 0 });
      } else {
        for (const sd of [1, -1]) d.add(K.box(0.06, 0.8, 0.06), { p: [XF + sd * 1.05, Y0 + 0.4, zf + 0.3], c: FER, ch: 's', jit: 0 });
        d.add(K.cyl(0.025, 0.025, 2.3, 5), { p: [XF, Y0 + 0.78, zf + 0.3], r: [0, 0, PI / 2], c: FERL, ch: 's', jit: 0 });
        d.add(K.ico(0.24, 1), { p: [XF, Y0 + 0.78, zf + 0.3], s: [1.7, 0.9, 0.95], c: 0x8a3e1e, c2: 0xd07a3a, jit: 0.04 });
        d.add(K.box(0.04, 0.3, 0.04), { p: [XF + 1.15, Y0 + 0.65, zf + 0.3], c: FER, ch: 's', jit: 0 });
      }
      d.add(K.box(FW + 0.5, 0.14, 0.45), { p: [XF, Y0 + 1.59, ZJ + 0.92], c: CHENE, c2: CHENEL, jit: 0.03 });
      for (const sd of [1, -1]) poutre(d, [XF + sd * (FW / 2 + 0.05), Y0 + 1.15, ZJ + 0.82], [XF + sd * (FW / 2 + 0.05), Y0 + 1.52, ZJ + 1.05], 0.12, 0.12, { c: CHENE });
      d.add(K.box(FW - 0.1, HM - 0.1 - Y0 - 1.53, 0.7), { p: [XF, (Y0 + 1.53 + HM - 0.1) / 2, ZJ + 0.35], c: PIERD, c2: PIER, jit: 0.03 });
      d.add(K.box(REC.w + 0.22, REC.h + 0.22, 0.06), { p: [REC.x, REC.y, REC.z - 0.04], c: CHENE, c2: CHENEL, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(REC.w + 0.24, 0.06, 0.08), { p: [REC.x, REC.y + sd * (REC.h / 2 + 0.1), REC.z], c: TR, ch: 's', jit: 0 });
        d.add(K.box(0.06, REC.h + 0.24, 0.08), { p: [REC.x + sd * (REC.w / 2 + 0.1), REC.y, REC.z], c: TR, ch: 's', jit: 0 });
      }
      cerc(XF - FW / 2 + 0.3, ZJ + 0.6, 0.55);
      cerc(XF, ZJ + 0.55, 0.75);
      cerc(XF + FW / 2 - 0.3, ZJ + 0.6, 0.55);
      if (bras) cerc(XF, ZJ + 0.9, 0.6);
    }
    {
      const x = W - 0.07;
      d.add(K.box(0.1, DEF.h + 0.24, DEF.w + 0.24), { p: [x - 0.02, DEF.y, DEF.z], c: CHENE, c2: CHENEL, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.1, 0.1, DEF.w + 0.3), { p: [x - 0.04, DEF.y + sd * (DEF.h / 2 + 0.1), DEF.z], c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
        d.add(K.box(0.1, DEF.h + 0.3, 0.1), { p: [x - 0.04, DEF.y, DEF.z + sd * (DEF.w / 2 + 0.1)], c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
      }
      plaque(d, [[-0.75, 0], [0.75, 0], [0.55, 0.32], [0, 0.42], [-0.55, 0.32]], 0.08, { p: [x - 0.04, DEF.y + DEF.h / 2 + 0.15, DEF.z], ry: -PI / 2, c: CHENE, c2: CHENEL, jit: 0 });
      d.add(K.cyl(0.11, 0.12, 0.24, 8), { p: [x - 0.14, DEF.y + DEF.h / 2 + 0.36, DEF.z], c: TR, c2: TR2, ch: 's', jit: 0 });
      d.add(K.cyl(0.12, 0.11, 0.06, 8), { p: [x - 0.14, DEF.y + DEF.h / 2 + 0.5, DEF.z], c: MOUSSE, jit: 0 });
      d.add(K.box(0.2, 0.05, 1.3), { p: [x - 0.1, DEF.y - DEF.h / 2 - 0.18, DEF.z], c: BOIS, jit: 0 });
      d.add(K.cyl(0.05, 0.06, 0.08, 6), { p: [x - 0.12, DEF.y - DEF.h / 2 - 0.11, DEF.z + 0.55], c: 0x1c2127, ch: 's', jit: 0 });
      poutre(d, [x - 0.12, DEF.y - DEF.h / 2 - 0.09, DEF.z + 0.55], [x - 0.13, DEF.y - DEF.h / 2 + 0.02, DEF.z + 0.68], 0.02, 0.04, { c: 0xf4f1e8, jit: 0 });
      for (let i = 0; i < 3; i++) d.add(K.box(0.03, 0.03, 0.12), { p: [x - 0.1, DEF.y - DEF.h / 2 - 0.14, DEF.z - 0.3 + i * 0.07], r: [0, 0.2 * i, 0], c: 0xf4f1e8, jit: 0 });
    }
    {
      const xs = W - 0.45,
        zb = -2.05,
        zh = ZJ + 0.05,
        n = 11;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          y = Y0 + 0.2 + t * (HM - 0.5 - Y0),
          z = zb + (zh - zb) * t;
        d.add(K.box(0.85, 0.07, 0.3), { p: [xs, y, z], c: BOISL, c2: 0xd2a26a, jit: 0.03 });
      }
      for (const sd of [1, -1]) poutre(d, [xs + sd * 0.45, Y0 + 0.05, zb + 0.1], [xs + sd * 0.45, HM - 0.25, zh], 0.07, 0.28, { c: CHENE });
      for (let i = 0; i < 6; i++) {
        const t = i / 5,
          y = Y0 + 0.2 + t * (HM - 1.2 - Y0),
          z = zb + (zh - zb) * t * 0.82;
        d.add(K.box(0.05, 0.9, 0.05), { p: [xs - 0.47, y + 0.45, z], c: BOISD, jit: 0 });
      }
      poutre(d, [xs - 0.47, Y0 + 1.1, zb], [xs - 0.47, HM - 0.3, zb + (zh - zb) * 0.82], 0.08, 0.08, { c: dor ? OR : CHENEL, ch: dor ? 's' : 'm', jit: 0 });
      chaine(xs, zb - 0.1, xs, zh + 0.3, 0.48);
      d.add(K.box(0.5, 1.0, 0.04), { p: [xs, HM - 0.75, ZJ + 0.04], c: 0x1c1410, jit: 0 });
    }
    {
      const xt = 0.2,
        zt = -0.5,
        lt = 2.2;
      d.add(K.box(lt, 0.09, 0.9), { p: [xt, Y0 + 0.78, zt], c: BOISL, c2: 0xc89a62, jit: 0.02 });
      for (const sd of [1, -1]) {
        d.add(K.box(0.1, 0.72, 0.7), { p: [xt + sd * (lt / 2 - 0.3), Y0 + 0.37, zt], c: CHENE, jit: 0 });
        d.add(K.box(lt - 0.1, 0.07, 0.32), { p: [xt, Y0 + 0.46, zt + sd * 0.72], c: BOIS, c2: BOISL, jit: 0.03 });
        for (const k of [-0.8, 0.8]) d.add(K.box(0.07, 0.43, 0.26), { p: [xt + k, Y0 + 0.22, zt + sd * 0.72], c: BOISD, jit: 0 });
      }
      d.add(K.box(lt - 0.8, 0.08, 0.08), { p: [xt, Y0 + 0.22, zt], c: CHENE, jit: 0 });
      for (let i = 0; i < 4; i++) {
        const x = xt - 0.75 + i * 0.5,
          z = zt + (i % 2 ? 0.25 : -0.25);
        d.add(K.cyl(0.15, 0.13, 0.03, 8), { p: [x, Y0 + 0.84, z], c: 0xe8e0d0, jit: 0 });
        chope(d, x + 0.15, Y0 + 0.83, z - (i % 2 ? 0.12 : -0.12), i, i === 2 ? LAI : null, true);
      }
      d.add(K.sph(0.13, 7, 4), { p: [xt + 0.1, Y0 + 0.88, zt], s: [1.5, 0.7, 1], c: 0xc8843a, c2: 0xe8b060, jit: 0.04 });
      d.add(K.cyl(0.05, 0.06, 0.22, 6), { p: [xt - 0.35, Y0 + 0.94, zt + 0.02], c: 0x2f6a3a, ch: 's', jit: 0 });
      d.add(K.cyl(0.025, 0.025, 0.1, 5), { p: [xt - 0.35, Y0 + 1.1, zt + 0.02], c: 0xf4f1e8, jit: 0 });
      d.add(K.cone(0.03, 0.08, 4), { p: [xt - 0.35, Y0 + 1.19, zt + 0.02], c: 0xffd27a, ch: 'g', jit: 0 });
      chaine(xt - lt / 2 + 0.2, zt, xt + lt / 2 - 0.2, zt, 0.85);
      for (const q of [[-1.35, 2.35, 0.3], [2.25, 2.4, 1.1]]) {
        const [x, z, a0] = q;
        d.add(K.cyl(0.55, 0.55, 0.07, 12), { p: [x, Y0 + 0.78, z], c: BOISL, c2: 0xc89a62, jit: 0.02 });
        d.add(K.cyl(0.07, 0.07, 0.72, 6), { p: [x, Y0 + 0.4, z], c: CHENE, jit: 0 });
        d.add(K.cyl(0.32, 0.36, 0.06, 8), { p: [x, Y0 + 0.04, z], c: CHENE, jit: 0 });
        for (let k = 0; k < 3; k++) {
          const a = a0 + (k * 2 * PI) / 3;
          d.add(K.cyl(0.18, 0.15, 0.47, 7), { p: [x + Math.sin(a) * 0.8, Y0 + 0.24, z + Math.cos(a) * 0.8], c: BOIS, c2: BOISL, jit: 0.03 });
          chope(d, x + Math.sin(a) * 0.3, Y0 + 0.82, z + Math.cos(a) * 0.3, a, k === 1 ? LAI : null, k !== 2);
        }
        for (let k = 0; k < 2; k++) d.add(K.box(0.07, 0.07, 0.07), { p: [x - 0.08 + k * 0.12, Y0 + 0.85, z + 0.05], r: [k, k * 0.7, 0], c: 0xf4f1e8, jit: 0 });
        cerc(x, z, 1.0);
      }
    }
    {
      const xl = 0.2,
        zl = -0.5,
        yl = HM - 1.0,
        bougie = (x, y, z, h) => {
          d.add(K.cyl(0.03, 0.03, h, 4), { p: [x, y + h / 2, z], c: 0xf4eedc, jit: 0 });
          d.add(K.cone(0.035, 0.09, 4), { p: [x, y + h + 0.05, z], c: 0xffd27a, c2: 0xfff2c4, ch: 'g', jit: 0 });
        };
      if (!dor) {
        d.add(K.torus(0.72, 0.06, 4, 14), { p: [xl, yl, zl], r: [PI / 2, 0, 0], c: BOISD, c2: BOIS, jit: 0 });
        d.add(K.torus(0.74, 0.02, 3, 14), { p: [xl, yl, zl], r: [PI / 2, 0, 0], c: FER, ch: 's', jit: 0 });
        d.add(K.cyl(0.11, 0.11, 0.2, 7), { p: [xl, yl, zl], c: BOISD, jit: 0 });
        for (let i = 0; i < 4; i++) d.add(K.box(1.4, 0.05, 0.06), { p: [xl, yl, zl], r: [0, (i * PI) / 4, 0], c: BOISD, jit: 0 });
        for (let i = 0; i < 8; i++) bougie(xl + Math.sin((i * PI) / 4) * 0.72, yl + 0.06, zl + Math.cos((i * PI) / 4) * 0.72, 0.16);
        for (let i = 0; i < 3; i++) poutre(d, [xl + Math.sin(i * 2.09) * 0.7, yl + 0.04, zl + Math.cos(i * 2.09) * 0.7], [xl, HM - 0.6, zl], 0.02, 0.02, { c: FER, jit: 0 });
      } else {
        d.add(K.cyl(0.05, 0.05, 1.0, 6), { p: [xl, yl + 0.3, zl], c: OR, ch: 's', jit: 0 });
        d.add(K.lathe([[0, -0.3], [0.12, -0.25], [0.18, -0.08], [0.1, 0.05], [0.06, 0.2]], 8), { p: [xl, yl, zl], c: ORD, c2: OR, ch: 's', jit: 0 });
        for (const q of [[0.85, 0, 10], [0.48, 0.38, 6]]) {
          d.add(K.torus(q[0], 0.035, 3, 14), { p: [xl, yl + q[1], zl], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
          for (let i = 0; i < q[2]; i++) {
            const a = (i * 2 * PI) / q[2],
              x = xl + Math.sin(a) * q[0],
              z = zl + Math.cos(a) * q[0];
            d.add(K.cyl(0.06, 0.035, 0.05, 5), { p: [x, yl + q[1] + 0.05, z], c: OR, ch: 's', jit: 0 });
            bougie(x, yl + q[1] + 0.07, z, 0.2);
            if (q[1] === 0) d.add(K.oct(0.035), { p: [x, yl - 0.14, z], s: [1, 1.8, 1], c: 0xe6f6ff, ch: 'g', jit: 0 });
            poutre(d, [x, yl + q[1], z], [xl, yl + q[1] - 0.18, zl], 0.03, 0.03, { c: OR, ch: 's', jit: 0 });
          }
        }
      }
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      { name: 'feu', b: fe, parent: 'body', pivot: [XF, Y0 + 0.3, ZJ + 0.45], anim: [{ k: 'scl', axis: 'y', amp: 0.14, sp: 9 }] },
      { name: 'patron', b: pa, parent: 'body', pivot: [-3.6, Y0, -0.5], anim: [{ k: 'rot', axis: 'y', amp: 0.18, sp: 0.7 }] },
      { name: 'bras', b: br, parent: 'patron', pivot: [-3.6, Y0 + 1.32, -0.23], anim: [{ k: 'rot', axis: 'y', amp: 0.35, sp: 3.2 }] },
      {
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: bras ? [6.55, 12.4, -3.6] : [XF, yR + 0.7, ZBO - 0.32],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.35 },
          { k: 'scl', axis: 'y', amp: 0.08, sp: 0.9 }
        ]
      }
    ];
    if (gp) parts.push({ name: 'girouette', b: gi, parent: 'body', pivot: [gp[0], gp[1], gp[2]], anim: [{ k: 'rot', axis: 'y', amp: 0.6, sp: 0.25 }] });
    const marche = [[-W, W, ZJ, ZO, Y0, Y0]];
    if (terr) marche.push([-XD, XD, ZO, ZD, YD, YD]);
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      defis: DEF,
      records: REC,
      voir: VOIR,
      trophees: TRO,
      col,
      marche,
      porte: [0, ZO + 2.8],
      lab: [0, haut + 1.4, 0],
      rad: 8.5
    };
  };
  MODELS['vil.taverne'] = taverne;

  MODELS['tav.trophees'] = ctx => {
    const b = K.make(721),
      t = ctx.t || [],
      [x0, y0, z0] = TRO,
      X = [-0.95, -0.32, 0.32, 0.95];
    X.forEach((dx, i) => {
      const on = !!t[i],
        x = x0 + dx,
        c = on ? [ORD, 0xc0c6cc, LAI, ORD][i] : 0x77736c,
        c2 = on ? [OR, 0xf4f6f8, LAIL, OR][i] : 0x9a968e,
        ch = on ? 's' : 'm';
      b.add(K.box(0.3, 0.08, 0.24), { p: [x, y0 + 0.04, z0], c: on ? CHENE : 0x5a5650, c2: on ? CHENEL : 0x6a665e, jit: 0 });
      if (i === 0) {
        b.add(K.cyl(0.05, 0.09, 0.08, 7), { p: [x, y0 + 0.12, z0], c, c2, ch, jit: 0 });
        b.add(K.cyl(0.025, 0.025, 0.12, 6), { p: [x, y0 + 0.22, z0], c, ch, jit: 0 });
        b.add(K.lathe([[0.03, 0], [0.1, 0.04], [0.13, 0.14], [0.14, 0.22]], 7, { capB: true }), { p: [x, y0 + 0.28, z0], c, c2, ch, jit: 0 });
        for (const sd of [1, -1]) b.add(K.torus(0.05, 0.015, 3, 6, PI), { p: [x + sd * 0.14, y0 + 0.4, z0], r: [0, 0, -sd * (PI / 2)], c, ch, jit: 0 });
      } else if (i === 1) {
        b.add(K.cyl(0.06, 0.08, 0.05, 7), { p: [x, y0 + 0.11, z0], c, c2, ch, jit: 0 });
        b.add(K.cyl(0.02, 0.02, 0.18, 6), { p: [x, y0 + 0.22, z0], c, ch, jit: 0 });
        b.add(K.lathe([[0.02, 0], [0.09, 0.05], [0.11, 0.14], [0.1, 0.2]], 7, { capB: true }), { p: [x, y0 + 0.31, z0], c, c2, ch, jit: 0 });
        b.add(K.oct(0.035), { p: [x, y0 + 0.4, z0 + 0.1], c: on ? 0xd02a3a : 0x6a665e, ch: on ? 'g' : 'm', jit: 0 });
      } else if (i === 2) {
        for (const sd of [1, -1]) b.add(K.box(0.03, 0.36, 0.03), { p: [x + sd * 0.12, y0 + 0.26, z0], c: on ? CHENE : 0x6a665e, jit: 0 });
        b.add(K.box(0.28, 0.03, 0.03), { p: [x, y0 + 0.43, z0], c: on ? CHENE : 0x6a665e, jit: 0 });
        b.add(K.lathe([[0.1, 0], [0.09, 0.04], [0.06, 0.14], [0.03, 0.18], [0, 0.19]], 7), { p: [x, y0 + 0.22, z0], c, c2, ch, jit: 0 });
        b.add(K.ico(0.025, 0), { p: [x, y0 + 0.2, z0], c, ch, jit: 0 });
      } else {
        b.add(K.cyl(0.12, 0.13, 0.3, 7), { p: [x, y0 + 0.23, z0], c, c2, ch, jit: 0 });
        b.add(K.torus(0.08, 0.025, 3, 6, PI), { p: [x + 0.13, y0 + 0.24, z0], r: [0, 0, -PI / 2], c, ch, jit: 0 });
        b.add(K.cyl(0.13, 0.12, 0.06, 7), { p: [x, y0 + 0.41, z0], c: on ? MOUSSE : 0x8a867e, jit: 0 });
        for (const y of [0.14, 0.32]) b.add(K.cyl(0.131, 0.131, 0.02, 7, { open: true }), { p: [x, y0 + y, z0], c: on ? OR : 0x6a665e, ch, jit: 0 });
      }
      if (on) b.add(K.cyl(0.13, 0.13, 0.01, 8), { p: [x, y0 + 0.085, z0], c: K.shade(0xffd27a, 0.35), ch: 'x', jit: 0 });
    });
    return { parts: [{ name: 'body', b }], bake: {} };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    PLAN = PAL.plank,
    POU = 0x4a3220,
    POUL = 0x6b4a2c,
    END = 0xeedfc0,
    ENDL = 0xfaf1dc,
    PIE = PAL.stone,
    PIEL = PAL.stoneL,
    PIED = PAL.stoneD,
    BRIQ = 0x9a5a44,
    BRIQL = 0xb8735a,
    TUIL = 0xb5553a,
    TUILL = 0xd27350,
    TUILD = 0x8f3f2a,
    BARD = 0x77654f,
    BARDL = 0x9a876c,
    NUIT = 0x2c3a78,
    NUITL = 0x4a5aa8,
    ROUGE = PAL.cloth,
    ROUGED = PAL.clothD,
    CREME = PAL.cream,
    VIO = PAL.purple,
    VIOD = PAL.purpleD,
    VERT = 0x3f7d5a,
    VERTL = 0x5f9d72,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    FER = PAL.iron,
    VITRE = 0xffd58a,
    VITREL = 0xfff0c8,
    VERRE = 0x0c1a22,
    VERREL = 0x1c3a48,
    TOILE = 0xb9a27a,
    TOILEL = 0xd8c69c,
    CORDE = PAL.rope,
    VELOURS = 0x8e1f2a,
    TAPIS = [
      [0x7a1f2a, 0xc0443c, 0xf0c070],
      [0x1f2f6a, 0x3f62b8, 0xf3e6c8],
      [0x24563c, 0x4f9a5c, 0xffcf5a],
      [0x4b2a6b, 0x8a5cc0, 0xf3e6c8]
    ];
  const ELK = ['feu', 'eau', 'bois', 'terre', 'elec', 'vent'];
  const FY = 0.3,
    W = 4.0,
    T = 0.35,
    WC = W + T / 2,
    WO = W + T,
    ZF = 3.0,
    ZFC = ZF + T / 2,
    ZO = ZF + T,
    ZB = -3.6,
    ZBC = ZB - T / 2,
    ZBO = ZB - T,
    HM = 3.6,
    YC = FY + HM,
    DP = 0.95,
    DH = 2.6,
    BX0 = 1.75,
    BX1 = 3.45,
    BY0 = FY + 0.85,
    BY1 = FY + 2.3,
    PX = 4.6,
    PZ0 = ZBO - 0.25,
    ZP = 5.4,
    SW = 1.5,
    ZS = ZP + 0.9,
    HE = 2.3,
    HP = 2.2,
    ZR = (ZO + ZBO) / 2;
  const EX = 3.3,
    EZ = [1.6, 0.05, -1.5],
    ETY = FY + 0.8,
    CZ = -2.2,
    CY = FY + 1.0,
    NPC = [0, -2.9, FY],
    ARTICLES = [];
  for (let i = 0; i < 6; i++) {
    const sd = i < 3 ? -1 : 1,
      z = EZ[i % 3];
    ARTICLES.push({
      h: i,
      x: sd * EX,
      y: ETY,
      z,
      plaque: [sd * (EX - 0.53), FY + 0.6, z, -sd * (PI / 2), 0.62],
      a: [[sd * 1.95, z]]
    });
  }
  ARTICLES.push({ k: 'boost', x: 0.55, y: CY, z: CZ, plaque: [0.55, CY + 0.12, CZ + 0.31, 0, 0.9], a: [[0.4, -1.1]] });

  const plaque = (b, contour, th, o) =>
    b.group({ p: o.p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(K.prism(contour, th), { p: [0, 0, -th / 2], r: [PI / 2, 0, 0], s: [1, 1, -1], c: o.c, c2: o.c2, ch: o.ch, jit: o.jit })
    );
  const pan = (b, p, w, h, o) =>
    b.group({ p, r: [o.rx || 0, o.ry || 0, 0] }, b =>
      b.add(
        K.face([
          [-w / 2, -h / 2, 0],
          [w / 2, -h / 2, 0],
          [w / 2, h / 2, 0],
          [-w / 2, h / 2, 0]
        ]),
        { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0 : o.jit }
      )
    );
  const dalle = (b, x0, x1, z0, z1, y, c, jit) =>
    b.add(
      K.face([
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
        [x0, y, z0]
      ]),
      { c, jit: jit || 0 }
    );
  const cintre = (r, y0, n) => {
    const P = [];
    for (let i = 0; i <= n; i++) {
      const t = PI - (PI * i) / n;
      P.push([r * Math.cos(t), y0 + r * Math.sin(t)]);
    }
    return P;
  };
  const baie = (w, hs, n) => [[w / 2, 0], ...cintre(w / 2, hs, n).reverse(), [-w / 2, 0]];
  const etoile = (r1, r0, n) => {
    const S = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i * PI) / n,
        r = i % 2 ? r0 : r1;
      S.push([Math.sin(a) * r, Math.cos(a) * r]);
    }
    return S;
  };
  const tonneau = (b, x, y, z, s, c) => {
    b.add(K.lathe([[0.27, 0], [0.33, 0.22], [0.35, 0.42], [0.33, 0.62], [0.27, 0.84], [0, 0.84]], 9), { p: [x, y, z], s: [s, s, s], c: c || BOISD, c2: BOIS, jit: 0.04 });
    for (const h of [0.15, 0.69]) b.add(K.cyl(0.335, 0.335, 0.05, 9, { open: true }), { p: [x, y + h * s, z], s: [s, 1, s], c: FER, jit: 0 });
  };
  const caisse = (b, x, y, z, a, ry, c) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      b.add(K.box(a, a, a), { p: [0, a / 2, 0], c: c || PLAN, c2: BOISL, jit: 0.05 });
      for (const sd of [1, -1]) b.add(K.box(a + 0.02, 0.06, a + 0.02), { p: [0, a / 2 + sd * a * 0.32, 0], c: BOISD, jit: 0 });
    });
  const sac = (b, x, y, z, s, c) =>
    b.add(K.lathe([[0.22, 0], [0.3, 0.12], [0.3, 0.32], [0.2, 0.5], [0.08, 0.58], [0.11, 0.66], [0, 0.68]], 7), {
      p: [x, y, z],
      s: [s, s, s],
      c: c || TOILE,
      c2: TOILEL,
      jit: 0.06
    });
  const ballot = (b, x, y, z, w, h, d, ry, c) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      b.add(K.box(w, h, d), { p: [0, h / 2, 0], c: c || TOILE, c2: TOILEL, jit: 0.05 });
      b.add(K.box(w + 0.03, h + 0.03, 0.05), { p: [0, h / 2, 0], c: CORDE, jit: 0 });
      b.add(K.box(0.05, h + 0.03, d + 0.03), { p: [0, h / 2, 0], c: CORDE, jit: 0 });
    });
  const fiole = (b, x, y, z, s, c, ch) => {
    b.add(K.lathe([[0.05, 0], [0.066, 0.06], [0.022, 0.14], [0.022, 0.2], [0, 0.2]], 5), {
      p: [x, y, z],
      s: [s, s, s],
      c,
      c2: K.mix(c, 0xffffff, 0.5),
      ch: ch || 's',
      jit: 0
    });
    b.add(K.box(0.05, 0.05, 0.05), { p: [x, y + 0.22 * s, z], s: [s, s, s], c: PLAN, jit: 0 });
  };
  const pot = (b, x, y, z, s, c, c2) =>
    b.add(K.lathe([[0.12, 0], [0.2, 0.1], [0.22, 0.22], [0.14, 0.34], [0.1, 0.38], [0.13, 0.42], [0, 0.42]], 7), {
      p: [x, y, z],
      s: [s, s, s],
      c,
      c2: c2 || K.mix(c, 0xffffff, 0.3),
      jit: 0.03
    });
  const lanterne = (b, x, y, z, s, c, cf) =>
    b.group({ p: [x, y, z], s: [s, s, s] }, b => {
      b.add(K.box(0.03, 0.2, 0.03), { p: [0, -0.1, 0], c: cf || FER, jit: 0 });
      b.add(K.cone(0.17, 0.14, 4), { p: [0, -0.27, 0], r: [0, PI / 4, 0], c: cf || FER, ch: 's', jit: 0 });
      b.add(K.box(0.2, 0.26, 0.2), { p: [0, -0.47, 0], c: c || VITRE, c2: VITREL, ch: 'g', jit: 0 });
      b.add(K.box(0.25, 0.04, 0.25), { p: [0, -0.62, 0], c: cf || FER, jit: 0 });
    });
  const LANT = [0xffb347, 0xff6a5c, 0x8fe6dc, 0xffe08a, 0xc89cff, 0x9be27a];
  const guirlande = (b, A, B, sag, n, k0) => {
    const P = [],
      at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t];
    for (let i = 0; i <= 6; i++) P.push(at(i / 6));
    b.add(K.tube(P, 0.015, 3, { open: true }), { c: CORDE, jit: 0 });
    for (let i = 1; i <= n; i++) {
      const q = at(i / (n + 1));
      b.add(K.oct(0.12), { p: [q[0], q[1] - 0.17, q[2]], s: [1, 1.3, 1], c: LANT[(i + (k0 || 0)) % LANT.length], ch: 'g', jit: 0 });
    }
  };
  const tapis = (b, x, y, z, w, h, ry, k, dbl) =>
    b.group({ p: [x, y, z], r: [0, ry || 0, 0] }, b => {
      const [c0, c1, c2] = TAPIS[k % TAPIS.length];
      b.add(K.box(w, h, 0.03), { c: c0, jit: 0.02 });
      for (const sd of dbl ? [1, -1] : [1])
        b.group({ r: [0, sd > 0 ? 0 : PI, 0] }, b => {
          pan(b, [0, 0, 0.017], w - 0.16, h - 0.16, { c: c1, c2: K.shade(c1, 0.85), jit: 0.03 });
          b.add(
            K.face([
              [0, -h * 0.28, 0],
              [w * 0.3, 0, 0],
              [0, h * 0.28, 0],
              [-w * 0.3, 0, 0]
            ]),
            { p: [0, 0, 0.02], c: c2, jit: 0 }
          );
          b.add(
            K.face([
              [0, -h * 0.13, 0],
              [w * 0.14, 0, 0],
              [0, h * 0.13, 0],
              [-w * 0.14, 0, 0]
            ]),
            { p: [0, 0, 0.023], c: c0, jit: 0 }
          );
          for (const sy of [1, -1]) pan(b, [0, sy * (h / 2 - 0.2), 0.02], w - 0.3, 0.05, { c: c2 });
        });
      for (let i = 0; i < 5; i++) b.add(K.box(0.03, 0.1, 0.02), { p: [-w / 2 + 0.1 + (i * (w - 0.2)) / 4, -h / 2 - 0.05, 0], c: CREME, jit: 0 });
    });
  const pans = (b, o, fn) => b.group({ p: o.p, r: [0, o.ry, 0] }, fn);
  const poteau = (b, u, y0, y1, c, ch) => b.add(K.box(0.15, y1 - y0, 0.07), { p: [u, (y0 + y1) / 2, 0.035], c, ch, jit: 0.03 });
  const lisse = (b, u0, u1, y, c, ch) => b.add(K.box(u1 - u0, 0.14, 0.07), { p: [(u0 + u1) / 2, y, 0.035], c, ch, jit: 0.03 });
  const echarpe = (b, u0, y0, u1, y1, c, ch) => {
    const l = Math.hypot(u1 - u0, y1 - y0);
    b.add(K.box(0.12, l, 0.06), { p: [(u0 + u1) / 2, (y0 + y1) / 2, 0.03], r: [0, 0, -Math.atan2(u1 - u0, y1 - y0)], c, ch, jit: 0.03 });
  };
  const lattes = (b, u0, u1, y0, y1, c) => {
    for (let u = u0 + 0.22; u < u1 - 0.1; u += 0.46) b.add(K.box(0.07, y1 - y0, 0.04), { p: [u, (y0 + y1) / 2, 0.02], c, jit: 0.04 });
  };
  const colombage = (b, u0, u1, y0, y1, c, ch) => {
    const n = Math.max(1, Math.round((u1 - u0) / 1.4)),
      ya = y0 + (y1 - y0) * 0.36;
    for (let i = 0; i <= n; i++) poteau(b, u0 + 0.075 + (i * (u1 - u0 - 0.15)) / n, y0, y1, c, ch);
    lisse(b, u0, u1, y0 + 0.07, c, ch);
    lisse(b, u0, u1, y1 - 0.07, c, ch);
    lisse(b, u0, u1, ya, c, ch);
    for (let i = 0; i < n; i++) {
      const a = u0 + 0.075 + (i * (u1 - u0 - 0.15)) / n,
        e = u0 + 0.075 + ((i + 1) * (u1 - u0 - 0.15)) / n;
      if (i % 2 === 0) {
        echarpe(b, a, y0 + 0.12, e, ya - 0.06, c, ch);
        echarpe(b, e, y0 + 0.12, a, ya - 0.06, c, ch);
      } else echarpe(b, a, ya + 0.06, e, y1 - 0.12, c, ch);
    }
  };

  const marchand = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      b = K.make(711),
      d = K.make(712),
      en = K.make(713),
      col = [],
      cob = L >= 2,
      etg = L >= 3,
      dor = L >= 6,
      YR = etg ? YC + HE : YC,
      MUR = cob ? END : BOIS,
      MUR2 = cob ? ENDL : BOISL,
      BO = dor ? ORD : POU,
      BO2 = dor ? OR : POUL,
      BOch = dor ? 's' : 'm',
      TR = dor ? OR : LAI,
      TR2 = dor ? ORL : LAIL,
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      };

    b.add(K.box(2 * PX, FY, ZP - PZ0), { p: [0, FY / 2, (ZP + PZ0) / 2], c: PIED, c2: PIE, jit: 0.03 });
    b.add(K.box(2 * PX + 0.1, 0.07, ZP - PZ0 + 0.1), { p: [0, FY - 0.035, (ZP + PZ0) / 2], c: cob ? PIEL : PIE, jit: 0 });
    for (let i = 0; i < 8; i++) {
      const x0 = -PX + (i * 2 * PX) / 8;
      dalle(b, x0 + 0.02, x0 + (2 * PX) / 8 - 0.02, ZO, ZP - 0.04, FY + 0.005, i % 2 ? PLAN : K.shade(PLAN, 0.88), 0.03);
    }
    b.add(K.box(2 * SW, 0.2, 0.45), { p: [0, 0.1, ZP + 0.225], c: PIED, c2: PIEL, jit: 0.03 });
    b.add(K.box(2 * SW, 0.1, 0.45), { p: [0, 0.05, ZP + 0.675], c: PIED, c2: PIEL, jit: 0.03 });

    const mur = (x, y, z, w, h, dz) => b.add(K.box(w, h, dz), { p: [x, y, z], c: MUR, c2: MUR2, jit: cob ? 0.015 : 0.05 });
    for (const sd of [1, -1]) {
      mur(sd * WC, FY + HM / 2, (ZO + ZBO) / 2, T, HM, ZO - ZBO);
      mur(sd * (DP + BX0) / 2, FY + HM / 2, ZFC, BX0 - DP, HM, T);
      mur(sd * (BX0 + BX1) / 2, (FY + BY0) / 2, ZFC, BX1 - BX0, BY0 - FY, T);
      mur(sd * (BX0 + BX1) / 2, (BY1 + YC) / 2, ZFC, BX1 - BX0, YC - BY1, T);
      mur(sd * (BX1 + WO) / 2, FY + HM / 2, ZFC, WO - BX1, HM, T);
      chaine(sd * WC, ZBC, sd * WC, ZFC, 0.5);
      chaine(sd * (DP + 0.42), ZFC, sd * WC, ZFC, 0.45);
    }
    mur(0, FY + HM / 2, ZBC, 2 * WO, HM, T);
    mur(0, (FY + DH + YC) / 2, ZFC, 2 * DP, YC - FY - DH, T);
    chaine(-WC, ZBC, WC, ZBC, 0.5);
    const LG = ZO - ZBO,
      murs = [
        { p: [0, 0, ZBO], ry: PI },
        { p: [WO, 0, ZR], ry: PI / 2 },
        { p: [-WO, 0, ZR], ry: -PI / 2 }
      ];
    for (const o of murs)
      pans(b, o, b => {
        const u = o.ry === PI ? WO : LG / 2;
        if (cob) colombage(b, -u, u, FY, YC, BO, BOch);
        else {
          lattes(b, -u, u, FY, YC, BOISD);
          for (const s of [1, -1]) poteau(b, s * (u - 0.08), FY, YC + 0.05, POU);
          lisse(b, -u, u, YC - 0.07, POU);
        }
      });
    pans(b, { p: [0, 0, ZO], ry: 0 }, b => {
      if (cob) {
        for (const u of [-WO + 0.075, -BX1 - 0.07, -BX0 + 0.07, -DP - 0.07, DP + 0.07, BX0 - 0.07, BX1 + 0.07, WO - 0.075]) poteau(b, u, FY, YC, BO, BOch);
        lisse(b, -WO, WO, YC - 0.07, BO, BOch);
        lisse(b, -DP - 0.14, DP + 0.14, FY + DH + 0.07, BO, BOch);
        for (const s of [1, -1]) {
          lisse(b, s > 0 ? DP : -WO, s > 0 ? WO : -DP, FY + 0.07, BO, BOch);
          lisse(b, s * BX0 - (s > 0 ? 0 : BX1 - BX0), s * BX0 + (s > 0 ? BX1 - BX0 : 0), BY0 - 0.07, BO, BOch);
          lisse(b, s * BX0 - (s > 0 ? 0 : BX1 - BX0), s * BX0 + (s > 0 ? BX1 - BX0 : 0), BY1 + 0.07, BO, BOch);
          echarpe(b, s * (BX1 + 0.08), FY + 0.14, s * (WO - 0.08), BY0 - 0.14, BO, BOch);
          echarpe(b, s * (BX1 + 0.08), YC - 0.14, s * (WO - 0.08), BY1 + 0.14, BO, BOch);
        }
      } else {
        for (const s of [1, -1]) {
          lattes(b, s > 0 ? BX1 : -WO, s > 0 ? WO : -BX1, FY, YC, BOISD);
          lattes(b, s > 0 ? DP : -BX0, s > 0 ? BX0 : -DP, FY, YC, BOISD);
          lattes(b, s > 0 ? BX0 : -BX1, s > 0 ? BX1 : -BX0, FY, BY0, BOISD);
          poteau(b, s * (WO - 0.08), FY, YC + 0.05, POU);
          poteau(b, s * (DP + 0.08), FY, FY + DH + 0.1, POU);
        }
        lisse(b, -WO, WO, YC - 0.07, POU);
        lisse(b, -DP - 0.15, DP + 0.15, FY + DH + 0.07, POU);
      }
    });
    {
      const zf = ZO + 0.05,
        R1 = dor ? VIO : ROUGE,
        R2 = dor ? OR : CREME;
      for (const sd of [1, -1]) {
        b.add(K.box(0.2, DH + 0.1, 0.12), { p: [sd * (DP + 0.04), FY + DH / 2, zf], c: BO, c2: BO2, ch: BOch, jit: 0 });
        d.add(K.box(0.36, DH - 0.1, 0.1), { p: [sd * (DP - 0.12), FY + DH / 2 + 0.05, ZF - 0.1], s: [1, 1, 1], c: R1, c2: K.shade(R1, 1.15), jit: 0.04 });
        d.add(K.torus(0.13, 0.025, 3, 8), { p: [sd * (DP - 0.12), FY + 1.25, ZF - 0.1], r: [PI / 2, 0, 0], c: TR, ch: 's', jit: 0 });
      }
      b.add(K.box(2 * DP + 0.5, 0.18, 0.16), { p: [0, FY + DH + 0.12, zf], c: BO, c2: BO2, ch: BOch, jit: 0 });
      for (let i = 0; i < 6; i++)
        d.add(K.face([[-0.17, 0, 0], [0.17, 0, 0], [0.17, -0.16, 0], [0, -0.26, 0], [-0.17, -0.16, 0]], { dbl: true }), {
          p: [-DP + 0.17 + (i * (2 * DP - 0.34)) / 5, FY + DH, ZF - 0.04],
          c: i % 2 ? R2 : R1,
          jit: 0
        });
    }
    b.group({ p: [0, FY + DH + 0.72, ZO + 0.06], r: [0.06, 0, 0] }, b => {
      b.add(K.box(2.3, 0.62, 0.06), { c: dor ? ORD : cob ? 0x2c3a78 : BOISL, c2: dor ? OR : cob ? 0x3c4c96 : BOISL, ch: dor ? 's' : 'm', jit: 0.04 });
      b.add(K.box(2.4, 0.07, 0.08), { p: [0, 0.31, 0], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.box(2.4, 0.07, 0.08), { p: [0, -0.31, 0], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.21, 0.21, 0.04, 12), { p: [0, 0, 0.04], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
      plaque(b, etoile(0.13, 0.06, 5), 0.03, { p: [0, 0, 0.065], c: ORD, ch: 's', jit: 0 });
      b.add(K.oct(0.13), { p: [-0.72, 0, 0.05], s: [1, 1.4, 0.5], c: PAL.crystal, c2: 0xffffff, ch: 's', jit: 0 });
      fiole(b, 0.72, -0.2, 0.05, 1.7, VIO);
    });
    for (const sd of [1, -1]) {
      const xc = (sd * (BX0 + BX1)) / 2,
        bw = BX1 - BX0;
      if (!etg) {
        b.add(K.box(bw + 0.2, 0.07, 0.6), { p: [xc, BY0 + 0.02, ZO + 0.27], c: PLAN, c2: BOISL, jit: 0.04 });
        for (const k of [-1, 1])
          b.add(K.box(0.06, 0.6, 0.06), { p: [xc + k * (bw / 2 - 0.1), BY0 - 0.24, ZO + 0.2], r: [0.75, 0, 0], c: BOISD, jit: 0 });
        b.group({ p: [xc, BY1 + 0.03, ZO + 0.02], r: [-1.92, 0, 0] }, b =>
          b.add(K.box(bw + 0.1, 0.62, 0.05), { p: [0, -0.31, 0], c: cob ? (sd > 0 ? VERT : 0x3f5f8d) : BOIS, c2: cob ? (sd > 0 ? VERTL : 0x5f7fad) : BOISL, jit: 0.03 })
        );
        if (sd < 0) {
          for (let i = 0; i < 3; i++) {
            const x = xc - 0.55 + i * 0.55;
            b.add(K.cyl(0.2, 0.15, 0.14, 8, { open: true }), { p: [x, BY0 + 0.13, ZO + 0.3], c: CORDE, jit: 0.03 });
            for (let k = 0; k < 4; k++)
              b.add(K.ico(0.075, 0), {
                p: [x + Math.sin(k * 1.6) * 0.09, BY0 + 0.21 + (k === 3 ? 0.06 : 0), ZO + 0.3 + Math.cos(k * 1.6) * 0.09],
                c: [0xd9503f, 0xffb347, 0x9be27a][i],
                jit: 0.05
              });
          }
        } else {
          pot(b, xc - 0.55, BY0 + 0.06, ZO + 0.3, 0.8, 0xb5653a);
          pot(b, xc + 0.55, BY0 + 0.06, ZO + 0.3, 0.65, 0x3f6f9a);
          fiole(b, xc - 0.12, BY0 + 0.06, ZO + 0.33, 1.6, K.EL.eau.main);
          fiole(b, xc + 0.15, BY0 + 0.06, ZO + 0.25, 1.4, K.EL.feu.main);
        }
      } else {
        const z0 = ZO,
          z1 = ZO + 0.5,
          zm = (z0 + z1) / 2,
          y0 = BY0 - 0.15,
          y1 = BY1 + 0.15;
        b.add(K.box(bw + 0.3, 0.3, 0.6), { p: [xc, y0, zm], c: BO, c2: BO2, ch: BOch, jit: 0 });
        b.add(K.box(bw + 0.4, 0.12, 0.7), { p: [xc, y1 + 0.06, zm + 0.02], c: BO, c2: BO2, ch: BOch, jit: 0 });
        b.add(K.box(bw + 0.5, 0.06, 0.82), { p: [xc, y1 + 0.2, zm + 0.08], r: [0.25, 0, 0], c: dor ? OR : 0x5f9d8a, c2: dor ? ORL : 0x86c9b6, ch: 's', jit: 0 });
        pan(b, [xc, (y0 + y1) / 2 + 0.07, z1], bw, y1 - y0 - 0.15, { c: VERRE, c2: VERREL, ch: 'x' });
        for (const k of [-1, 1]) pan(b, [xc + k * (bw / 2), (y0 + y1) / 2 + 0.07, zm], 0.5, y1 - y0 - 0.15, { ry: k * (PI / 2), c: VERRE, c2: VERREL, ch: 'x' });
        for (let i = 0; i <= 3; i++) b.add(K.box(0.05, y1 - y0, 0.05), { p: [xc - bw / 2 + (i * bw) / 3, (y0 + y1) / 2, z1 + 0.01], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(bw, 0.05, 0.05), { p: [xc, (y0 + y1) / 2 + 0.25, z1 + 0.01], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(bw - 0.1, 0.05, 0.4), { p: [xc, y0 + 0.17, zm], c: VELOURS, c2: 0xb83a40, jit: 0 });
        for (let i = 0; i < 4; i++) {
          const x = xc - bw / 2 + 0.25 + i * ((bw - 0.5) / 3);
          if (i % 2) SH.gem(b, { p: [x, y0 + 0.32, zm], s: 0.2, c: K.EL[ELK[(i + (sd > 0 ? 3 : 0)) % 6]].main });
          else fiole(b, x, y0 + 0.2, zm, 1.7, K.EL[ELK[(i + (sd > 0 ? 2 : 5)) % 6]].main, 'g');
        }
      }
      chaine(sd * (BX0 + 0.12), ZO + 0.22, sd * (BX1 - 0.12), ZO + 0.22, 0.36);
    }

    {
      const ya = FY + DH + 0.32,
        yb = 2.62,
        za = ZO + 0.02,
        zb = ZP + 0.12,
        l = Math.hypot(zb - za, ya - yb),
        th = Math.atan2(ya - yb, zb - za),
        n = 11,
        wb = (2 * PX - 0.1) / n,
        R1 = dor ? VIO : ROUGE,
        R2 = dor ? OR : CREME;
      for (let i = 0; i < n; i++)
        b.add(K.box(wb + 0.005, 0.04, l), {
          p: [-PX + 0.05 + (i + 0.5) * wb, (ya + yb) / 2, (za + zb) / 2],
          r: [th, 0, 0],
          c: i % 2 ? R2 : R1,
          ch: dor && i % 2 ? 's' : 'm',
          jit: 0.03
        });
      for (let i = 0; i < n; i++)
        b.add(K.face([[-wb / 2, 0, 0], [wb / 2, 0, 0], [wb / 2, -0.14, 0], [0, -0.27, 0], [-wb / 2, -0.14, 0]], { dbl: true }), {
          p: [-PX + 0.05 + (i + 0.5) * wb, yb - 0.01, zb + 0.01],
          c: i % 2 ? R1 : R2,
          jit: 0
        });
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.06, 0.075, yb + 0.25 - FY, 6), { p: [sd * (PX - 0.15), (FY + yb + 0.25) / 2, ZP - 0.05], c: BO, c2: BO2, ch: BOch, jit: 0 });
        if (dor) {
          b.add(K.lathe([[0.1, 0], [0.17, 0.1], [0.12, 0.24], [0.04, 0.36], [0, 0.42]], 8), { p: [sd * (PX - 0.15), yb + 0.25, ZP - 0.05], c: ORD, c2: ORL, ch: 's', jit: 0 });
        } else b.add(K.oct(0.08), { p: [sd * (PX - 0.15), yb + 0.3, ZP - 0.05], c: OR, ch: 's', jit: 0 });
        cerc(sd * (PX - 0.15), ZP - 0.05, 0.25);
      }
      b.add(K.box(2 * PX, 0.12, 0.12), { p: [0, ya + 0.03, ZO + 0.06], c: BO, ch: BOch, jit: 0 });
    }
    tonneau(b, -PX + 0.42, FY, ZP - 0.5, 0.95);
    caisse(b, -PX + 0.45, FY, ZO + 0.75, 0.6, 0.2);
    caisse(b, -PX + 0.42, FY + 0.6, ZO + 0.73, 0.42, -0.3, BOISL);
    sac(b, PX - 0.45, FY, ZP - 0.45, 1.0);
    sac(b, PX - 0.38, FY, ZO + 0.75, 0.85, 0xa08a62);
    for (const [x, z] of [
      [-PX + 0.43, ZP - 0.5],
      [-PX + 0.45, ZO + 0.75],
      [PX - 0.42, ZP - 0.45],
      [PX - 0.4, ZO + 0.75]
    ])
      cerc(x, z, 0.4);
    if (!cob) {
      b.add(K.cyl(0.11, 0.11, 2.4, 7), { p: [2.6, YR + 1.2, -2.2], c: FER, c2: 0x5a646d, jit: 0 });
      b.add(K.cone(0.22, 0.2, 7), { p: [2.6, YR + 2.5, -2.2], c: FER, jit: 0 });
    }

    if (cob) {
      const xh = -WO - 0.05,
        yh = YC - 0.35,
        zh = ZO - 0.35;
      b.add(K.box(1.45, 0.07, 0.07), { p: [xh - 0.7, yh, zh], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.9, 0.06), { p: [xh - 0.3, yh - 0.35, zh], r: [0, 0, -0.85], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.torus(0.18, 0.025, 3, 10), { p: [xh - 0.95, yh + 0.17, zh], c: dor ? OR : FER, ch: 's', jit: 0 });
      en.group({ p: [xh - 0.95, yh, zh] }, en => {
        for (const sx of [-0.42, 0.42]) en.add(K.box(0.03, 0.22, 0.03), { p: [sx, -0.11, 0], c: dor ? OR : FER, jit: 0 });
        en.add(K.box(1.1, 0.78, 0.07), { p: [0, -0.6, 0], c: dor ? ORD : 0x2c3a78, c2: dor ? OR : 0x3c4c96, ch: dor ? 's' : 'm', jit: 0.03 });
        en.add(K.box(1.18, 0.06, 0.09), { p: [0, -0.21, 0], c: dor ? OR : BOISD, ch: 's', jit: 0 });
        en.add(K.box(1.18, 0.06, 0.09), { p: [0, -0.99, 0], c: dor ? OR : BOISD, ch: 's', jit: 0 });
        for (const sz of [1, -1]) {
          en.add(K.cyl(0.22, 0.22, 0.03, 12), { p: [0, -0.6, sz * 0.05], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
          en.group({ r: [0, sz > 0 ? 0 : PI, 0] }, en => plaque(en, etoile(0.14, 0.06, 5), 0.02, { p: [0, -0.6, 0.075], c: ORD, ch: 's', jit: 0 }));
        }
      });
      for (const sd of [1, -1]) {
        const x = sd * (SW + 0.35),
          z = ZS - 0.35;
        b.add(K.box(0.32, 0.3, 0.32), { p: [x, 0.15, z], c: PIED, c2: PIE, jit: 0 });
        b.add(K.cyl(0.05, 0.07, 1.9, 6), { p: [x, 1.25, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.28, 0.36, 0.28, 1.2, 1.2), { p: [x, 2.35, z], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.cone(0.26, 0.24, 4), { p: [x, 2.65, z], r: [0, PI / 4, 0], c: dor ? OR : FER, ch: 's', jit: 0 });
        cerc(x, z, 0.3);
        const zp = ZP - 0.3;
        pot(b, x, FY, zp, 0.9, 0xb5653a);
        for (let k = 0; k < 5; k++)
          b.add(K.ico(0.09, 0), { p: [x + Math.sin(k * 1.3) * 0.12, FY + 0.45 + (k % 2) * 0.06, zp + Math.cos(k * 1.3) * 0.12], c: [0xff6a5c, 0xffe08a, 0xc89cff][k % 3], jit: 0 });
        b.add(K.ico(0.15, 0), { p: [x, FY + 0.42, zp], c: 0x4f9a4c, jit: 0.05 });
        cerc(x, zp, 0.25);
      }
    }

    if (etg) {
      const ze = ZO + 0.25,
        zme = (ze + ZBO) / 2,
        LE = ze - ZBO;
      b.add(K.box(2 * WO + 0.1, HE, LE), { p: [0, YC + HE / 2, zme], c: END, c2: ENDL, jit: 0.015 });
      b.add(K.box(2 * WO + 0.2, 0.16, LE + 0.12), { p: [0, YC + 0.06, zme], c: BO, c2: BO2, ch: BOch, jit: 0 });
      for (let i = 0; i < 6; i++) b.add(K.box(0.14, 0.24, 0.34), { p: [-WO + 0.3 + (i * (2 * WO - 0.6)) / 5, YC - 0.1, ZO + 0.1], c: BO, ch: BOch, jit: 0 });
      const fen = (b, u, y) => {
        b.add(K.box(0.86, 1.06, 0.06), { p: [u, y, 0.06], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(0.7, 0.9, 0.04), { p: [u, y, 0.09], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
        b.add(K.box(0.05, 0.9, 0.05), { p: [u, y, 0.11], c: BO, ch: BOch, jit: 0 });
        b.add(K.box(0.7, 0.05, 0.05), { p: [u, y + 0.1, 0.11], c: BO, ch: BOch, jit: 0 });
        for (const k of [-1, 1]) b.add(K.box(0.4, 0.98, 0.05), { p: [u + k * 0.66, y, 0.07], c: 0x3f6f5a, c2: 0x5f8f72, jit: 0.03 });
        b.add(K.box(0.9, 0.18, 0.22), { p: [u, y - 0.6, 0.13], c: BOISD, jit: 0 });
        for (let k = 0; k < 5; k++) b.add(K.oct(0.085), { p: [u - 0.32 + k * 0.16, y - 0.47, 0.15], c: [0xff6a5c, 0xffe08a, 0xc89cff, 0xff9ad0, 0x9be27a][k], jit: 0 });
      };
      const y0 = YC + 0.08,
        y1 = YC + HE;
      pans(b, { p: [0, 0, ze + LE * 0], ry: 0 }, b => {
        colombage(b, -WO - 0.05, WO + 0.05, y0, y1, BO, BOch);
        for (const u of [-2.6, 0, 2.6]) fen(b, u, YC + 1.2);
      });
      for (const o of [
        { p: [0, 0, ZBO], ry: PI, u: WO + 0.05, f: [-1.8, 1.8] },
        { p: [WO + 0.05, 0, zme], ry: PI / 2, u: LE / 2, f: [-1.7, 1.7] },
        { p: [-WO - 0.05, 0, zme], ry: -PI / 2, u: LE / 2, f: [-1.7, 1.7] }
      ])
        pans(b, o, b => {
          colombage(b, -o.u, o.u, y0, y1, BO, BOch);
          for (const u of o.f) fen(b, u, YC + 1.2);
        });
      {
        const x = -3.7,
          z = ZP - 0.5;
        b.add(K.box(0.7, 0.42, 0.46), { p: [x + 0.9, FY + 0.21, z], c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.72, 0.06, 0.48), { p: [x + 0.9, FY + 0.12, z], c: TR, ch: 's', jit: 0 });
        b.group({ p: [x + 0.9, FY + 0.42, z - 0.23], r: [-1.9, 0, 0] }, b => b.add(K.box(0.7, 0.06, 0.46), { p: [0, 0.03, 0.23], c: BOISD, c2: BOIS, jit: 0 }));
        b.add(K.dome(0.3, 8, 2), { p: [x + 0.9, FY + 0.36, z], s: [1, 0.5, 0.7], c: ORD, c2: OR, ch: 's', jit: 0 });
        cerc(x + 0.9, z, 0.42);
      }
    }

    const zfr = etg ? ZO + 0.25 : ZO,
      zE = zfr + 0.45,
      zEb = ZBO - 0.45,
      RC = dor ? NUIT : cob ? TUIL : BARD,
      RC2 = dor ? NUITL : cob ? TUILL : BARDL,
      xl = WO + 0.45;
    for (const sd of [1, -1]) {
      const ze = sd > 0 ? zE : zEb,
        dz = Math.abs(ze - ZR),
        th = sd * Math.atan2(HP, dz),
        ln = Math.hypot(dz, HP);
      b.add(K.box(2 * xl, 0.22, ln + 0.05), { p: [0, YR + HP / 2, (ze + ZR) / 2], r: [th, 0, 0], c: RC, c2: RC2, jit: 0.035 });
      for (let i = 0; i < 5; i++) {
        const u = (i + 0.5) / 5.4,
          nz = Math.sin(Math.abs(th)) * sd,
          ny = Math.cos(th);
        b.add(K.box(2 * xl + 0.02, 0.07, 0.1), {
          p: [0, YR + HP * u + ny * 0.12, ze + (ZR - ze) * u + nz * 0.12],
          r: [th, 0, 0],
          c: dor ? 0x223060 : cob ? TUILD : 0x5f5040,
          jit: 0
        });
      }
      b.add(K.box(2 * xl + 0.06, 0.16, 0.08), { p: [0, YR - 0.06, ze + sd * 0.02], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
    }
    b.add(K.box(2 * xl + 0.1, 0.26, 0.26), { p: [0, YR + HP + 0.06, ZR], r: [PI / 4, 0, 0], c: dor ? OR : cob ? TUILD : BOISD, ch: dor ? 's' : 'm', jit: 0 });
    for (const sd of [1, -1])
      plaque(
        b,
        [
          [-(zfr - ZR), 0],
          [ZR - ZBO, 0],
          [ZR - ZBO, 0.22],
          [0, HP - 0.05],
          [-(zfr - ZR), 0.22]
        ],
        T,
        { p: [sd * WC, YR, ZR], ry: PI / 2, c: MUR, c2: MUR2, jit: 0.02 }
      );
    if (cob) {
      for (const sd of [1, -1])
        pans(b, { p: [sd * (WC + T / 2), 0, ZR], ry: sd * (PI / 2) }, b => {
          poteau(b, 0, YR, YR + HP - 0.15, BO, BOch);
          for (const s of [1, -1]) echarpe(b, s * 1.6, YR + 0.1, 0, YR + HP - 0.3, BO, BOch);
        });
      b.add(K.box(0.62, HP + 1.0, 0.62), { p: [2.4, YR + (HP + 1.0) / 2 + 0.2, -2.3], c: BRIQ, c2: BRIQL, jit: 0.05 });
      b.add(K.box(0.78, 0.14, 0.78), { p: [2.4, YR + HP + 1.25, -2.3], c: dor ? OR : PIED, ch: dor ? 's' : 'm', jit: 0 });
    }
    let haut = YR + HP + 0.25;
    if (etg) {
      b.add(K.cyl(0.03, 0.04, 1.2, 5), { p: [-2.6, YR + HP + 0.7, ZR], c: FER, jit: 0 });
      b.add(K.cyl(0.2, 0.2, 0.03, 12), { p: [-2.6, YR + HP + 1.25, ZR], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.9, 0.04, 0.04), { p: [-2.6, YR + HP + 0.95, ZR], c: dor ? OR : FER, ch: 's', jit: 0 });
      b.add(K.cone(0.08, 0.18, 4), { p: [-2.15, YR + HP + 0.95, ZR], r: [0, 0, -PI / 2], c: dor ? OR : FER, ch: 's', jit: 0 });
      haut = YR + HP + 1.5;
    }

    for (let i = 0; i < 10; i++) {
      const x0 = -W + (i * 2 * W) / 10;
      dalle(d, x0 + 0.01, x0 + (2 * W) / 10 - 0.01, ZB, ZF, FY + 0.01, i % 2 ? PLAN : K.shade(PLAN, 0.86), 0.03);
    }
    if (cob) {
      const [c0, c1, c2] = TAPIS[0];
      dalle(d, -1.25, 1.25, -1.6, 2.7, FY + 0.02, c0);
      dalle(d, -1.1, 1.1, -1.45, 2.55, FY + 0.025, c1);
      d.add(K.face([[0, FY + 0.03, 1.9], [0.75, FY + 0.03, 0.55], [0, FY + 0.03, -0.8], [-0.75, FY + 0.03, 0.55]]), { c: c2, jit: 0 });
      d.add(K.face([[0, FY + 0.035, 1.25], [0.35, FY + 0.035, 0.55], [0, FY + 0.035, -0.15], [-0.35, FY + 0.035, 0.55]]), { c: c0, jit: 0 });
    }
    {
      const yp = YC - 0.03;
      pan(d, [0, yp, (ZF + ZB) / 2], 2 * W, ZF - ZB, { rx: PI / 2, c: dor ? NUIT : cob ? 0xe2d2b0 : PLAN, c2: dor ? NUITL : undefined });
      for (let i = 0; i < 5; i++) d.add(K.box(0.18, 0.24, ZF - ZB), { p: [-W + 0.8 + i * 1.6, yp - 0.12, (ZF + ZB) / 2], c: BO, c2: BO2, ch: BOch, jit: 0.03 });
      d.add(K.box(2 * W, 0.3, 0.26), { p: [0, yp - 0.15, 0.2], c: BO, c2: BO2, ch: BOch, jit: 0.03 });
      if (dor)
        for (let i = 0; i < 18; i++)
          d.add(K.oct(0.07), { p: [-3.4 + (i % 6) * 1.36, yp - 0.02, -2.9 + Math.floor(i / 6) * 2.2 + (i % 2) * 0.5], s: [1, 0.3, 1], c: OR, ch: 'g', jit: 0 });
      const LP = [
        [-1.6, 1.4],
        [1.6, 1.4],
        [-1.6, -1.0],
        [1.6, -1.0]
      ];
      LP.forEach((q, i) => {
        if (!cob && i > 1) return;
        lanterne(d, q[0], yp - 0.24, q[1], 1.1, L >= 4 ? LANT[i + 1] : VITRE, dor ? OR : FER);
      });
    }
    for (const sd of [1, -1]) {
      d.add(K.box(0.05, 0.9, ZF - ZB), { p: [sd * (W - 0.025), FY + 0.45, (ZF + ZB) / 2], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(0.08, 0.07, ZF - ZB), { p: [sd * (W - 0.04), FY + 0.93, (ZF + ZB) / 2], c: BO, ch: BOch, jit: 0 });
    }

    {
      const cw = 5.4;
      d.add(K.box(cw, 0.94, 0.56), { p: [0, FY + 0.47, CZ], c: cob ? 0x3b2a5b : BOISD, c2: cob ? 0x5a4488 : BOIS, jit: 0.03 });
      d.add(K.box(cw + 0.16, 0.08, 0.72), { p: [0, CY - 0.04, CZ + 0.02], c: dor ? OR : BOISL, c2: dor ? ORL : PLAN, ch: dor ? 's' : 'm', jit: 0.03 });
      d.add(K.box(cw + 0.06, 0.1, 0.6), { p: [0, FY + 0.05, CZ + 0.02], c: BO, ch: BOch, jit: 0 });
      if (!cob) for (let i = 0; i < 9; i++) d.add(K.box(0.05, 0.88, 0.03), { p: [-cw / 2 + 0.3 + i * ((cw - 0.6) / 8), FY + 0.47, CZ + 0.29], c: POU, jit: 0 });
      if (cob) {
        for (let i = 0; i < 4; i++) d.add(K.box(1.0, 0.6, 0.03), { p: [-2.0 + i * 1.33, FY + 0.5, CZ + 0.29], c: 0x2a1d44, c2: 0x4a3a78, jit: 0 });
        for (let i = 0; i < 4; i++)
          plaque(d, etoile(0.12, 0.05, 5), 0.02, { p: [-2.0 + i * 1.33, FY + 0.5, CZ + 0.31], c: TR, ch: 's', jit: 0 });
        d.add(K.box(1.2, 0.02, 0.74), { p: [0, CY + 0.01, CZ + 0.02], c: VIO, c2: VIOD, jit: 0 });
        d.add(K.box(1.2, 0.22, 0.02), { p: [0, CY - 0.1, CZ + 0.39], c: VIO, jit: 0 });
        d.add(K.box(1.22, 0.04, 0.03), { p: [0, CY - 0.2, CZ + 0.4], c: OR, ch: 's', jit: 0 });
      }
      if (etg) {
        d.group({ p: [1.7, CY, CZ - 0.05], r: [0, -0.3, 0] }, b => {
          b.add(K.cyl(0.1, 0.14, 0.04, 8), { p: [0, 0.02, 0], c: TR, ch: 's', jit: 0 });
          b.add(K.cyl(0.02, 0.025, 0.55, 5), { p: [0, 0.3, 0], c: TR, ch: 's', jit: 0 });
          b.add(K.box(0.76, 0.025, 0.025), { p: [0, 0.55, 0], r: [0, 0, 0.1], c: TR2, ch: 's', jit: 0 });
          for (const sd of [-1, 1]) {
            const yy = 0.55 + sd * 0.037 - 0.3;
            b.add(K.cyl(0.006, 0.006, 0.28, 3), { p: [sd * 0.37, yy + 0.15, 0], c: TR2, ch: 's', jit: 0 });
            b.add(K.cyl(0.14, 0.08, 0.04, 8), { p: [sd * 0.37, yy, 0], c: TR, ch: 's', jit: 0 });
            if (sd < 0) b.add(K.oct(0.07), { p: [-0.37, yy + 0.07, 0], s: [1, 1.4, 1], c: PAL.crystal, ch: 's', jit: 0 });
            else for (let k = 0; k < 3; k++) b.add(K.cyl(0.045, 0.045, 0.015, 6), { p: [0.37 + (k - 1) * 0.03, yy + 0.03 + k * 0.016, 0], c: OR, ch: 's', jit: 0 });
          }
        });
        d.add(K.box(0.42, 0.24, 0.3), { p: [-1.7, CY + 0.12, CZ - 0.05], c: BOISD, c2: BOIS, jit: 0 });
        d.add(K.cyl(0.15, 0.15, 0.42, 8, { a0: 0 }), { p: [-1.7, CY + 0.24, CZ - 0.05], r: [0, 0, PI / 2], s: [1, 1, 1], c: BOISD, c2: BOIS, jit: 0 });
        for (const k of [-1, 1]) d.add(K.box(0.04, 0.42, 0.32), { p: [-1.7 + k * 0.15, CY + 0.2, CZ - 0.05], c: TR, ch: 's', jit: 0 });
      }
      for (let k = 0; k < 5; k++) d.add(K.cyl(0.05, 0.05, 0.016, 7), { p: [-0.95 + (k % 2) * 0.02, CY + 0.01 + k * 0.016, CZ + 0.12], c: OR, ch: 's', jit: 0 });
      for (let k = 0; k < 3; k++) d.add(K.cyl(0.05, 0.05, 0.016, 7), { p: [-0.8, CY + 0.01 + k * 0.016, CZ - 0.06], c: OR, ch: 's', jit: 0 });
      chaine(-cw / 2 - 0.05, CZ, cw / 2 + 0.05, CZ, 0.45);
    }
    for (const sd of [1, -1]) {
      tonneau(d, sd * 3.4, FY, -2.45, 1.0);
      d.add(K.cyl(0.34, 0.34, 0.05, 9), { p: [sd * 3.4, FY + 0.85, -2.45], c: BOISL, jit: 0 });
      fiole(d, sd * 3.3, FY + 0.87, -2.4, 1.6, sd > 0 ? K.EL.bois.main : K.EL.terre.main);
      cerc(sd * 3.4, -2.45, 0.5);
      sac(d, sd * 3.5, FY, -3.25, 0.9);
    }
    {
      const zs = ZB + 0.18,
        xs = 3.3;
      d.add(K.box(2 * xs, 0.95, 0.4), { p: [0, FY + 0.475, zs + 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
      d.add(K.box(2 * xs + 0.08, 0.06, 0.46), { p: [0, FY + 0.98, zs + 0.03], c: BOISL, jit: 0 });
      for (let i = 0; i < 4; i++) d.add(K.box(1.4, 0.7, 0.03), { p: [-2.4 + i * 1.6, FY + 0.47, zs + 0.23], c: BOIS, c2: BOISL, jit: 0.03 });
      for (const sd of [1, -1]) d.add(K.box(0.08, 2.4, 0.36), { p: [sd * xs, FY + 2.15, zs], c: BOISD, jit: 0 });
      d.add(K.box(0.08, 2.4, 0.36), { p: [0, FY + 2.15, zs], c: BOISD, jit: 0 });
      d.add(K.box(2 * xs, 2.4, 0.04), { p: [0, FY + 2.15, ZB + 0.02], c: dor ? 0x3b2a5b : BOISD, c2: dor ? 0x5a4488 : BOIS, jit: 0.02 });
      const ys = [FY + 1.6, FY + 2.25, FY + 2.9];
      for (const y of ys) d.add(K.box(2 * xs, 0.05, 0.36), { p: [0, y, zs], c: dor ? OR : BOISL, ch: dor ? 's' : 'm', jit: 0 });
      d.add(K.box(2 * xs + 0.1, 0.1, 0.42), { p: [0, FY + 3.35, zs], c: BO, ch: BOch, jit: 0 });
      const YS = [FY + 1.0, ...ys];
      YS.forEach((y, j) => {
        for (let i = 0; i < 10; i++) {
          const x = -xs + 0.3 + i * ((2 * xs - 0.6) / 9),
            k = (i + j * 5) % 7;
          if (Math.abs(x) < 0.12) continue;
          if (j === 0 && Math.abs(x) < 0.9) continue;
          if (k === 0 || k === 3) fiole(d, x, y + 0.025, zs, 1.5 + (i % 3) * 0.25, K.EL[ELK[(i + j) % 6]].main, j > 1 ? 'g' : 's');
          else if (k === 1) pot(d, x, y + 0.025, zs, 0.6, [0xb5653a, 0x3f6f9a, 0x6a8a4a][(i + j) % 3]);
          else if (k === 2) SH.gem(d, { p: [x, y + 0.12, zs], s: 0.16, c: K.EL[ELK[(i * 2 + j) % 6]].main });
          else if (k === 4)
            for (let q = 0; q < 3; q++) d.add(K.box(0.07, 0.3 - q * 0.03, 0.22), { p: [x - 0.08 + q * 0.08, y + 0.17 - q * 0.015, zs], r: [0, 0, q === 2 ? -0.25 : 0], c: [ROUGED, 0x2f6a4a, VIOD][q], jit: 0 });
          else if (k === 5)
            for (let q = 0; q < 3; q++) d.add(K.cyl(0.04, 0.04, 0.3, 5), { p: [x, y + 0.07 + (q === 2 ? 0.07 : 0), zs - 0.08 + q * 0.07 - (q === 2 ? 0.035 : 0)], r: [0, 0, PI / 2], c: CREME, jit: 0 });
          else d.add(K.box(0.22, 0.16, 0.16), { p: [x, y + 0.105, zs], c: BOISD, c2: TR, jit: 0 });
        }
      });
    }

    for (const A of ARTICLES) {
      if (A.k) continue;
      const { x, z } = A,
        sd = Math.sign(x),
        cf = etg ? TR : FER,
        cfc = etg ? 's' : 'm';
      d.add(K.box(0.86, 0.06, 1.15), { p: [x, ETY - 0.03, z], c: BOISL, c2: PLAN, jit: 0.03 });
      for (const ax of [-1, 1])
        for (const az of [-1, 1]) d.add(K.box(0.07, ETY - FY - 0.06, 0.07), { p: [x + ax * 0.36, (FY + ETY - 0.06) / 2, z + az * 0.5], c: BOISD, jit: 0 });
      if (cob) {
        const nc = [ROUGE, 0x3f6fae, 0x2f7a4c, 0xcf9a5c, 0xc8a020, 0x3f8f88][A.h];
        d.add(K.box(0.03, 0.46, 1.17), { p: [x - sd * 0.445, ETY - 0.25, z], c: K.shade(nc, 0.75), c2: nc, jit: 0.03 });
        d.add(K.box(0.035, 0.05, 1.18), { p: [x - sd * 0.45, ETY - 0.47, z], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      }
      d.add(K.box(0.44, 0.26, 0.66), { p: [x, ETY + 0.13, z], c: BOISD, c2: BOIS, jit: 0.03 });
      for (const az of [-1, 1]) d.add(K.box(0.46, 0.27, 0.04), { p: [x, ETY + 0.135, z + az * 0.24], c: cf, ch: cfc, jit: 0 });
      d.add(K.box(0.46, 0.04, 0.68), { p: [x, ETY + 0.25, z], c: cf, ch: cfc, jit: 0 });
      d.group({ p: [x + sd * 0.22, ETY + 0.26, z], r: [0, 0, -sd * 1.95] }, b => {
        b.add(K.box(0.44, 0.06, 0.66), { p: [-sd * 0.22, 0.03, 0], c: BOISD, c2: BOIS, jit: 0 });
        for (const az of [-1, 1]) b.add(K.box(0.45, 0.07, 0.04), { p: [-sd * 0.22, 0.035, az * 0.24], c: cf, ch: cfc, jit: 0 });
      });
      d.add(K.box(0.05, 0.32, 0.6), { p: [x - sd * 0.49, FY + 0.6, z], r: [0, 0, -sd * 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      if (etg) {
        d.add(K.box(0.05, 1.3, 1.2), { p: [sd * (W - 0.05), FY + 1.75, z], c: BO, c2: BO2, ch: BOch, jit: 0.02 });
        d.add(K.box(0.3, 0.05, 1.1), { p: [sd * (W - 0.2), FY + 2.25, z], c: BOISL, jit: 0 });
        fiole(d, sd * (W - 0.2), FY + 2.28, z - 0.3, 1.5, K.EL[ELK[(A.h + 2) % 6]].main, 'g');
        pot(d, sd * (W - 0.2), FY + 2.28, z + 0.25, 0.5, [0xb5653a, 0x3f6f9a, 0x6a8a4a][A.h % 3]);
      }
      if (L >= 5) tapis(d, sd * (W - 0.04), FY + 3.0, z, 1.25, 0.95, -sd * (PI / 2), A.h, false);
      chaine(x, z - 0.35, x, z + 0.35, 0.55);
    }

    if (L >= 4) {
      const x0 = WO,
        x1 = 7.0,
        z0 = -3.3,
        z1 = 2.6,
        yh0 = YC + 0.15,
        yh1 = 2.95,
        xm = (x0 + x1) / 2,
        th = Math.atan2(yh0 - yh1, x1 + 0.25 - x0),
        ln = Math.hypot(x1 + 0.25 - x0, yh0 - yh1);
      b.add(K.box(ln + 0.1, 0.18, z1 - z0 + 0.6), { p: [(x0 + x1 + 0.25) / 2, (yh0 + yh1) / 2 + 0.05, (z0 + z1) / 2], r: [0, 0, -th], c: RC, c2: RC2, jit: 0.035 });
      for (let i = 0; i < 4; i++) {
        const u = (i + 0.5) / 4.2;
        b.add(K.box(0.08, 0.06, z1 - z0 + 0.62), { p: [x0 + (x1 + 0.25 - x0) * u, yh0 + (yh1 - yh0) * u + 0.16, (z0 + z1) / 2], c: dor ? 0x223060 : TUILD, jit: 0 });
      }
      b.add(K.box(0.16, 0.22, z1 - z0 + 0.3), { p: [x1 - 0.05, yh1 - 0.12, (z0 + z1) / 2], c: BO, c2: BO2, ch: BOch, jit: 0 });
      b.add(K.box(0.14, 0.18, z1 - z0 + 0.3), { p: [x0 + 0.08, yh0 - 0.2, (z0 + z1) / 2], c: BO, ch: BOch, jit: 0 });
      const PZ = [2.45, 0.0, -2.0, -3.15];
      for (const z of PZ) {
        b.add(K.box(0.2, yh1 - 0.05, 0.2), { p: [x1 - 0.05, (yh1 - 0.05) / 2, z], c: BO, c2: BO2, ch: BOch, jit: 0.02 });
        b.add(K.box(0.32, 0.2, 0.32), { p: [x1 - 0.05, 0.1, z], c: PIED, jit: 0 });
        b.add(K.box(0.1, 0.9, 0.1), { p: [x1 - 0.35, yh1 - 0.45, z], r: [0, 0, -0.75], c: BO, ch: BOch, jit: 0 });
        cerc(x1 - 0.05, z, 0.25);
      }
      for (const z of [z1 - 0.15, z0 + 0.15]) b.add(K.box(x1 - x0, 0.16, 0.14), { p: [xm, yh1 - 0.1 + (yh0 - yh1) * 0.2, z], c: BO, ch: BOch, jit: 0 });
      for (const [z, k] of [
        [1.2, 0],
        [-1.55, 1]
      ]) {
        const x = x1 - 0.75;
        b.add(K.box(0.85, 0.07, 1.6), { p: [x, 0.82, z], c: BOISL, c2: PLAN, jit: 0.03 });
        for (const ax of [-1, 1]) for (const az of [-1, 1]) b.add(K.box(0.07, 0.8, 0.07), { p: [x + ax * 0.35, 0.4, z + az * 0.7], c: BOISD, jit: 0 });
        if (k === 0)
          for (let i = 0; i < 4; i++) {
            const zz = z - 0.6 + i * 0.4;
            b.add(K.cyl(0.18, 0.14, 0.14, 8, { open: true }), { p: [x, 0.93, zz], c: CORDE, jit: 0.03 });
            for (let q = 0; q < 4; q++)
              b.add(K.ico(0.07, 0), {
                p: [x + Math.sin(q * 1.6) * 0.08, 0.99 + (q === 3 ? 0.06 : 0), zz + Math.cos(q * 1.6) * 0.08],
                c: [0xd9503f, 0xffb347, 0x9be27a, 0xc89cff][i],
                jit: 0.05
              });
          }
        else {
          pot(b, x - 0.15, 0.86, z - 0.5, 0.9, 0xb5653a);
          pot(b, x + 0.1, 0.86, z - 0.1, 0.7, 0x3f6f9a);
          for (let q = 0; q < 3; q++) b.add(K.cyl(0.11, 0.11, 0.75, 7), { p: [x - 0.05, 0.97 + (q === 2 ? 0.19 : 0), z + 0.3 + q * 0.2 - (q === 2 ? 0.3 : 0)], r: [0, 0, PI / 2], c: [VIO, ROUGE, 0x3f8f88][q], c2: K.mix([VIO, ROUGE, 0x3f8f88][q], 0xffffff, 0.25), jit: 0.03 });
        }
        chaine(x, z - 0.6, x, z + 0.6, 0.5);
        lanterne(b, x - 0.6, yh1 + 0.35, z, 1.1, LANT[k * 2]);
      }
      guirlande(b, [-PX + 0.15, 2.85, ZP - 0.05], [PX - 0.15, 2.85, ZP - 0.05], 0.4, 11, 0);
      guirlande(b, [x1 - 0.05, yh1, z1 - 0.05], [x1 - 0.05, yh1, z0 + 0.1], 0.35, 7, 3);
      guirlande(b, [PX - 0.15, 2.85, ZP - 0.05], [x1 - 0.05, yh1, z1 - 0.05], 0.25, 3, 1);
    }

    if (L >= 5) {
      const cx = -6.2,
        cz0 = -2.3,
        cz1 = 1.1,
        cw = 1.8,
        ya = 0.85,
        yb = 2.45,
        czm = (cz0 + cz1) / 2;
      b.add(K.box(cw + 0.1, 0.14, cz1 - cz0 + 0.2), { p: [cx, ya - 0.04, czm], c: BOISD, jit: 0 });
      b.add(K.box(cw, yb - ya, cz1 - cz0), { p: [cx, (ya + yb) / 2, czm], c: dor ? VIOD : ROUGED, c2: dor ? VIO : ROUGE, jit: 0.03 });
      for (const y of [ya + 0.12, yb - 0.08]) b.add(K.box(cw + 0.06, 0.08, cz1 - cz0 + 0.06), { p: [cx, y, czm], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(cw / 2 + 0.12, cw / 2 + 0.12, cz1 - cz0 + 0.4, 10, { a0: 0 }), { p: [cx, yb, czm], r: [PI / 2, 0, 0], s: [1, 1, 0.62], c: dor ? 0x2c3a78 : 0x3f6f5a, c2: dor ? NUITL : 0x5f9d72, jit: 0.03 });
      for (let i = 0; i < 4; i++) b.add(K.torus(cw / 2 + 0.13, 0.03, 3, 10, PI), { p: [cx, yb, cz0 - 0.1 + i * ((cz1 - cz0 + 0.2) / 3)], s: [1, 0.62, 1], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
      for (const sd of [1, -1]) {
        const xs = cx + sd * (cw / 2 + 0.02);
        b.group({ p: [xs, 0, czm], r: [0, sd * (PI / 2), 0] }, b => {
          b.add(K.box(0.6, 0.55, 0.04), { p: [0.55, 1.75, 0], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.box(0.7, 0.65, 0.03), { p: [0.55, 1.75, -0.01], c: dor ? OR : CREME, ch: dor ? 's' : 'm', jit: 0 });
          plaque(b, etoile(0.28, 0.12, 5), 0.03, { p: [-0.75, 1.65, 0.02], c: OR, ch: 's', jit: 0 });
        });
      }
      b.add(K.box(0.7, 1.3, 0.05), { p: [cx, ya + 0.7, cz0 - 0.02], c: BOISD, c2: BOIS, jit: 0.03 });
      for (let k = 0; k < 3; k++) b.add(K.box(0.6, 0.05, 0.25), { p: [cx, ya - 0.25 - k * 0.22, cz0 - 0.18 - k * 0.2], c: BOIS, jit: 0 });
      b.add(K.box(1.2, 0.1, 0.5), { p: [cx, ya + 0.85, cz1 + 0.25], c: BOIS, jit: 0 });
      b.add(K.box(1.2, 0.5, 0.08), { p: [cx, ya + 1.1, cz1 + 0.03], c: BOISD, jit: 0 });
      b.add(K.box(0.08, 0.08, 1.6), { p: [cx, 0.55, cz1 + 0.8], r: [0.18, 0, 0], c: BOISD, jit: 0 });
      b.add(K.cyl(0.07, 0.07, 0.9, 6), { p: [cx + 0.5, yb + 0.8, cz0 + 0.6], c: FER, jit: 0 });
      for (const [wz, s] of [
        [cz0 + 0.55, 1],
        [cz1 - 0.6, 0.85]
      ])
        for (const sd of [1, -1]) {
          const wx = cx + sd * (cw / 2 + 0.1),
            r = 0.5 * s;
          b.add(K.torus(r, 0.05, 3, 12), { p: [wx, r, wz], r: [0, PI / 2, 0], c: dor ? OR : 0xb5653a, ch: dor ? 's' : 'm', jit: 0 });
          for (let k = 0; k < 3; k++) b.add(K.box(0.04, 2 * r, 0.05), { p: [wx, r, wz], r: [(k * PI) / 3, 0, 0], c: BOISD, jit: 0 });
          b.add(K.cyl(0.08, 0.08, 0.14, 6), { p: [wx, r, wz], r: [0, 0, PI / 2], c: FER, jit: 0 });
        }
      chaine(cx, cz0 - 0.3, cx, cz1 + 0.2, 1.0);
      cerc(cx, cz1 + 1.4, 0.25);
      {
        const zt = 2.55,
          xa = -7.15,
          xb = -5.0;
        for (const x of [xa, xb]) {
          b.add(K.cyl(0.06, 0.07, 2.5, 6), { p: [x, 1.25, zt], c: BOISD, jit: 0 });
          cerc(x, zt, 0.22);
        }
        b.add(K.box(xb - xa + 0.2, 0.07, 0.07), { p: [(xa + xb) / 2, 2.45, zt], c: BOISD, jit: 0 });
        tapis(b, xa + 0.55, 1.6, zt, 0.95, 1.6, 0, 1, true);
        tapis(b, xb - 0.55, 1.6, zt, 0.95, 1.6, 0, 3, true);
        for (let k = 0; k < 2; k++)
          b.add(K.cyl(0.14, 0.14, 1.9, 8), { p: [cx + 0.95 + k * 0.08, 0.95, cz1 - 0.5 - k * 0.32], r: [0.25, 0, -0.18], c: TAPIS[k * 2][1], c2: TAPIS[k * 2][2], jit: 0.03 });
      }
      {
        const ex0 = 2.0,
          ex1 = 5.2,
          ez0 = -6.0,
          ez1 = ZBO,
          eh = 6.4,
          exm = (ex0 + ex1) / 2,
          ezm = (ez0 + ez1) / 2;
        b.add(K.box(ex1 - ex0, eh, ez1 - ez0), { p: [exm, eh / 2, ezm], c: BOIS, c2: BOISL, jit: 0.04 });
        for (const o of [
          { p: [exm, 0, ez0], ry: PI, u: (ex1 - ex0) / 2 },
          { p: [ex1, 0, ezm], ry: PI / 2, u: (ez1 - ez0) / 2 }
        ])
          pans(b, o, b => {
            lattes(b, -o.u, o.u, 0.1, eh, BOISD);
            lisse(b, -o.u, o.u, eh / 2, POU);
          });
        for (const sd of [1, -1]) {
          const hd = (ez1 - ez0) / 2 + 0.2;
          b.add(K.box(ex1 - ex0 + 0.4, 0.18, Math.hypot(hd, 1.2) + 0.05), { p: [exm, eh + 0.6, ezm + (sd * hd) / 2], r: [sd * Math.atan2(1.2, hd), 0, 0], c: RC, c2: RC2, jit: 0.035 });
        }
        b.add(K.box(ex1 - ex0 + 0.45, 0.2, 0.2), { p: [exm, eh + 1.25, ezm], r: [PI / 4, 0, 0], c: dor ? OR : TUILD, ch: dor ? 's' : 'm', jit: 0 });
        plaque(b, [[-(ez1 - ezm), 0], [ez1 - ezm, 0], [0, 1.2]], 0.3, { p: [ex1 - 0.15, eh, ezm], ry: PI / 2, c: BOIS, c2: BOISL, jit: 0.03 });
        b.add(K.box(0.06, 2.4, 1.9), { p: [ex1 + 0.02, 1.25, ezm], c: BOISD, c2: BOIS, jit: 0.03 });
        b.add(K.box(0.07, 0.1, 2.0), { p: [ex1 + 0.04, 1.25, ezm], r: [0.9, 0, 0], c: POU, jit: 0 });
        for (const y of [3.4, eh - 1.45]) {
          b.add(K.box(0.05, 1.22, 1.12), { p: [ex1 + 0.005, y, ezm], c: POU, jit: 0 });
          b.add(K.box(0.04, 1.06, 0.96), { p: [ex1 + 0.02, y, ezm], c: 0x2a1d14, jit: 0 });
        }
        b.add(K.box(1.1, 0.16, 0.16), { p: [ex1 + 0.5, eh + 0.35, ezm], c: POU, jit: 0 });
        b.add(K.box(0.1, 0.7, 0.1), { p: [ex1 + 0.3, eh, ezm], r: [0, 0, 0.8], c: POU, jit: 0 });
        b.add(K.cyl(0.12, 0.12, 0.08, 8), { p: [ex1 + 0.95, eh + 0.2, ezm], r: [PI / 2, 0, 0], c: FER, jit: 0 });
        b.add(K.cyl(0.015, 0.015, 1.4, 3), { p: [ex1 + 1.0, eh - 0.55, ezm], c: CORDE, jit: 0 });
        ballot(b, ex1 + 1.0, eh - 1.85, ezm, 0.6, 0.6, 0.6, 0.3);
        if (dor) b.add(K.lathe([[0.12, 0], [0.2, 0.12], [0.14, 0.3], [0.05, 0.42], [0, 0.5]], 8), { p: [exm, eh + 1.25, ezm], c: ORD, c2: ORL, ch: 's', jit: 0 });
        chaine(ex0, ez0 + 0.4, ex1 - 0.4, ez0 + 0.4, 0.5);
        chaine(ex1 - 0.4, ez0 + 0.4, ex1 - 0.4, ez1, 0.5);
        ballot(b, ex1 + 0.6, 0, ez1 - 0.45, 0.8, 0.6, 0.65, 0.2);
        ballot(b, ex1 + 0.55, 0.6, ez1 - 0.47, 0.6, 0.5, 0.55, -0.15, 0xa08a62);
        ballot(b, ex1 + 0.55, 0, ez1 - 1.3, 0.7, 0.55, 0.6, -0.3, 0xa08a62);
        tonneau(b, ex0 - 0.4, 0, ez0 + 0.35, 1.0);
        tonneau(b, ex0 - 1.05, 0, ez0 + 0.55, 0.9);
        for (const [x, z] of [
          [ex1 + 0.6, ez1 - 0.45],
          [ex1 + 0.55, ez1 - 1.3],
          [ex0 - 0.4, ez0 + 0.35],
          [ex0 - 1.05, ez0 + 0.55]
        ])
          cerc(x, z, 0.5);
      }
      ballot(b, 2.8, FY, ZP - 0.45, 0.75, 0.5, 0.55, 0.1);
      ballot(b, PX + 0.65, 0, 3.15, 0.8, 0.55, 0.6, -0.25);
      ballot(b, PX + 0.6, 0.55, 3.15, 0.6, 0.45, 0.5, 0.2, 0xa08a62);
      cerc(2.8, ZP - 0.45, 0.4);
      cerc(PX + 0.65, 3.15, 0.45);
      if (L >= 4) {
        tapis(b, 7.08, 2.05, 1.25, 1.0, 1.5, PI / 2, 2, true);
        tapis(b, 7.08, 2.05, -1.0, 1.0, 1.5, PI / 2, 0, true);
      }
    }

    if (dor) {
      const yr = YR + HP,
        rt = 1.3,
        y0 = yr - 1.0,
        y1 = yr + 1.0;
      b.add(K.cyl(rt, rt, y1 - y0, 8, { a0: PI / 8 }), { p: [0, (y0 + y1) / 2, ZR], c: END, c2: ENDL, jit: 0.02 });
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4,
          ap = rt * Math.cos(PI / 8);
        b.group({ p: [0, 0, ZR], r: [0, a, 0] }, b => {
          plaque(b, baie(0.46, 0.55, 5), 0.06, { p: [0, yr + 0.05, ap + 0.01], c: VITRE, c2: VITREL, ch: 'g', jit: 0 });
          b.add(K.box(0.12, y1 - y0, 0.12), { p: [rt * Math.sin(PI / 8), (y0 + y1) / 2, ap], r: [0, PI / 8, 0], c: OR, ch: 's', jit: 0 });
        });
      }
      b.add(K.cyl(rt + 0.15, rt + 0.15, 0.2, 8, { a0: PI / 8 }), { p: [0, y1 + 0.05, ZR], c: OR, c2: ORL, ch: 's', jit: 0 });
      const prof = [
        [rt + 0.02, 0],
        [rt + 0.28, 0.4],
        [rt + 0.22, 0.85],
        [rt * 0.8, 1.35],
        [0.5, 1.8],
        [0.22, 2.15],
        [0.08, 2.45],
        [0, 2.55]
      ];
      b.add(K.lathe(prof, 12), { p: [0, y1 + 0.15, ZR], c: ORD, c2: ORL, ch: 's', jit: 0.03 });
      for (let k = 0; k < 6; k++) {
        const a = (k * PI) / 3;
        b.add(K.tube(prof.slice(0, 7).map(q => [Math.sin(a) * (q[0] + 0.02), y1 + 0.15 + q[1], ZR + Math.cos(a) * (q[0] + 0.02)]), 0.035, 3, { open: true }), { c: ORL, ch: 's', jit: 0 });
      }
      const yf = y1 + 0.15 + 2.55;
      b.add(K.cyl(0.035, 0.05, 0.9, 6), { p: [0, yf + 0.4, ZR], c: OR, ch: 's', jit: 0 });
      b.add(K.sph(0.13, 8, 6), { p: [0, yf + 0.3, ZR], c: OR, ch: 's', jit: 0 });
      b.add(K.torus(0.28, 0.05, 3, 10, PI * 1.35), { p: [0, yf + 1.05, ZR], r: [0, 0, PI * 0.82], c: ORL, ch: 's', jit: 0 });
      plaque(b, etoile(0.14, 0.06, 5), 0.04, { p: [0, yf + 1.5, ZR], c: ORL, ch: 'g', jit: 0 });
      haut = yf + 1.7;
      const ban = (x, y, z, el) => {
        const E = K.EL[el];
        b.add(K.box(0.6, 0.06, 0.06), { p: [x, y + 0.03, z], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.5, 1.4, 0.03), { p: [x, y - 0.7, z], c: E.dark, c2: E.main, jit: 0.02 });
        b.add(K.prism([[-0.25, 0], [0.25, 0], [0.25, -0.32], [0, -0.16], [-0.25, -0.32]], 0.03), { p: [x, y - 1.4, z - 0.015], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, jit: 0 });
        b.add(K.oct(0.09), { p: [x, y - 0.5, z + 0.03], c: E.glow, ch: 'g', jit: 0 });
      };
      [-3.85, -1.3, 1.3, 3.85].forEach((x, i) => ban(x, YC + HE - 0.15, ZO + 0.36, ELK[[0, 1, 4, 5][i]]));
      ban(-WO - 0.12, YC + HE - 0.15, -1.6, 'bois');
      ban(WO + 0.12, YC + HE - 0.15, -1.6, 'terre');
      {
        const lx = 0,
          lz = 0.4,
          ly = YC - 1.05;
        d.add(K.cyl(0.02, 0.02, 0.75, 4), { p: [lx, ly + 0.62, lz], c: OR, ch: 's', jit: 0 });
        d.add(K.torus(0.62, 0.035, 3, 14), { p: [lx, ly, lz], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        d.add(K.torus(0.36, 0.03, 3, 10), { p: [lx, ly + 0.3, lz], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        d.add(K.lathe([[0.05, -0.3], [0.12, -0.15], [0.1, 0.05], [0.04, 0.3], [0, 0.32]], 8), { p: [lx, ly, lz], c: ORD, c2: ORL, ch: 's', jit: 0 });
        for (let k = 0; k < 4; k++) d.add(K.box(1.24, 0.025, 0.025), { p: [lx, ly, lz], r: [0, (k * PI) / 4, 0], c: OR, ch: 's', jit: 0 });
        for (const [n, r, y] of [
          [10, 0.62, ly],
          [6, 0.36, ly + 0.3]
        ])
          for (let k = 0; k < n; k++) {
            const a = (k * 2 * PI) / n,
              x = lx + Math.sin(a) * r,
              z = lz + Math.cos(a) * r;
            d.add(K.cyl(0.035, 0.035, 0.14, 5), { p: [x, y + 0.08, z], c: CREME, jit: 0 });
            d.add(K.oct(0.045), { p: [x, y + 0.2, z], s: [1, 1.6, 1], c: 0xffe08a, ch: 'g', jit: 0 });
          }
      }
    }

    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (cob) parts.push({ name: 'enseigne', b: en, parent: 'body', pivot: [-WO - 1.0, YC - 0.35, ZO - 0.35], anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.7 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      articles: ARTICLES,
      col,
      marche: [
        [-PX, PX, PZ0, ZP, FY + 0.01, FY + 0.01],
        [-SW, SW, ZP, ZS, FY, 0]
      ],
      porte: [0, ZS + 0.9],
      npc: NPC,
      lab: [0, haut + 1.5, ZR],
      rad: 8.5
    };
  };
  MODELS['vil.marchand'] = marchand;

  MODELS['mar.articles'] = ctx => {
    const b = K.make(721),
      fl = K.make(722),
      st = ctx.st || [],
      cone = (x, y0, y1, z, r, c, op) =>
        b.add(K.cyl(0.08, r, y1 - y0, 12, { open: true }), { p: [x, (y0 + y1) / 2, z], c: K.shade(c, op || 0.12), c2: K.shade(c, (op || 0.12) * 2.4), ch: 'x', jit: 0 });
    for (const A of ARTICLES) {
      if (A.k) continue;
      const E = K.EL[st[A.h]] || K.EL.feu,
        { x, z } = A,
        y = ETY + 0.24;
      [
        [0, 0, 0.12, 0, 0],
        [0.1, 0.16, 0.09, 0.35, 0.2],
        [-0.08, -0.15, 0.1, -0.3, -0.25],
        [0.08, -0.05, 0.07, 0.5, 0.4],
        [-0.1, 0.12, 0.08, -0.45, 0.1],
        [0.02, 0.24, 0.06, 0.2, -0.5],
        [0.0, -0.25, 0.065, -0.2, 0.45]
      ].forEach((q, i) =>
        b.add(K.oct(q[2]), { p: [x + q[0], y + q[2] * 0.9, z + q[1]], r: [q[3], i, q[4]], s: [0.65, 1.7, 0.65], c: i % 3 ? E.main : E.dark, c2: i % 2 ? E.glow : E.light, ch: i === 0 ? 'g' : 's', jit: 0 })
      );
      for (let i = 0; i < 5; i++) b.add(K.oct(0.035), { p: [x + Math.sin(i * 2.4) * 0.14, y + 0.02, z + Math.cos(i * 2.4) * 0.22], c: E.light, ch: 'g', jit: 0 });
      fl.add(K.oct(0.15), { p: [x, ETY + 0.95, z], s: [0.72, 1.9, 0.72], c: E.main, c2: E.glow, ch: 's', jit: 0 });
      fl.add(K.oct(0.07), { p: [x, ETY + 0.95, z], s: [1, 1.6, 1], c: E.glow, ch: 'g', jit: 0 });
      fl.add(K.torus(0.28, 0.014, 3, 10), { p: [x, ETY + 0.95, z], r: [PI / 2 + 0.35, 0, 0.2], c: E.light, ch: 'g', jit: 0 });
      cone(x, ETY + 0.2, YC - 0.15, z, 0.62, E.main, 0.065);
      b.add(K.cyl(0.34, 0.34, 0.01, 10), { p: [x, ETY + 0.005, z], c: K.shade(E.main, 0.25), ch: 'x', jit: 0 });
    }
    {
      const A = ARTICLES[6],
        x = A.x,
        y = CY,
        z = CZ - 0.06,
        cuir = 0x8a5a30,
        cuirL = 0xb07a44;
      b.add(K.box(0.8, 0.05, 0.44), { p: [x, y + 0.035, z], c: VELOURS, c2: 0xb83a40, jit: 0 });
      b.add(K.box(0.84, 0.02, 0.48), { p: [x, y + 0.02, z], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.56, 0.04, 0.24), { p: [A.plaque[0], A.plaque[1] - 0.02, A.plaque[2] - 0.03], r: [0.9, 0, 0], c: ORD, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.12, 0.06), { p: [A.plaque[0], CY + 0.05, A.plaque[2] - 0.08], c: ORD, ch: 's', jit: 0 });
      if (!ctx.bo) {
        b.add(K.lathe([[0.16, 0], [0.25, 0.08], [0.27, 0.2], [0.22, 0.32], [0.17, 0.38], [0.2, 0.44], [0.23, 0.46]], 9), { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 });
        b.add(K.dome(0.2, 9, 2), { p: [x, y + 0.45, z], s: [1, 0.55, 1], c: ORD, c2: OR, ch: 's', jit: 0.05 });
        for (let k = 0; k < 9; k++) {
          const a = k * 0.7 + 0.3,
            r = 0.3 + (k % 3) * 0.04;
          b.add(K.cyl(0.05, 0.05, 0.014, 7), { p: [x + Math.sin(a) * r, y + 0.06 + (k % 2) * 0.012, z + Math.cos(a) * r * 0.55], r: [0.15 * (k % 3), 0, 0.2 * ((k + 1) % 2)], c: OR, ch: 's', jit: 0 });
        }
        b.add(K.torus(0.25, 0.022, 3, 10), { p: [x, y + 0.5, z], r: [PI / 2, 0, 0], c: CORDE, jit: 0 });
        cone(x, y + 0.1, YC - 0.15, z, 0.6, 0xffcf5a, 0.06);
      } else {
        b.add(K.lathe([[0.15, 0], [0.26, 0.1], [0.28, 0.24], [0.2, 0.38], [0.08, 0.46], [0.07, 0.5], [0.14, 0.58], [0.1, 0.62], [0, 0.6]], 9), { p: [x, y + 0.05, z], c: cuir, c2: cuirL, jit: 0.05 });
        b.add(K.torus(0.085, 0.03, 3, 8), { p: [x, y + 0.53, z], r: [PI / 2, 0, 0], c: OR, ch: 's', jit: 0 });
        for (const sd of [1, -1]) b.add(K.box(0.04, 0.22, 0.02), { p: [x + sd * 0.09, y + 0.42, z + 0.09], r: [0.2, 0, sd * 0.4], c: OR, ch: 's', jit: 0 });
        b.add(K.box(0.16, 0.1, 0.02), { p: [x + 0.13, y + 0.3, z + 0.25], r: [0.1, 0.3, 0.1], c: CREME, jit: 0 });
        b.add(K.cyl(0.13, 0.13, 0.03, 12), { p: [x, y + 0.24, z + 0.26], r: [PI / 2 - 0.2, 0, 0], c: OR, ch: 's', jit: 0 });
        plaque(b, etoile(0.08, 0.035, 5), 0.02, { p: [x, y + 0.24, z + 0.285], rx: -0.2, c: ORD, ch: 's', jit: 0 });
        cone(x, y + 0.1, YC - 0.15, z, 0.65, 0xffcf5a, 0.12);
      }
    }
    return {
      parts: [
        { name: 'body', b },
        { name: 'eclats', b: fl, parent: 'body', pivot: [0, ETY + 0.95, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.4 }] }
      ],
      bake: {}
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const ROC = 0x67638a,
    ROCL = 0xb2adc8,
    ROCD = 0x4a4763,
    MOUSSE = 0x5f8a58,
    MOUSSEL = 0x86b070,
    TERRE = 0x7c6448,
    TERREL = 0x9c8262,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    FER = PAL.iron,
    FERL = PAL.ironL,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    CR = 0x8fd6ff,
    CRL = 0xeaf8ff,
    CRD = 0x3f8fc0,
    BRIQ = 0x8e4434,
    BRIQL = 0xb2604a,
    ARDO = 0x4c566a,
    ARDOL = 0x6c7890,
    VITRE = 0xffd27a,
    FLAMME = 0xffc46a;
  const ZF = 2.2,
    GW = 1.45,
    GH = 3.25,
    ZC = -4.4,
    RC = 2.75,
    ZJ = ZC + Math.sqrt(RC * RC - GW * GW),
    AL = Math.asin(GW / RC),
    GW2 = 1.05,
    GH2 = 2.7,
    BE = Math.asin(GW2 / RC),
    PH2 = 1.5 * PI + 0.4,
    LG2 = 2.6,
    BX = 7.4,
    BZ = 5.9,
    BZC = -2.2,
    HB = 8.2,
    RMAX = 8.3,
    ZW = 5.9,
    ZT = 4.0,
    ZH = 7.3,
    YS = 0.14;
  const bruit = (x, z, s) => K.hash3(Math.round(x * 97), s, Math.round(z * 89), 5);
  const butte = (x, z) => {
    const q = (x / BX) * (x / BX) + ((z - BZC) / BZ) * ((z - BZC) / BZ);
    if (q >= 1) return -0.5;
    return HB * Math.pow(1 - q, 0.55) + 0.4 * bruit(x, z, 3) * Math.min(1, (1 - q) * 3);
  };
  const tourne = (a, b, c, d) => {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    return (uy * vz - uz * vy) * d[0] + (uz * vx - ux * vz) * d[1] + (ux * vy - uy * vx) * d[2] >= 0 ? [a, b, c] : [a, c, b];
  };
  const forme = T => {
    const v = [];
    for (const t of T) for (const p of t) v.push(p[0], p[1], p[2]);
    return { v, n: null };
  };
  const milieu = t => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, (t[0][2] + t[1][2] + t[2][2]) / 3];
  const lumiere = (p, base, L) => {
    const o = [base[0] * 0.16, base[1] * 0.15, base[2] * 0.19];
    for (const l of L) {
      const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
      if (d >= l[4]) continue;
      const f = l[5] * Math.pow(1 - d / l[4], 2.4);
      for (let k = 0; k < 3; k++) o[k] += (base[k] * 0.55 + 0.025) * l[3][k] * f;
    }
    return o.map(v => Math.min(1, v));
  };
  const poutre = (b, a, c, w, o) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      dz = c[2] - a[2],
      L = Math.hypot(dx, dy, dz);
    b.group({ p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], r: [0, Math.atan2(dx, dz), 0] }, b =>
      b.add(K.box(w, w, L), { r: [-Math.asin(dy / L), 0, 0], c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0.05 : o.jit })
    );
  };
  const rondin = (b, a, c, r, o) => b.add(K.tube([a, c], r, 6), { c: o.c, c2: o.c2, ch: o.ch, jit: o.jit === undefined ? 0.06 : o.jit });
  const cristaux = (b, p, ya, ti, n, s, sd, o) =>
    b.group({ p, r: [0, ya, 0] }, b => {
      for (let i = 0; i < n; i++) {
        const k = i ? 0.45 + 0.4 * Math.abs(bruit(i, sd, 21)) : 1,
          r = 0.13 * s * k,
          ox = i ? 0.22 * s * bruit(i, sd, 22) : 0,
          oz = i ? 0.12 * s * bruit(sd, i, 23) : 0;
        b.group({ p: [ox, 0, oz], r: [ti + (i ? 0.35 * bruit(i, sd, 24) : 0), 0, i ? 0.5 * bruit(sd, i, 25) : 0] }, b =>
          b.add(K.oct(r), {
            p: [0, r * 3.1 * ((o && o.sort) || 0.3), 0],
            s: [1, 3.1, 1],
            c: (o && o.c) || CRD,
            c2: (o && o.c2) || CRL,
            ch: 'g',
            jit: 0.06
          })
        );
      }
    });
  const lanterne = (b, x, y, z, dor) => {
    b.add(K.torus(0.06, 0.012, 3, 6), { p: [x, y + 0.27, z], c: FER, jit: 0 });
    b.add(K.cone(0.11, 0.08, 6), { p: [x, y + 0.2, z], c: dor ? OR : FER, ch: 's', jit: 0 });
    b.add(K.cyl(0.075, 0.075, 0.22, 6), { p: [x, y + 0.05, z], c: FLAMME, c2: 0xfff0c0, ch: 'g', jit: 0 });
    b.add(K.cyl(0.1, 0.1, 0.04, 6), { p: [x, y - 0.08, z], c: dor ? OR : FER, ch: 's', jit: 0 });
  };
  const voie = (b, x0, z0, x1, z1, dor) => {
    const L = Math.hypot(x1 - x0, z1 - z0),
      n = Math.max(1, Math.floor(L / 0.6));
    b.group({ p: [(x0 + x1) / 2, YS - 0.02, (z0 + z1) / 2], r: [0, Math.atan2(x1 - x0, z1 - z0), 0] }, b => {
      for (let i = 0; i < n; i++) b.add(K.box(1.25, 0.06, 0.2), { p: [0, 0.03, -L / 2 + (i + 0.5) * (L / n)], c: BOISD, c2: BOIS, jit: 0.1 });
      for (const sd of [1, -1]) b.add(K.box(0.07, 0.07, L), { p: [sd * 0.4, 0.095, 0], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
    });
  };
  const wagonnet = (b, x, z, ry, o) =>
    b.group({ p: [x, YS - 0.02, z], r: [0, ry || 0, 0] }, b => {
      const cb = o.dor ? ORD : FER,
        cb2 = o.dor ? OR : FERL;
      b.add(K.box(0.92, 0.08, 1.3), { p: [0, 0.52, 0], c: BOISD, jit: 0.05 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.07, 0.56, 1.42), { p: [sd * 0.48, 0.8, 0], r: [0, 0, -sd * 0.08], c: BOISD, c2: BOIS, jit: 0.06 });
        b.add(K.box(1.02, 0.56, 0.07), { p: [0, 0.8, sd * 0.69], r: [sd * 0.07, 0, 0], c: BOISD, c2: BOIS, jit: 0.06 });
        for (const y of [0.62, 1.0]) {
          b.add(K.box(0.05, 0.06, 1.46), { p: [sd * (0.5 + (y - 0.6) * 0.08), y, 0], c: cb, c2: cb2, ch: 's', jit: 0 });
          b.add(K.box(1.06, 0.06, 0.05), { p: [0, y, sd * (0.71 + (y - 0.6) * 0.07)], c: cb, c2: cb2, ch: 's', jit: 0 });
        }
        b.add(K.box(0.12, 0.08, 0.3), { p: [0, 0.42, sd * 0.78], c: FER, jit: 0 });
      }
      for (const sz of [0.42, -0.42]) {
        b.add(K.cyl(0.035, 0.035, 0.86, 5), { p: [0, 0.33, sz], r: [0, 0, PI / 2], c: FER, jit: 0 });
        for (const sd of [1, -1]) b.add(K.cyl(0.2, 0.2, 0.07, 10), { p: [sd * 0.4, 0.33, sz], r: [0, 0, PI / 2], c: FER, c2: FERL, ch: 's', jit: 0 });
      }
      if (o.plein === 'cristaux') {
        b.add(K.box(0.86, 0.3, 1.26), { p: [0, 0.75, 0], c: ROCD, c2: ROC, jit: 0.06 });
        cristaux(b, [0, 0.85, 0], 0, 0.25, 7, 1.1, o.sd || 1);
      } else if (o.plein) {
        b.add(K.ico(0.5, 1), { p: [0, 0.95, 0], s: [0.86, 0.42, 1.25], c: ROCD, c2: ROC, jit: 0.08 });
        for (let i = 0; i < 9; i++)
          b.add(K.ico(0.07 + 0.04 * Math.abs(bruit(i, 3, 31)), 0), {
            p: [0.3 * bruit(i, 1, 32), 1.06 + 0.06 * bruit(i, 2, 33), 0.48 * bruit(i, 4, 34)],
            c: ORD,
            c2: OR,
            ch: 's',
            jit: 0
          });
      }
    });

  const PROF = [
    [1, 0],
    [1, 0.3],
    [1, 0.6],
    [1, 0.86],
    [1, 1],
    [0.55, 1.06],
    [0, 1.08],
    [-0.55, 1.06],
    [-1, 1],
    [-1, 0.86],
    [-1, 0.6],
    [-1, 0.3],
    [-1, 0]
  ];
  const galerie = (A, B, w, h, sd, ferme) => {
    const dx = B[0] - A[0],
      dz = B[1] - A[1],
      L = Math.hypot(dx, dz),
      ux = dx / L,
      uz = dz / L,
      n = Math.max(2, Math.round(L / 0.45)),
      R = [],
      T = [],
      S = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        bout = i === 0 || (i === n && !ferme),
        cx = A[0] + dx * t,
        cz = A[1] + dz * t;
      R.push(
        PROF.map((q, k) => {
          let v = q[0] * w,
            y = q[1] * h;
          if (bout) y = Math.min(y, h);
          else {
            if (k === 4 || k === 8) {
              v *= 0.88;
              y += 0.03 * h;
            }
            v += 0.14 * bruit(i * 3 + sd, k, 11);
            if (k > 0 && k < PROF.length - 1) y += 0.08 * bruit(i + sd, k * 5, 12);
          }
          return [cx - uz * v, y, cz + ux * v];
        })
      );
    }
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        ax = [A[0] + dx * t, h * 0.45, A[1] + dz * t];
      for (let k = 0; k < PROF.length - 1; k++) {
        const a = R[i][k],
          b = R[i][k + 1],
          c = R[i + 1][k + 1],
          e = R[i + 1][k],
          m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
          d = [ax[0] - m[0], ax[1] - m[1], ax[2] - m[2]];
        T.push(tourne(a, b, c, d), tourne(a, c, e, d));
      }
      const l = PROF.length - 1;
      S.push(tourne(R[i][l], R[i][0], R[i + 1][0], [0, 1, 0]), tourne(R[i][l], R[i + 1][0], R[i + 1][l], [0, 1, 0]));
    }
    if (ferme) {
      const r = R[n],
        c = [B[0], h * 0.5, B[1]];
      for (let k = 0; k < r.length; k++) T.push(tourne(c, r[k], r[(k + 1) % r.length], [-ux, 0, -uz]));
    }
    return { T, S };
  };
  const salle = deux => {
    const Q = [
        [RC, 0],
        [RC * 1.03, 1.35],
        [RC, GH2],
        [RC * 0.97, GH],
        [RC * 0.84, 3.85],
        [RC * 0.56, 4.35],
        [0, 4.65]
      ],
      A = [],
      arc = (a0, a1) => {
        const n = Math.max(1, Math.round((a1 - a0) / 0.34));
        for (let i = 0; i < n; i++) A.push(a0 + ((a1 - a0) * i) / n);
      };
    arc(AL, PH2 - BE);
    A.push(PH2 - BE);
    arc(PH2 + BE, 2 * PI - AL);
    A.push(2 * PI - AL);
    const bord = (a, y) => (Math.abs(a - AL) < 1e-6 || Math.abs(a - 2 * PI + AL) < 1e-6 ? y <= GH : Math.abs(Math.abs(a - PH2) - BE) < 1e-6 ? y <= GH2 : false),
      P = Q.map((q, j) =>
        A.map((a, i) => {
          let d = q[0],
            y = q[1];
          if (bord(a, y)) d = RC;
          else if (j > 0 && j < Q.length - 1) {
            d *= 1 + 0.06 * bruit(i, j, 13);
            y += 0.09 * bruit(j, i, 14);
          } else if (j === 0) d *= 1 + 0.05 * bruit(i, 0, 13);
          return [d * Math.sin(a), y, ZC + d * Math.cos(a)];
        })
      ),
      T = [],
      S = [],
      c = [0, 2.1, ZC];
    for (let j = 0; j < Q.length - 1; j++)
      for (let i = 0; i < A.length; i++) {
        const i1 = (i + 1) % A.length,
          haut = Q[j + 1][1];
        if (i === A.length - 1 && haut <= GH) continue;
        if (deux && Math.abs(A[i] - (PH2 - BE)) < 1e-6 && haut <= GH2) continue;
        const a = P[j][i],
          b = P[j][i1],
          e = P[j + 1][i1],
          f = P[j + 1][i],
          m = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2],
          d = [c[0] - m[0], c[1] - m[1], c[2] - m[2]];
        T.push(tourne(a, b, e, d));
        if (j < Q.length - 2) T.push(tourne(a, e, f, d));
      }
    for (let i = 0; i < A.length; i++) S.push(tourne([0, 0, ZC], P[0][i], P[0][(i + 1) % A.length], [0, 1, 0]));
    return { T, S, A };
  };

  const mine = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      dor = L >= 6,
      b = K.make(711),
      d = K.make(712),
      mo = K.make(713),
      vo = K.make(714),
      fu = K.make(715),
      et = K.make(716),
      col = [],
      LU = [],
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]),
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5));
        for (let i = 0; i <= n; i++) cerc(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r);
      },
      lampe = (x, y, z, c, r, f) => LU.push([x, y, z, c, r, f]),
      CHAUD = [1, 0.74, 0.42],
      BLEU = [0.55, 0.85, 1],
      sol = (x, z) => Math.max(0, butte(x, z));
    let haut = 0;

    {
      const st = 0.55,
        xs = [],
        zs = [];
      for (let x = -8.25; x <= 8.26; x += st) xs.push(+x.toFixed(3));
      for (let z = ZF; z >= -8.4; z -= st) zs.push(+z.toFixed(3));
      const V = zs.map((z, j) =>
          xs.map((x, i) => {
            let px = x,
              pz = z;
            if (j > 0) {
              px += 0.16 * bruit(x, z, 41);
              pz += 0.16 * bruit(z, x, 42);
            }
            const r = Math.hypot(px, pz);
            if (r > RMAX) {
              px *= RMAX / r;
              pz *= RMAX / r;
            }
            return [px, butte(x, z), pz];
          })
        ),
        H = [],
        Hm = [];
      for (let j = 0; j < zs.length - 1; j++)
        for (let i = 0; i < xs.length - 1; i++) {
          const a = V[j][i],
            c = V[j][i + 1],
            e = V[j + 1][i + 1],
            f = V[j + 1][i];
          if (Math.max(a[1], c[1], e[1], f[1]) <= 0) continue;
          for (const t of [tourne(a, c, e, [0, 1, 0]), tourne(a, e, f, [0, 1, 0])]) (milieu(t)[1] > 6.4 && bruit(i, j, 43) > -0.2 ? Hm : H).push(t);
        }
      b.add(forme(H), { c: ROCD, c2: ROCL, jit: 0.09 });
      b.add(forme(Hm), { c: MOUSSE, c2: MOUSSEL, jit: 0.08 });
      haut = Math.max(haut, HB + 0.4);
      const F = [],
        ys = [];
      for (let y = 0; y <= HB + 0.6; y += 0.6) ys.push(y);
      const top = xs.map(x => butte(x, ZF)),
        W = ys.map((y, j) =>
          xs.map((x, i) => {
            const yy = Math.min(y, top[i]),
              dedans = j > 0 && yy < top[i] - 0.01;
            return [x + (dedans ? 0.12 * bruit(x, y, 44) : 0), yy, ZF + (dedans ? 0.32 * Math.abs(bruit(y, x, 45)) : 0)];
          })
        );
      for (let j = 0; j < ys.length - 1; j++)
        for (let i = 0; i < xs.length - 1; i++) {
          const xm = (xs[i] + xs[i + 1]) / 2,
            ym = (ys[j] + ys[j + 1]) / 2;
          if (top[i] <= 0 && top[i + 1] <= 0) continue;
          if (Math.abs(xm) < GW + 0.6 && ym < GH + 0.45) continue;
          const a = W[j][i],
            c = W[j][i + 1],
            e = W[j + 1][i + 1],
            f = W[j + 1][i];
          F.push(tourne(a, c, e, [0, 0, 1]), tourne(a, e, f, [0, 0, 1]));
        }
      b.add(forme(F), { c: ROCD, c2: ROC, jit: 0.1 });
      for (let a = 0.5; a < 2 * PI - 0.49; a += 0.075) {
        const x = Math.sin(a) * BX * 0.95,
          z = BZC - Math.cos(a) * BZ * 0.95;
        if (z < ZF - 0.3 && Math.hypot(x, z) < RMAX) cerc(x, z, 0.62);
      }
      const xf = BX * Math.sqrt(Math.max(0, 1 - ((ZF - BZC) / BZ) * ((ZF - BZC) / BZ)));
      for (const sd of [1, -1]) chaine(sd * (GW + 0.9), ZF + 0.25, sd * xf, ZF + 0.25, 0.45);
    }
    for (const q of [
      [-6.1, -3.4, 1.05, 81],
      [6.2, -2.6, 1.0, 82],
      [5.45, -5.0, 0.7, 83],
      [-6.6, -0.2, 0.75, 84],
      [-5.0, 1.2, 0.95, 85],
      [5.15, 1.0, 0.9, 86],
      [-6.6, 0.6, 0.6, 87],
      [6.9, -0.4, 0.55, 88]
    ]) {
      b.add(K.rock(q[2], q[3], 1, 0.3), { p: [q[0], q[2] * 0.25, q[1]], s: [1.2, 0.8, 1.05], c: ROCD, c2: ROCL, jit: 0.08 });
      cerc(q[0], q[1], q[2] * 1.05);
    }
    for (const q of [
      [-3.9, 2.75, 0.32],
      [-4.4, 3.2, 0.22],
      [3.4, 2.75, 0.28],
      [-5.5, 2.4, 0.4]
    ])
      b.add(K.rock(q[2], 90 + q[0], 0, 0.25), { p: [q[0], q[2] * 0.4, q[1]], c: ROCD, c2: ROC, jit: 0.08 });
    {
      const T = [],
        c = [0, YS - 0.01, 5.1],
        P = [];
      const a0 = Math.acos((ZF - 0.1) / 8.1);
      for (let i = 0; i <= 22; i++) {
        const a = -a0 + (2 * a0 * i) / 22,
          r = 8.0 + 0.2 * bruit(i, 0, 51);
        P.push([Math.sin(a) * r, YS - 0.01, Math.max(ZF - 0.1, Math.cos(a) * r)]);
      }
      for (let i = 0; i < P.length - 1; i++) T.push(tourne(c, P[i], P[i + 1], [0, 1, 0]));
      T.push(tourne(c, P[P.length - 1], P[0], [0, 1, 0]));
      b.add(forme(T), { c: TERRE, c2: TERREL, jit: 0.07 });
    }

    for (const sd of [1, -1]) {
      for (let k = 0; k < 4; k++)
        b.add(K.box(0.24, GH + 0.5 - 0.06 * (k % 2), 0.72), {
          p: [sd * (GW + 0.1 + k * 0.25), (GH + 0.5) / 2, ZF + 0.05],
          c: BOISD,
          c2: k % 2 ? BOIS : BOISL,
          jit: 0.08
        });
      rondin(b, [sd * (GW + 0.16), 0, ZF + 0.5], [sd * (GW + 0.12), GH + 0.55, ZF + 0.5], 0.19, { c: BOISD, c2: BOIS });
      if (dor) b.add(K.cyl(0.21, 0.21, 0.12, 8), { p: [sd * (GW + 0.13), GH + 0.2, ZF + 0.5], c: ORD, c2: OR, ch: 's', jit: 0 });
    }
    for (let k = 0; k < 2; k++)
      b.add(K.box(2 * (GW + 1.05), 0.27, 0.72), { p: [0, GH + 0.14 + k * 0.27, ZF + 0.05], c: BOISD, c2: k ? BOISL : BOIS, jit: 0.07 });
    rondin(b, [-(GW + 0.75), GH + 0.6, ZF + 0.52], [GW + 0.75, GH + 0.6, ZF + 0.52], 0.21, { c: BOISD, c2: BOIS });
    if (dor) for (const x of [-1.2, 0, 1.2]) b.add(K.box(0.3, 0.46, 0.06), { p: [x, GH + 0.6, ZF + 0.72], c: ORD, c2: OR, ch: 's', jit: 0 });
    b.add(K.box(0.05, 0.4, 0.05), { p: [GW - 0.35, GH + 0.25, ZF + 0.62], c: FER, jit: 0 });
    lanterne(b, GW - 0.35, GH - 0.15, ZF + 0.62, dor);
    lampe(GW - 0.35, GH - 0.2, ZF + 0.3, CHAUD, 2.6, 0.9);
    if (L >= 2) {
      const ye = GH + 1.45;
      for (const sd of [1, -1]) b.add(K.box(0.04, 0.5, 0.04), { p: [sd * 0.9, GH + 0.95, ZF + 0.62], c: FER, jit: 0 });
      b.add(K.box(2.3, 0.82, 0.1), { p: [0, ye, ZF + 0.62], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(2.42, 0.1, 0.13), { p: [0, ye + 0.43, ZF + 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.box(2.42, 0.1, 0.13), { p: [0, ye - 0.43, ZF + 0.62], c: dor ? OR : BOISD, ch: dor ? 's' : 'm', jit: 0 });
      const S = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5,
          r = i % 2 ? 0.13 : 0.32;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      b.add(K.prism(S, 0.05), { p: [0, ye, ZF + 0.68], r: [PI / 2, 0, 0], s: [1, 1, -1], c: dor ? OR : 0xffe08a, c2: ORL, ch: dor ? 's' : 'g', jit: 0 });
      for (const sd of [1, -1]) b.add(K.oct(0.07), { p: [sd * 0.75, ye, ZF + 0.69], c: CR, ch: 'g', jit: 0 });
    }
    for (const sd of [1, -1]) {
      cerc(sd * (GW + 0.55), ZF + 0.2, 0.5);
      cerc(sd * (GW + 1.0), ZF + 0.25, 0.45);
    }

    const deux = L >= 5,
      G1 = galerie([0, ZF + 0.3], [0, ZJ], GW, GH, 1, false),
      SA = salle(deux),
      U2 = [Math.sin(PH2), Math.cos(PH2)],
      A2 = [U2[0] * RC * Math.cos(BE), ZC + U2[1] * RC * Math.cos(BE)],
      B2 = [A2[0] + U2[0] * LG2, A2[1] + U2[1] * LG2],
      P2 = (t, v) => [A2[0] + U2[0] * t - U2[1] * v, A2[1] + U2[1] * t + U2[0] * v],
      G2 = deux ? galerie(A2, B2, GW2, GH2, 7, true) : { T: [], S: [] },
      ZE = L >= 2 ? [ZF + 0.05, 0.85, -0.35, -1.55] : [ZF + 0.05, 0.25, -1.55];
    lampe(0, 1.9, ZF + 1.2, [1, 0.96, 0.88], 4.8, 1.25);
    ZE.forEach((z, i) => {
      if (L >= 2 || i === 1) lampe(i % 2 ? GW - 0.45 : -GW + 0.45, GH - 0.6, z, CHAUD, 2.7, 1.0);
    });
    const VE = [
      [1, 1.3, 1.5],
      [-1, 0.65, 1.9],
      [1, -0.9, 1.1],
      [-1, -1.3, 2.3],
      [1, 0.2, 2.5],
      [-1, 1.6, 0.8]
    ].slice(0, L >= 3 ? 6 : L >= 2 ? 4 : 2);
    for (const v of VE) lampe(v[0] * (GW - 0.2), v[2], v[1], BLEU, 1.7, 0.75 + (L >= 5 ? 0.25 : 0));
    const ZG = ZC - RC + 0.35;
    lampe(0, 1.7, ZG + 0.4, [0.62, 0.88, 1], 4.4, 1.55 + 0.08 * L);
    for (const a of [0.95, -2.05]) lampe(Math.sin(a) * (RC - 0.62), GH2 - 0.4, ZC + Math.cos(a) * (RC - 0.62), CHAUD, 2.6, 0.85);
    if (dor) lampe(0, 3.4, ZC, [1, 0.92, 0.75], 4.6, 1.0);
    if (deux) {
      {
        const q = P2(LG2 - 0.6, 0),
          r = P2(0.4, 0);
        lampe(q[0], 1.4, q[1], [0.62, 0.88, 1], 3.4, 1.6);
        lampe(r[0], 2.1, r[1], CHAUD, 2.2, 0.7);
      }
    }
    {
      const PAROI = [0.44, 0.38, 0.46],
        SOL = [0.42, 0.34, 0.26];
      for (const t of G1.T.concat(SA.T, G2.T)) d.add(forme([t]), { c: lumiere(milieu(t), PAROI, LU), ch: 'g', jit: 0.08 });
      for (const t of G1.S.concat(SA.S, G2.S)) d.add(forme([t.map(q => [q[0], YS, q[2]])]), { c: lumiere(milieu(t), SOL, LU), ch: 'g', jit: 0.05 });
    }
    for (const z of ZE) {
      for (const sd of [1, -1]) {
        poutre(d, [sd * (GW - 0.12), 0, z], [sd * (GW - 0.18), GH - 0.18, z], 0.24, { c: BOISD, c2: BOIS });
        d.add(K.box(0.3, 0.12, 0.3), { p: [sd * (GW - 0.15), 0.06, z], c: BOISD, jit: 0.05 });
        if (dor) d.add(K.box(0.28, 0.1, 0.28), { p: [sd * (GW - 0.18), GH - 0.42, z], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
      d.add(K.box(2 * GW + 0.1, 0.28, 0.3), { p: [0, GH - 0.18, z], c: BOISD, c2: BOIS, jit: 0.06 });
      d.add(K.box(2 * GW - 0.4, 0.08, 0.5), { p: [0, GH - 0.01, z], c: BOIS, jit: 0.06 });
    }
    for (let i = 0; i < ZE.length - 1; i++)
      for (const x of [-0.85, -0.3, 0.3, 0.85]) d.add(K.box(0.36, 0.05, ZE[i] - ZE[i + 1] + 0.3), { p: [x, GH + 0.02, (ZE[i] + ZE[i + 1]) / 2], c: BOISD, c2: BOIS, jit: 0.1 });
    ZE.forEach((z, i) => {
      if (L >= 2 || i === 1) {
        const x = i % 2 ? GW - 0.45 : -GW + 0.45;
        d.add(K.box(0.03, 0.3, 0.03), { p: [x, GH - 0.45, z], c: FER, jit: 0 });
        lanterne(d, x, GH - 0.85, z, dor);
      }
    });
    VE.forEach((v, i) => {
      cristaux(d, [v[0] * (GW + 0.08), v[2], v[1]], v[0] > 0 ? -PI / 2 : PI / 2, 1.2, 3 + (L >= 5 ? 2 : 0), 0.85 + (L >= 5 ? 0.3 : 0), 10 + i);
      for (let k = 0; k < 3; k++)
        d.add(K.ico(0.06, 0), { p: [v[0] * (GW + 0.02), v[2] + 0.3 * bruit(i, k, 61), v[1] + 0.4 * bruit(k, i, 62)], c: dor ? OR : ORD, c2: OR, ch: 's', jit: 0 });
    });
    for (const a of [0.95, -0.95, 2.05, -2.05]) {
      if (deux && Math.abs(a + 2 * PI - PH2) < BE + 0.3) continue;
      const x = Math.sin(a) * (RC - 0.3),
        z = ZC + Math.cos(a) * (RC - 0.3);
      poutre(d, [x, 0, z], [x * 0.96, GH2 + 0.2, ZC + (z - ZC) * 0.96], 0.24, { c: BOISD, c2: BOIS });
      d.add(K.box(0.9, 0.22, 0.3), { p: [x * 0.95, GH2 + 0.3, ZC + (z - ZC) * 0.95], r: [0, a + PI / 2, 0], c: BOISD, c2: BOIS, jit: 0.06 });
      cerc(x, z, 0.3);
    }
    for (const a of [0.95, -2.05]) {
      const x = Math.sin(a) * (RC - 0.62),
        z = ZC + Math.cos(a) * (RC - 0.62);
      d.add(K.box(0.03, 0.3, 0.03), { p: [x, GH2 + 0.05, z], c: FER, jit: 0 });
      lanterne(d, x, GH2 - 0.35, z, dor);
    }
    {
      const s = 0.9 + 0.08 * L,
        n = 5 + L;
      d.add(K.rock(0.85, 91, 1, 0.25), { p: [0, 0.45, ZG - 0.15], s: [1.5, 1.0, 0.8], c: ROCD, c2: ROC, jit: 0.08 });
      d.add(K.rock(0.7, 92, 1, 0.25), { p: [0, 1.7, ZG - 0.45], s: [1.6, 1.4, 0.6], c: ROCD, c2: ROC, jit: 0.08 });
      cristaux(d, [0, 0.8, ZG], 0, 0.55, n, 1.5 * s, 30, { sort: 0.55 });
      cristaux(d, [0, 1.9, ZG - 0.2], 0, 1.05, 3 + (L >> 1), 1.25 * s, 34, { sort: 0.5 });
      cristaux(d, [-0.85, 1.4, ZG - 0.25], 0.5, 0.95, 3, s, 31, { sort: 0.5 });
      cristaux(d, [0.9, 1.7, ZG - 0.3], -0.4, 1.0, 3, s, 32, { sort: 0.5 });
      if (L >= 3) cristaux(d, [0.1, 2.85, ZG - 0.15], 0, 1.85, 3, 0.9 * s, 33);
      for (let k = 0; k < 3 + Math.ceil(L / 2); k++) {
        const sd = k % 2 ? 1 : -1,
          a0 = PI + sd * (0.32 + 0.09 * k),
          y0 = 0.45 + ((k * 7) % 5) * 0.4;
        for (let j = 0; j < 5; j++) {
          const aa = a0 + sd * j * 0.07 + 0.03 * bruit(j, k, 65),
            y = y0 + j * 0.16 + 0.1 * (j % 2),
            dd = RC * (1.02 + 0.02 * bruit(k, j, 66));
          d.add(K.ico(0.035 + 0.02 * ((j + k) % 3), 0), {
            p: [Math.sin(aa) * dd, y, ZC + Math.cos(aa) * dd],
            r: [j, k, 0],
            s: [1.4, 0.8, 1],
            c: ORD,
            c2: OR,
            ch: 's',
            jit: 0
          });
        }
      }
      for (let k = 0; k < Math.min(6, L + 1); k++) {
        const a = PI + (k % 2 ? 1 : -1) * (0.45 + 0.2 * k),
          y = 0.4 + 0.45 * ((k * 3) % 5);
        cristaux(d, [Math.sin(a) * RC * 0.95, y, ZC + Math.cos(a) * RC * 0.95], a + PI, 1.15, 3, 0.7 + 0.05 * L, 70 + k);
      }
      cerc(0, ZG + 0.1, 0.8);
    }
    {
      const at = (a, r) => [Math.sin(a) * r, ZC + Math.cos(a) * r];
      for (const q of [at(1.82, 2.2), at(1.62, 2.25)]) {
        d.add(K.cyl(0.32, 0.29, 0.8, 9), { p: [q[0], YS + 0.4, q[1]], c: BOISD, c2: BOIS, jit: 0.06 });
        for (const y of [0.15, 0.65]) d.add(K.torus(0.32, 0.022, 3, 10), { p: [q[0], YS + y, q[1]], r: [PI / 2, 0, 0], c: FER, jit: 0 });
        cerc(q[0], q[1], 0.38);
      }
      if (L >= 2) {
        const q = at(1.3, 2.48),
          ry = 1.3 + PI / 2;
        d.group({ p: [q[0], 0, q[1]], r: [0, ry, 0] }, g => {
          g.add(K.box(1.5, 0.14, 0.1), { p: [0, 1.75, 0], c: BOISD, c2: BOIS, jit: 0.06 });
          for (const sd of [1, -1]) g.add(K.box(0.1, 1.8, 0.1), { p: [sd * 0.7, 0.9, 0.02], c: BOISD, jit: 0.06 });
          for (const x of [-0.45, 0, 0.45]) {
            g.add(K.box(0.05, 1.1, 0.05), { p: [x, 1.2, -0.1], c: BOIS, c2: BOISL, jit: 0.05 });
            if (x) g.add(K.box(0.6, 0.07, 0.07), { p: [x, 1.72, -0.1], r: [0, 0, 0.15], c: FER, c2: FERL, ch: 's', jit: 0 });
            else g.add(K.box(0.26, 0.32, 0.04), { p: [x, 0.62, -0.1], c: FER, c2: FERL, ch: 's', jit: 0 });
          }
        });
        const e = at(-2.45, 2.55);
        d.group({ p: [e[0], 0, e[1]], r: [0, -2.45 + PI, 0] }, g =>
          g.group({ p: [0, 0, 0], r: [-0.22, 0, 0] }, g => {
            for (const sd of [1, -1]) g.add(K.box(0.07, 3.0, 0.07), { p: [sd * 0.24, 1.5, 0], c: BOIS, jit: 0.05 });
            for (let i = 0; i < 7; i++) g.add(K.box(0.5, 0.05, 0.06), { p: [0, 0.35 + i * 0.4, 0], c: BOISL, jit: 0.05 });
          })
        );
      }
    }
    if (dor) {
      d.add(K.cyl(0.02, 0.02, 1.0, 4), { p: [0, 4.1, ZC], c: OR, ch: 's', jit: 0 });
      d.add(K.torus(0.72, 0.045, 4, 18), { p: [0, 3.55, ZC], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      d.add(K.torus(0.4, 0.035, 4, 12), { p: [0, 3.35, ZC], r: [PI / 2, 0, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++) poutre(d, [0, 3.62, ZC], [Math.sin((i * PI) / 2) * 0.72, 3.55, ZC + Math.cos((i * PI) / 2) * 0.72], 0.03, { c: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 10; i++) {
        const a = (i * 2 * PI) / 10,
          r = i % 2 ? 0.4 : 0.72;
        d.add(K.oct(0.08), { p: [Math.sin(a) * r, 3.2 - (i % 2) * 0.12, ZC + Math.cos(a) * r], s: [1, 2.6, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
        if (!(i % 2)) d.add(K.cone(0.04, 0.12, 4), { p: [Math.sin(a) * r, 3.68, ZC + Math.cos(a) * r], c: FLAMME, c2: 0xfff0c0, ch: 'g', jit: 0 });
      }
      d.add(K.oct(0.16), { p: [0, 3.0, ZC], s: [1, 2, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
    }
    if (deux) {
      for (const t of [0.35, 1.75]) {
        const p = [P2(t, -(GW2 - 0.14)), P2(t, GW2 - 0.14)];
        for (const q of p) poutre(d, [q[0], 0, q[1]], [q[0], GH2 - 0.16, q[1]], 0.22, { c: BOISD, c2: BOIS });
        poutre(d, [p[0][0], GH2 - 0.16, p[0][1]], [p[1][0], GH2 - 0.16, p[1][1]], 0.27, { c: BOISD, c2: BOIS });
        if (dor) for (const q of p) d.add(K.box(0.26, 0.1, 0.26), { p: [q[0], GH2 - 0.42, q[1]], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
      const ya = Math.atan2(-U2[0], -U2[1]),
        q0 = P2(LG2 - 0.3, 0),
        q1 = P2(LG2 - 0.5, -0.6),
        q2 = P2(LG2 - 0.6, 0.7);
      cristaux(d, [q0[0], 0.2, q0[1]], ya, 0.7, 7, 3.4, 40);
      cristaux(d, [q1[0], 2.0, q1[1]], ya + 0.6, 1.9, 4, 2.0, 41);
      cristaux(d, [q2[0], 0.1, q2[1]], ya - 0.7, 0.7, 5, 2.2, 42);
      for (const sd of [1, -1]) {
        const a = P2(0.1, sd * (GW2 + 0.3)),
          e = P2(LG2 + 0.1, sd * (GW2 + 0.3));
        chaine(a[0], a[1], e[0], e[1], 0.6);
      }
      {
        const a = P2(LG2 + 0.3, -(GW2 + 0.3)),
          e = P2(LG2 + 0.3, GW2 + 0.3),
          c = P2(LG2 - 0.55, 0);
        chaine(a[0], a[1], e[0], e[1], 0.6);
        cerc(c[0], c[1], 0.75);
      }
    }
    for (const sd of [1, -1]) chaine(sd * (GW + 0.3), ZF + 0.25, sd * (GW + 0.3), ZJ - 0.1, 0.6);
    for (let a = AL + 0.2; a < 2 * PI - AL - 0.19; a += 0.18) {
      if (deux && Math.abs(a - PH2) < BE + 0.2) continue;
      cerc(Math.sin(a) * (RC + 0.3), ZC + Math.cos(a) * (RC + 0.3), 0.6);
    }

    const zr = L >= 3 ? ZG + 1.2 : ZF - 0.8;
    voie(d, 0, zr, 0, ZF + 0.3, dor);
    voie(b, 0, ZF + 0.3, 0, ZH - 0.15, dor);
    if (L >= 3) {
      wagonnet(d, 0, ZC - 0.45, 0, { plein: 'cristaux', dor, sd: 5 });
      cerc(0, ZC - 0.45, 0.85);
      d.add(K.box(1.0, 0.35, 0.18), { p: [0, 0.3, ZC - 1.3], c: BOISD, jit: 0.05 });
    }
    wagonnet(b, 0, ZW, 0, { dor });
    cerc(0, ZW, 0.85);
    for (const sd of [1, -1]) {
      b.add(K.box(0.16, 1.0, 0.16), { p: [sd * 0.45, 0.5, ZH], c: BOISD, c2: BOIS, jit: 0.05 });
      poutre(b, [sd * 0.45, 0, ZH - 0.7], [sd * 0.45, 0.75, ZH], 0.12, { c: BOISD, c2: BOIS });
    }
    b.add(K.box(1.2, 0.26, 0.24), { p: [0, 0.62, ZH], c: 0x8a2a22, c2: 0xb04030, jit: 0.04 });
    b.add(K.box(1.0, 0.56, 0.06), { p: [0, 1.22, ZH + 0.02], c: dor ? ORD : BOISD, c2: dor ? OR : BOIS, ch: dor ? 's' : 'm', jit: 0 });
    cerc(0, ZH, 0.5);

    b.add(K.box(0.8, 0.7, 0.8), { p: [-3.55, 0.35, 3.0], r: [0, 0.2, 0], c: BOISD, c2: BOIS, jit: 0.08 });
    b.add(K.box(0.6, 0.55, 0.6), { p: [-3.5, 0.98, 3.05], r: [0, -0.3, 0], c: BOIS, c2: BOISL, jit: 0.08 });
    b.add(K.cyl(0.33, 0.3, 0.85, 9), { p: [-2.75, 0.43, 3.05], c: BOISD, c2: BOIS, jit: 0.06 });
    for (const y of [0.15, 0.7]) b.add(K.torus(0.33, 0.025, 3, 10), { p: [-2.75, y, 3.05], r: [PI / 2, 0, 0], c: FER, jit: 0 });
    cerc(-3.55, 3.0, 0.55);
    cerc(-2.75, 3.05, 0.4);
    poutre(b, [2.95, 0, 2.95], [3.05, 1.5, 2.45], 0.05, { c: BOISD, c2: BOIS });
    b.add(K.box(0.5, 0.08, 0.06), { p: [3.06, 1.45, 2.5], r: [0, 0, 0.3], c: FER, c2: FERL, ch: 's', jit: 0 });
    poutre(b, [3.35, 0, 2.95], [3.4, 1.4, 2.45], 0.05, { c: BOISD, c2: BOIS });
    b.add(K.box(0.24, 0.3, 0.04), { p: [3.35, 0.15, 2.95], r: [-0.3, 0, 0], c: FER, c2: FERL, ch: 's', jit: 0 });
    if (L < 4) {
      for (let k = 0; k < 6; k++) b.add(K.box(0.2, 0.2, 2.0), { p: [3.7 + (k % 3) * 0.22, 0.1 + Math.floor(k / 3) * 0.2, 4.4], r: [0, 0.05 * bruit(k, 1, 71), 0], c: BOISD, c2: BOIS, jit: 0.08 });
      cerc(3.9, 4.0, 0.45);
      cerc(3.9, 4.8, 0.45);
    }

    const YT = Math.max(sol(-1.4, ZC - 1.4), sol(1.4, ZC - 1.4), sol(-1.4, ZC + 1.4), sol(1.4, ZC + 1.4), sol(0, ZC)) + 0.15,
      YM = YT + 5.6,
      ZM = ZC + 0.15;
    if (L >= 2) {
      b.add(K.box(3.3, 2.2, 3.3), { p: [0, YT - 1.25, ZC], c: ROCD, c2: 0x8a8399, jit: 0.06 });
      b.add(K.box(3.5, 0.22, 3.5), { p: [0, YT - 0.05, ZC], c: BOISD, c2: BOIS, jit: 0.08 });
      const J = [
        [1.3, 1.3],
        [-1.3, 1.3],
        [-1.3, -1.3],
        [1.3, -1.3]
      ];
      const jam = (q, t) => [q[0] * (1 - 0.62 * t), YT + 5.0 * t, ZC + q[1] * (1 - 0.62 * t)];
      for (const q of J) poutre(b, jam(q, 0), jam(q, 1), 0.24, { c: BOISD, c2: BOIS });
      for (const t of [0.34, 0.68, 1]) for (let i = 0; i < 4; i++) poutre(b, jam(J[i], t), jam(J[(i + 1) % 4], t), 0.16, { c: BOISD, c2: BOIS });
      if (dor) for (const t of [0, 0.34, 0.68, 1]) for (const q of J) b.add(K.box(0.34, 0.24, 0.34), { p: jam(q, t), c: ORD, c2: OR, ch: 's', jit: 0 });
      for (let i = 0; i < 4; i++) {
        poutre(b, jam(J[i], 0.02), jam(J[(i + 1) % 4], 0.34), 0.1, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[(i + 1) % 4], 0.02), jam(J[i], 0.34), 0.1, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[i], 0.34), jam(J[(i + 1) % 4], 0.68), 0.09, { c: BOIS, c2: BOISL });
        poutre(b, jam(J[(i + 1) % 4], 0.34), jam(J[i], 0.68), 0.09, { c: BOIS, c2: BOISL });
      }
      b.add(K.box(1.5, 0.14, 1.5), { p: [0, YT + 5.07, ZC], c: BOISD, c2: BOIS, jit: 0.06 });
      for (const sd of [1, -1]) {
        b.add(K.box(0.14, 0.5, 0.7), { p: [sd * 0.24, YT + 5.35, ZM], c: BOISD, c2: BOIS, jit: 0.05 });
        b.add(K.box(0.05, 0.5, 1.5), { p: [sd * 0.75, YT + 5.4, ZC], c: BOIS, jit: 0.05 });
      }
      for (const sd of [1, -1]) {
        const zf = ZC + 3.8;
        poutre(b, [sd * 0.4, YT + 4.9, ZC + 0.5], [sd * 0.55, sol(sd * 0.55, zf) - 0.1, zf], 0.2, { c: BOISD, c2: BOIS });
      }
      const cm = dor ? ORD : FER,
        cm2 = dor ? OR : FERL;
      mo.add(K.torus(0.72, 0.06, 4, 20), { p: [0, YM, ZM], r: [0, PI / 2, 0], c: cm, c2: cm2, ch: 's', jit: 0 });
      mo.add(K.torus(0.62, 0.03, 3, 18), { p: [0, YM, ZM], r: [0, PI / 2, 0], c: cm, c2: cm2, ch: 's', jit: 0 });
      for (let i = 0; i < 6; i++) poutre(mo, [0, YM, ZM], [0, YM + Math.cos((i * PI) / 3) * 0.66, ZM + Math.sin((i * PI) / 3) * 0.66], 0.05, { c: cm, c2: cm2, ch: 's', jit: 0 });
      mo.add(K.cyl(0.12, 0.12, 0.3, 8), { p: [0, YM, ZM], r: [0, 0, PI / 2], c: cm2, ch: 's', jit: 0 });
      poutre(b, [0, YM - 0.05, ZM - 0.7], [0, YT + 0.1, ZM - 0.7], 0.035, { c: 0x2a2a30, jit: 0 });
      const zt = ZC + 3.1,
        yt = sol(1.3, zt);
      if (L < 4) {
        b.group({ p: [1.3, yt, zt], r: [0, 0, 0] }, g => {
          for (const sd of [1, -1]) {
            poutre(g, [sd * 0.6, -0.2, -0.4], [sd * 0.6, 0.95, 0], 0.12, { c: BOISD, c2: BOIS });
            poutre(g, [sd * 0.6, -0.2, 0.4], [sd * 0.6, 0.95, 0], 0.12, { c: BOISD, c2: BOIS });
          }
          g.add(K.cyl(0.3, 0.3, 1.05, 10), { p: [0, 0.9, 0], r: [0, 0, PI / 2], c: BOIS, c2: BOISL, jit: 0.05 });
          g.add(K.cyl(0.31, 0.31, 0.7, 10), { p: [0, 0.9, 0], r: [0, 0, PI / 2], c: 0x3a3a42, jit: 0.03 });
          g.add(K.torus(0.42, 0.04, 3, 10), { p: [0.72, 0.9, 0], r: [0, PI / 2, 0], c: FER, ch: 's', jit: 0 });
          poutre(g, [0.72, 0.9, 0], [0.72, 1.3, 0.1], 0.05, { c: FER, jit: 0 });
        });
        poutre(b, [1.3, yt + 1.2, zt], [0, YM + 0.6, ZM + 0.25], 0.035, { c: 0x2a2a30, jit: 0 });
      }
      haut = Math.max(haut, YM + 0.8);
    }

    if (L >= 2)
      for (const sd of [1, -1]) {
        const x = sd * 1.75,
          z = 7.5;
        b.add(K.cyl(0.07, 0.09, 2.6, 6), { p: [x, 1.3, z], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
        b.add(K.cyl(0.18, 0.22, 0.14, 6), { p: [x, 0.07, z], c: dor ? ORD : FER, ch: 's', jit: 0 });
        b.add(K.box(0.5, 0.04, 0.04), { p: [x - sd * 0.2, 2.6, z], c: dor ? OR : FER, ch: 's', jit: 0 });
        b.add(K.box(0.03, 0.18, 0.03), { p: [x - sd * 0.42, 2.5, z], c: FER, jit: 0 });
        lanterne(b, x - sd * 0.42, 2.22, z, dor);
        cerc(x, z, 0.2);
      }

    if (L >= 3) {
      b.add(K.cyl(1.15, 1.15, 0.12, 20), { p: [0, YS + 0.0, ZT], c: 0x3c3a40, c2: 0x55525c, jit: 0.03 });
      b.add(K.torus(1.12, 0.05, 3, 24), { p: [0, YS + 0.06, ZT], r: [PI / 2, 0, 0], c: dor ? OR : FERL, ch: 's', jit: 0 });
      b.add(K.cyl(0.18, 0.18, 0.06, 8), { p: [0, YS + 0.09, ZT], c: dor ? OR : FERL, ch: 's', jit: 0 });
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4;
        b.add(K.box(0.05, 0.02, 1.0), { p: [Math.sin(a) * 0.62, YS + 0.07, ZT + Math.cos(a) * 0.62], r: [0, a, 0], c: BOISD, jit: 0 });
      }
      for (const sd of [1, -1]) b.add(K.box(0.07, 0.07, 2.2), { p: [sd * 0.4, YS + 0.1, ZT], r: [0, 0.6, 0], c: dor ? ORD : FER, c2: dor ? OR : FERL, ch: 's', jit: 0 });
      voie(b, -1.2, ZT, -5.0, ZT, dor);
      wagonnet(b, -2.35, ZT, PI / 2, { plein: 'cristaux', dor, sd: 2 });
      wagonnet(b, -3.85, ZT, PI / 2, { plein: 'or', dor });
      for (const sd of [1, -1]) b.add(K.box(0.16, 0.9, 0.16), { p: [-5.15, 0.45, ZT + sd * 0.45], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(0.24, 0.26, 1.2), { p: [-5.15, 0.6, ZT], c: 0x8a2a22, c2: 0xb04030, jit: 0.04 });
      cerc(-2.35, ZT, 0.85);
      cerc(-3.85, ZT, 0.85);
      cerc(-5.15, ZT, 0.5);
    }

    if (L >= 4) {
      const x0 = 2.65,
        x1 = 5.75,
        z0 = 2.55,
        z1 = 5.0,
        hm = 3.0,
        xm = (x0 + x1) / 2,
        zm = (z0 + z1) / 2;
      b.add(K.box(x1 - x0, hm, z1 - z0), { p: [xm, hm / 2, zm], c: BRIQ, c2: BRIQL, jit: 0.05 });
      b.add(K.box(x1 - x0 + 0.2, 0.4, z1 - z0 + 0.2), { p: [xm, 0.2, zm], c: 0x6f655c, jit: 0.04 });
      for (let k = 1; k < 6; k++) b.add(K.box(x1 - x0 + 0.04, 0.03, z1 - z0 + 0.04), { p: [xm, k * 0.5, zm], c: 0x7c3a2c, jit: 0 });
      b.add(K.box(x1 - x0 + 0.5, 1.3, z1 - z0 + 0.5, 0.04, 1), { p: [xm, hm + 0.65, zm], c: ARDO, c2: ARDOL, jit: 0.05 });
      b.add(K.box(x1 - x0 + 0.6, 0.12, 0.12), { p: [xm, hm + 1.3, zm], c: dor ? OR : FER, ch: 's', jit: 0 });
      const fen = (p, ry) =>
        b.group({ p, r: [0, ry, 0] }, g => {
          g.add(K.box(0.7, 1.0, 0.06), { p: [0, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          g.add(K.cyl(0.35, 0.35, 0.06, 10, { arc: PI, a0: -PI / 2 }), { p: [0, 0.5, 0], r: [PI / 2, 0, 0], c: VITRE, c2: 0xfff0c8, ch: 'g', jit: 0 });
          g.add(K.box(0.05, 1.3, 0.09), { p: [0, 0.15, 0.01], c: BRIQ, jit: 0 });
          g.add(K.box(0.7, 0.05, 0.09), { p: [0, 0.1, 0.01], c: BRIQ, jit: 0 });
          g.add(K.box(0.95, 0.12, 0.14), { p: [0, -0.56, 0.03], c: 0xcfc6b5, jit: 0 });
        });
      fen([xm - 0.8, 1.7, z1 + 0.02], 0);
      fen([xm + 0.8, 1.7, z1 + 0.02], 0);
      fen([x0 - 0.02, 1.7, zm + 0.6], -PI / 2);
      b.add(K.box(0.08, 1.9, 0.9), { p: [x0 - 0.03, 0.95, zm - 0.55], c: BOISD, c2: BOIS, jit: 0.05 });
      b.add(K.box(0.12, 0.14, 1.1), { p: [x0 - 0.05, 1.96, zm - 0.55], c: 0xcfc6b5, jit: 0 });
      b.add(K.cyl(0.22, 0.22, 0.12, 10), { p: [x0 + 0.5, hm + 0.9, z0 + 0.6], r: [0, 0, PI / 2], c: FER, c2: FERL, ch: 's', jit: 0 });
      poutre(b, [x0 + 0.5, hm + 1.1, z0 + 0.6], [0, YM + 0.6, ZM + 0.25], 0.035, { c: 0x2a2a30, jit: 0 });
      const yv = 1.55,
        xv = xm + 0.15,
        zv = z1 + 0.22,
        cv = dor ? ORD : FER,
        cv2 = dor ? OR : FERL;
      vo.add(K.torus(1.0, 0.09, 4, 22), { p: [xv, yv, zv], c: cv, c2: cv2, ch: 's', jit: 0 });
      for (let i = 0; i < 6; i++) poutre(vo, [xv, yv, zv], [xv + Math.cos((i * PI) / 3) * 0.95, yv + Math.sin((i * PI) / 3) * 0.95, zv], 0.07, { c: cv, c2: cv2, ch: 's', jit: 0 });
      vo.add(K.cyl(0.16, 0.16, 0.24, 8), { p: [xv, yv, zv], r: [PI / 2, 0, 0], c: cv2, ch: 's', jit: 0 });
      b.add(K.box(0.3, yv, 0.2), { p: [xv, yv / 2, zv - 0.1], c: 0x6f655c, jit: 0.04 });
      const xc = 5.15,
        zc = 3.05,
        hc = 11.2;
      b.add(K.box(1.0, hc, 1.0, 0.62, 0.62), { p: [xc, hc / 2, zc], c: BRIQ, c2: BRIQL, jit: 0.04 });
      b.add(K.box(0.86, 0.3, 0.86), { p: [xc, hc - 0.1, zc], c: dor ? OR : 0x5c2a22, ch: dor ? 's' : 'm', jit: 0 });
      for (const y of [3.4, 7.2]) b.add(K.box(0.94 - y * 0.034, 0.12, 0.94 - y * 0.034), { p: [xc, y, zc], c: 0x6a3024, jit: 0 });
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1,
          r = 0.12 + i * 0.1;
        fu.add(K.ico(0.3 + i * 0.1, 0), { p: [xc + Math.sin(a) * r, hc + 0.35 + i * 0.7, zc + Math.cos(a) * r], r: [i, i * 2, 0], c: K.mix(0x8a8790, 0xe8e6ee, i / 6), jit: 0.05 });
      }
      chaine(x0, z0 + 0.2, x0, z1, 0.45);
      chaine(x0, z1, x1, z1, 0.45);
      cerc(xv, zv, 0.5);
      cerc(xm, zm, 1.2);
      cerc(x1 - 0.6, zm, 1.0);
      haut = Math.max(haut, hc + 0.3);
    }

    {
      const P = [
        [-3.3, 0.6, 0, 3.6],
        [4.6, -3.6, 1, 3.2],
        [-5.2, -2.6, 2, 3.0],
        [2.5, 0.9, 3, 2.6],
        [-2.2, -6.6, 4, 2.4],
        [5.3, -0.9, 5, 2.0],
        [0.6, -1.0, 6, 1.6],
        [2.4, -6.8, 7, 1.6]
      ];
      const n = L >= 5 ? 8 : L >= 3 ? 4 : 2;
      for (const q of P.slice(0, n)) {
        const y = sol(q[0], q[1]) - 0.3,
          ya = Math.atan2(q[0], q[1] - BZC),
          g = L >= 5 ? q[3] : 1.0;
        cristaux(b, [q[0], y, q[1]], ya, 0.5, g > 2 ? 5 : 3, g, 50 + q[2], { sort: L >= 5 ? 0.75 : 0.4, c: dor && q[2] % 3 === 0 ? ORD : 0, c2: dor && q[2] % 3 === 0 ? ORL : 0 });
        haut = Math.max(haut, y + 1.0 * g * 0.13 * 3.1 * 1.75 + 0.2);
      }
      for (const q of [
        [-3.6, 1.6],
        [3.9, 2.6],
        [-2.6, 4.2]
      ].slice(0, L >= 4 ? 3 : 1))
        cristaux(b, [q[0], q[1], ZF + 0.15], 0, 1.35, 3, 0.8, 60 + q[1]);
      if (dor)
        for (const q of [
          [[-4.2, 0.6], [-3.4, 2.2], [-2.6, 3.0], [-2.5, 4.6]],
          [[4.2, 0.5], [3.6, 1.7], [2.8, 3.4], [3.0, 4.4]]
        ])
          b.add(K.tube(q.map(p => [p[0], p[1], ZF + 0.3]), [0.06, 0.05, 0.05, 0.03], 4), { c: ORD, c2: OR, ch: 's', jit: 0 });
    }

    if (dor && L >= 2) {
      const S = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 5,
          r = i % 2 ? 0.42 : 1.1;
        S.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      const ys = YM + 2.0;
      b.add(K.cyl(0.05, 0.05, 1.2, 5), { p: [0, YM + 0.95, ZC - 0.35], c: OR, ch: 's', jit: 0 });
      et.add(K.prism(S, 0.2), { p: [0, ys, ZC - 0.35 - 0.1], r: [PI / 2, 0, 0], s: [1, 1, -1], c: ORD, c2: ORL, ch: 's', jit: 0 });
      et.add(K.prism(S, 0.2), { p: [-0.1, ys, ZC - 0.35], r: [PI / 2, 0, PI / 2], s: [1, 1, -1], c: ORD, c2: ORL, ch: 's', jit: 0 });
      et.add(K.oct(0.28), { p: [0, ys, ZC - 0.35], s: [1, 1, 1.6], c: 0xfff6d0, ch: 'g', jit: 0 });
      haut = Math.max(haut, ys + 1.15);
    }

    const marche = [
      [-4.0, 4.0, ZF - 0.3, 7.9, YS, YS],
      [-RC - 0.2, RC + 0.2, ZC - RC - 0.2, ZF, YS, YS]
    ];
    if (deux) marche.push([-5.4, -2.2, -4.9, -1.4, YS, YS]);
    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' }
    ];
    if (L >= 2) parts.push({ name: 'molette', b: mo, parent: 'body', pivot: [0, YM, ZM], anim: [{ k: 'rot', axis: 'x', spin: true, sp: L >= 4 ? 1.4 : 0.7 }] });
    if (L >= 4) {
      parts.push({ name: 'volant', b: vo, parent: 'body', pivot: [4.35, 1.55, 5.22], anim: [{ k: 'rot', axis: 'z', spin: true, sp: -1.6 }] });
      parts.push({
        name: 'fumee',
        b: fu,
        parent: 'body',
        pivot: [5.15, 11.2, 3.05],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.35 },
          { k: 'scl', axis: 'y', amp: 0.08, sp: 0.9 }
        ]
      });
    }
    if (dor) parts.push({ name: 'etoile', b: et, parent: 'body', pivot: [0, YM + 2.0, ZC - 0.35], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.8 }] });
    return {
      parts,
      bake: { ground: 0.12, groundH: 0.6 },
      col,
      marche,
      porte: [0, 8.3],
      lab: [0, haut + 1.3, L >= 2 ? ZC : -1.5],
      wagon: [0, YS - 0.02, ZW],
      plaque: [0, 1.22, ZH + 0.06, 0],
      filon: [0, 1.9, ZG + 0.35],
      voir: [
        {
          k: 'wagon',
          a: [
            [1.3, ZW],
            [-1.3, ZW]
          ],
          r: 1.25
        },
        {
          k: 'filon',
          a: [
            [1.25, ZG + 1.25],
            [-1.25, ZG + 1.25],
            [0, ZG + 1.7]
          ],
          r: 1.3
        }
      ],
      haut,
      rad: 8.5
    };
  };
  MODELS['vil.mine'] = mine;

  MODELS['mine.charge'] = ctx => {
    const n = Math.max(0, Math.min(6, Math.round(+ctx.n || 0))),
      b = K.make(731);
    if (n) {
      const y = 0.56 + n * 0.08;
      b.add(K.box(0.86, y - 0.54, 1.26), { p: [0, (y + 0.54) / 2, 0], c: ORD, c2: 0xe0aa3a, jit: 0.04 });
      b.add(K.ico(0.5, 1), { p: [0, y, 0], s: [0.84, 0.12 + n * 0.035, 1.22], c: ORD, c2: OR, ch: 's', jit: 0.07 });
      for (let i = 0; i < 2 + n * 2; i++) {
        const a = i * 2.39,
          r = Math.sqrt((i + 0.5) / (2 + n * 2)),
          x = Math.sin(a) * r * 0.32,
          z = Math.cos(a) * r * 0.5,
          h = y + (0.06 + n * 0.03) * (1 - r * r);
        if (i % 3 === 0) b.add(K.oct(0.07), { p: [x, h + 0.05, z], r: [0.3 * i, i, 0], s: [1, 2.2, 1], c: CR, c2: CRL, ch: 'g', jit: 0 });
        else b.add(K.ico(0.06 + 0.02 * (i % 2), 0), { p: [x, h + 0.02, z], r: [i, i * 2, 0], c: ORD, c2: OR, ch: 's', jit: 0 });
      }
    }
    return { parts: [{ name: 'body', b }], bake: {}, n };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const PIERRE = 0xa9aab8,
    PIERRED = 0x80818f,
    BOIS = 0x9a5b2c,
    BOISL = 0xb87a40,
    BOISD = 0x6b3b1b,
    OR = 0xe3a92f,
    ORL = 0xffd25a,
    ORD = 0xa8741a,
    DORE = 0xe8760c,
    DOREL = 0xffa826,
    DORED = 0xa84c06;
  const coffre = (b, o) =>
    b.group({ p: o.p, s: o.s }, b => {
      const W = 1.12,
        H = 0.5,
        D = 0.7,
        R = D / 2,
        c1 = o.dore ? DORED : BOISD,
        cb = o.dore ? DORE : BOIS,
        cl = o.dore ? DOREL : BOISL,
        fer = o.dore ? 0xffc61a : OR,
        ferL = o.dore ? 0xfff0a0 : ORL;
      b.add(K.box(W + 0.06, 0.07, D + 0.06), { p: [0, 0.035, 0], c: c1 }); // le pied
      b.add(K.box(W, H - 0.07, D, 0.98, 0.98), { p: [0, 0.07 + (H - 0.07) / 2, 0], c: cb, c2: cl, jit: 0.04 }); // le corps
      b.add(K.cyl(R, R, W, 12, { arc: PI }), { p: [0, H, 0], r: [0, 0, PI / 2], c: cb, c2: cl, jit: 0.04 });
      b.add(K.cyl(R, R, W, 12, { arc: PI, open: true }), { p: [0, H, 0], r: [0, 0, PI / 2], c: cl, jit: 0 });
      for (const sx of [-1, 1]) {
        b.add(K.box(0.1, H - 0.07, D + 0.03), { p: [sx * 0.37, 0.07 + (H - 0.07) / 2, 0], c: fer, c2: ferL, ch: 's', jit: 0 });
        b.add(K.cyl(R + 0.02, R + 0.02, 0.1, 12, { arc: PI }), { p: [sx * 0.37, H, 0], r: [0, 0, PI / 2], c: fer, c2: ferL, ch: 's', jit: 0 });
      }
      b.add(K.box(W + 0.03, 0.07, D + 0.03), { p: [0, H, 0], c: fer, c2: ferL, ch: 's', jit: 0 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(K.box(0.1, 0.16, 0.1), { p: [sx * (W / 2 - 0.02), 0.1, sz * (D / 2 - 0.02)], c: fer, ch: 's', jit: 0 });
      b.add(K.box(0.2, 0.22, 0.05), { p: [0, H - 0.04, D / 2 + 0.03], c: ferL, c2: fer, ch: 's', jit: 0 });
      b.add(K.box(0.05, 0.08, 0.03), { p: [0, H - 0.05, D / 2 + 0.065], c: ORD, jit: 0 });
    });
  const anneau = (b, y, R) => {
    const GL = [
      [[[0, -0.5], [0, 0.5], [0.34, 0.2]], [[0, 0.08], [0.34, -0.22]]],
      [[[-0.28, -0.5], [-0.28, 0.5], [0.28, 0.12], [0.28, -0.5]]],
      [[[0.26, 0.5], [-0.26, 0], [0.26, -0.5]]],
      [[[-0.3, -0.5], [0.3, 0.5]], [[-0.3, 0.5], [0.3, -0.5]]],
      [[[0, 0.5], [0.3, 0.15], [0, -0.2], [-0.3, 0.15], [0, 0.5]], [[-0.3, -0.5], [0, -0.2], [0.3, -0.5]]]
    ];

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2,
        g = GL[i % GL.length];
      b.group({ p: [Math.sin(a) * R, y, Math.cos(a) * R], r: [0, a, 0] }, b => {
        b.group({ r: [-PI / 2, 0, 0], s: 0.62 }, b => {
          for (const L of g)
            for (let k = 0; k < L.length - 1; k++) {
              const x0 = L[k][0],
                y0 = L[k][1],
                x1 = L[k + 1][0],
                y1 = L[k + 1][1],
                l = Math.hypot(x1 - x0, y1 - y0) || 1,
                w = 0.16,
                nx = (-(y1 - y0) / l) * w / 2,
                ny = ((x1 - x0) / l) * w / 2;
              b.add(K.face([[x0 - nx, y0 - ny, 0], [x1 - nx, y1 - ny, 0], [x1 + nx, y1 + ny, 0], [x0 + nx, y0 + ny, 0]], { dbl: true }), { c: PAL.rune, ch: 'g', jit: 0 });
            }
        });
      });
    }
  };
  const sanct = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(471),
      HS = 0.16, // la hauteur du socle
      S = [1.3, 1.42, 1.55, 1.68, 1.8][L - 1]; // la taille du coffre
    b.add(K.cyl(3.45, 3.6, HS, 28), { p: [0, HS / 2, 0], c: PIERRED, c2: PIERRE, jit: 0.04 });
    b.add(K.cyl(3.3, 3.45, 0.05, 28), { p: [0, HS + 0.02, 0], c: PIERRE, jit: 0.03 });
    b.add(K.torus(3.12, 0.028, 3, 40), { p: [0, HS + 0.05, 0], r: [PI / 2, 0, 0], c: PIERRED, jit: 0 });
    b.use(MODELS['set.arche']({}), { p: [0, HS, -1.25] });
    coffre(b, { p: [0, HS + 0.03, 1.35], s: S, dore: L >= 3 });
    if (L >= 2) {
      b.use(MODELS['set.lanterne']({}).parts[0].b, { p: [-3.55, 0, 0.9] });
      b.use(MODELS['set.lanterne']({}).parts[0].b, { p: [3.55, 0, 0.9], r: [0, PI, 0] });
    }
    if (L >= 4) anneau(b, HS + 0.055, 2.55);
    const parts = [{ name: 'body', b }];
    if (L >= 5) {
      const cr = K.make(472);
      cr.add(K.oct(0.3), { s: [0.8, 1.5, 0.8], c: DORE, c2: ORL, ch: 's', jit: 0 });
      cr.add(K.oct(0.17), { p: [0, 0, 0], s: [0.8, 1.5, 0.8], c: 0xfff0a0, ch: 'g', jit: 0 });
      parts.push({ name: 'cristal', b: cr, parent: 'body', pivot: [0, 5.0, -1.25], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.6 }] });
    }
    const R = (1.12 * S) / 2;
    return {
      parts,
      bake: { ground: 0.15, groundH: 0.9 },
      col: [
        [-1.5, -1.25, 0.55],
        [1.5, -1.25, 0.55],
        [0, 1.35, Math.max(0.5, R * 0.95)]
      ],
      porte: [0, 3.6],
      lab: [0, 5.5, -1],
      lueur: [0, HS + 0.03 + 0.6 * S, 1.1],
      rad: 3.6
    };
  };
  MODELS['vil.sanct'] = sanct;
}
{
  const { PAL } = K,
    PI = Math.PI;
  const PIERRE = 0xb9b4a8,
    PIERRED = 0x8c877c,
    MUR = 0xf1e6c8,
    MURL = 0xfbf3df,
    TUILE = 0x3f5fa8,
    TUILEL = 0x5878c0,
    BOIS = PAL.wood,
    BOISL = PAL.woodL,
    BOISD = PAL.woodD,
    OR = PAL.gold,
    ORD = PAL.goldD,
    VITRE = 0x6fb8e0,
    BLEU = 0x3a5aa8,
    ROUGE = 0xd9503f;
  const drapeau = (b, p, h, c) => {
    b.add(K.cyl(0.05, 0.06, h, 5), { p: [p[0], p[1] + h / 2, p[2]], c: BOISD, jit: 0 });
    b.add(K.oct(0.08), { p: [p[0], p[1] + h + 0.05, p[2]], c: OR, jit: 0 });
    b.add(K.box(0.9, 0.55, 0.03), { p: [p[0] + 0.48, p[1] + h - 0.35, p[2]], c, c2: K.shade(c, 1.2), jit: 0.03 });
  };
  const lanterne = (b, p) => {
    b.add(K.cyl(0.05, 0.07, 1.5, 5), { p: [p[0], 0.75 + p[1], p[2]], c: PAL.iron, jit: 0 });
    b.add(K.box(0.24, 0.3, 0.24), { p: [p[0], 1.62 + p[1], p[2]], c: 0xffe6a0, ch: 'g', jit: 0 });
    b.add(K.cone(0.2, 0.18, 4), { p: [p[0], 1.86 + p[1], p[2]], r: [0, PI / 4, 0], c: PAL.iron, jit: 0 });
  };
  MODELS['vil.mairie'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(481),
      HS = 0.36, // le socle
      W = 6.2,
      D = 4.4,
      H = 3.1,
      zf = 0.2 + D / 2; // la façade
    b.add(K.box(7.4, HS, 6.2), { p: [0, HS / 2, 0.2], c: PIERRED, c2: PIERRE, jit: 0.04 });
    for (let i = 0; i < 3; i++)
      b.add(K.box(3.4 - i * 0.3, 0.12, 0.42), { p: [0, 0.06 + i * 0.12, 3.5 - i * 0.3], c: PIERRE, c2: 0xd2cec4, jit: 0.03 });
    b.add(K.box(W, H, D), { p: [0, HS + H / 2, 0.2], c: MUR, c2: MURL, jit: 0.03 });
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        b.add(K.box(0.36, H, 0.36), { p: [sx * (W / 2 - 0.1), HS + H / 2, 0.2 + sz * (D / 2 - 0.1)], c: PIERRE, jit: 0.03 });
    b.add(K.box(W + 0.3, 0.2, D + 0.3), { p: [0, HS + H + 0.1, 0.2], c: PIERRE, jit: 0.02 });
    b.add(K.box(1.2, 1.9, 0.08), { p: [0, HS + 0.95, zf + 0.02], c: BOISD, c2: BOIS, jit: 0.02 });
    b.add(K.box(1.4, 0.14, 0.12), { p: [0, HS + 1.95, zf + 0.04], c: PIERRE, jit: 0 });
    for (const sx of [-1, 1]) {
      b.add(K.box(0.8, 1.1, 0.06), { p: [sx * 2.05, HS + 1.75, zf + 0.02], c: VITRE, c2: 0xa8dcf2, jit: 0 });
      b.add(K.box(0.95, 0.12, 0.14), { p: [sx * 2.05, HS + 1.16, zf + 0.05], c: PIERRE, jit: 0 });
      for (const z of [-0.9, 1.1]) b.add(K.box(0.06, 1.1, 0.75), { p: [sx * (W / 2 + 0.01), HS + 1.75, z], c: VITRE, jit: 0 });
    }
    for (const x of [-1.65, -0.55, 0.55, 1.65]) {
      b.add(K.cyl(0.17, 0.2, H - 0.1, 8), { p: [x, HS + (H - 0.1) / 2, zf + 0.95], c: MURL, c2: 0xffffff, flat: false, jit: 0 });
      b.add(K.box(0.48, 0.14, 0.48), { p: [x, HS + 0.07, zf + 0.95], c: PIERRE, jit: 0 });
      b.add(K.box(0.48, 0.14, 0.48), { p: [x, HS + H - 0.07, zf + 0.95], c: PIERRE, jit: 0 });
    }
    b.add(K.box(4.4, 0.3, 1.4), { p: [0, HS + H + 0.12, zf + 0.6], c: PIERRE, c2: MURL, jit: 0.02 });
    b.add(K.face([[-2.3, 0, 0], [2.3, 0, 0], [0, 1.05, 0]], { dbl: true }), { p: [0, HS + H + 0.27, zf + 1.31], c: MURL, jit: 0 });
    b.add(K.face([[-1.3, 0, 0], [1.3, 0, 0], [0, 0.55, 0]], { dbl: true }), { p: [0, HS + H + 0.42, zf + 1.33], c: OR, ch: 's', jit: 0 });
    for (const sd of [1, -1])
      b.add(K.box(2.55, 0.12, 1.5), { p: [sd * 1.08, HS + H + 0.78, zf + 0.6], r: [0, 0, -sd * 0.43], c: TUILE, c2: TUILEL, jit: 0.02 });
    for (const sd of [1, -1])
      b.add(K.box(3.75, 0.16, D + 0.6), { p: [sd * 1.62, HS + H + 0.85, 0.2], r: [0, 0, -sd * 0.42], c: TUILE, c2: TUILEL, jit: 0.03 });
    b.add(K.box(0.2, 0.2, D + 0.7), { p: [0, HS + H + 1.6, 0.2], c: OR, c2: ORD, jit: 0 });
    for (const sz of [-1, 1])
      b.add(K.face([[-3.25, 0, 0], [3.25, 0, 0], [0, 1.45, 0]], { dbl: true }), { p: [0, HS + H + 0.2, 0.2 + sz * (D / 2)], c: MUR, jit: 0 });
    b.add(K.box(1.7, 0.36, 0.06), { p: [0, HS + 2.35, zf + 0.04], c: BLEU, jit: 0 });
    b.add(K.box(1.5, 0.08, 0.07), { p: [0, HS + 2.35, zf + 0.05], c: OR, ch: 's', jit: 0 });
    const parts = [];
    let haut = HS + H + 1.8;
    if (L >= 2) {
      const tz = -0.6,
        ty = HS + H + 0.6;
      b.add(K.box(1.7, 2.3, 1.7), { p: [0, ty + 1.15, tz], c: MUR, c2: MURL, jit: 0.03 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(K.box(0.2, 2.3, 0.2), { p: [sx * 0.8, ty + 1.15, tz + sz * 0.8], c: PIERRE, jit: 0 });
      b.add(K.cyl(0.52, 0.52, 0.08, 16), { p: [0, ty + 1.45, tz + 0.86], r: [PI / 2, 0, 0], c: 0xfffbea, jit: 0 });
      b.add(K.torus(0.52, 0.05, 4, 16), { p: [0, ty + 1.45, tz + 0.88], c: OR, ch: 's', jit: 0 });
      b.add(K.box(0.05, 0.36, 0.03), { p: [0, ty + 1.6, tz + 0.92], c: 0x222222, jit: 0 });
      b.add(K.box(0.26, 0.05, 0.03), { p: [0.11, ty + 1.45, tz + 0.92], c: 0x222222, jit: 0 });
      b.add(K.box(1.95, 0.16, 1.95), { p: [0, ty + 2.38, tz], c: PIERRE, jit: 0 });
      b.add(K.cone(1.45, 1.5, 4), { p: [0, ty + 3.2, tz], r: [0, PI / 4, 0], c: L >= 4 ? OR : TUILE, c2: L >= 4 ? 0xfff0a0 : TUILEL, ch: L >= 4 ? 's' : 'm', jit: 0 });
      haut = ty + 4;
      drapeau(b, [0, ty + 3.9, tz], 1.4, BLEU);
      if (L >= 5) {
        b.add(K.cyl(0.22, 0.38, 0.5, 10), { p: [0, ty + 2.05, tz], c: OR, c2: 0xfff0a0, ch: 's', flat: false, jit: 0 });
      }
    } else drapeau(b, [0, HS + H + 1.65, 0.2], 1.6, BLEU);
    if (L >= 3)
      for (const x of [-1.65, 1.65]) {
        b.add(K.box(0.42, 1.2, 0.03), { p: [x, HS + H - 0.85, zf + 1.17], c: BLEU, c2: 0x4a6ac8, jit: 0 });
        b.add(K.oct(0.08), { p: [x, HS + H - 0.8, zf + 1.19], c: OR, jit: 0 });
      }
    if (L >= 4) for (const sx of [-1, 1]) lanterne(b, [sx * 2.2, 0, 3.5]);
    if (L >= 5)
      for (const sx of [-1, 1]) {
        b.add(K.box(0.9, 0.45, 0.6), { p: [sx * 3.0, HS + 0.22, 3.0], c: PIERRE, jit: 0.03 });
        for (let i = 0; i < 4; i++)
          b.add(K.ico(0.17, 0), { p: [sx * 3.0 + (i - 1.5) * 0.2, HS + 0.55, 3.0 + (i % 2) * 0.1], c: [0xff6a8a, 0xffd25a, 0xff9d5c, 0xb88aff][i], jit: 0.05 });
      }
    parts.unshift({ name: 'body', b });
    return {
      parts,
      bake: { ground: 0.15, groundH: 0.9 },
      col: [
        [-1.7, 0.2, 2.35],
        [1.7, 0.2, 2.35],
        [0, -0.6, 2.2]
      ],
      porte: [0, 4.3],
      lab: [0, haut + 1.4, 0],
      rad: 4.6
    };
  };

  const mannequin = (b, x, z) => {
    b.add(K.cyl(0.06, 0.07, 1.7, 5), { p: [x, 0.85, z], c: BOISD, jit: 0.03 });
    b.add(K.box(1.0, 0.09, 0.09), { p: [x, 1.35, z], c: BOIS, jit: 0.03 });
    b.add(K.cyl(0.24, 0.28, 0.7, 7), { p: [x, 1.15, z], c: 0xd9b56a, c2: 0xe8cc8a, jit: 0.06 });
    for (const y of [0.9, 1.4]) b.add(K.cyl(0.29, 0.29, 0.05, 7, { open: true }), { p: [x, y, z], c: 0x8a5a2b, jit: 0 });
    b.add(K.sph(0.19, 6, 4), { p: [x, 1.72, z], c: 0xd9b56a, jit: 0.05 });
    b.add(K.box(0.3, 0.3, 0.02), { p: [x, 1.15, z + 0.27], c: ROUGE, jit: 0 }); // la cible peinte
    b.add(K.cyl(0.07, 0.07, 0.025, 8), { p: [x, 1.15, z + 0.29], r: [PI / 2, 0, 0], c: 0xffffff, jit: 0 });
  };
  const ratelier = (b, x, z, ry) =>
    b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
      for (const sx of [-1, 1]) b.add(K.box(0.12, 1.4, 0.12), { p: [sx * 0.8, 0.7, 0], c: BOISD, jit: 0.03 });
      b.add(K.box(1.8, 0.1, 0.14), { p: [0, 1.25, 0], c: BOIS, jit: 0.03 });
      b.add(K.box(1.8, 0.1, 0.3), { p: [0, 0.25, 0.1], c: BOIS, jit: 0.03 });
      for (let i = 0; i < 4; i++) {
        const x = -0.55 + i * 0.37;
        if (i % 2) {
          b.add(K.cyl(0.025, 0.025, 1.8, 4), { p: [x, 0.95, 0.06], r: [0.12, 0, 0], c: BOISL, jit: 0 });
          b.add(K.cone(0.05, 0.2, 4), { p: [x, 1.92, -0.05], r: [0.12, 0, 0], c: PAL.steel, jit: 0 });
        } else {
          b.add(K.box(0.07, 1.0, 0.02), { p: [x, 0.85, 0.08], r: [0.1, 0, 0], c: PAL.steel, c2: 0xe8eef2, ch: 's', jit: 0 });
          b.add(K.box(0.22, 0.04, 0.06), { p: [x, 0.36, 0.13], c: OR, jit: 0 });
        }
      }
    });
  const tente = (b, x, z, ry, c) =>
    b.group({ p: [x, 0, z], r: [0, ry, 0] }, b => {
      b.add(K.cone(1.45, 2.1, 6), { p: [0, 1.05, 0], c, c2: K.shade(c, 1.25), jit: 0.03 });
      b.add(K.cone(0.55, 1.25, 3), { p: [0, 0.6, 1.0], r: [0, PI, 0], s: [1, 1, 0.4], c: 0x3b2a16, jit: 0 });
      b.add(K.cyl(0.04, 0.04, 0.6, 4), { p: [0, 2.3, 0], c: BOISD, jit: 0 });
      b.add(K.box(0.4, 0.22, 0.02), { p: [0.2, 2.45, 0], c: OR, jit: 0 });
    });
  MODELS['vil.camp'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      b = K.make(491),
      col = [];
    b.add(K.cyl(4.9, 5.05, 0.08, 24), { p: [0, 0.04, 0], c: 0x9a7a52, c2: 0xb08c60, jit: 0.04 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * PI * 2;
      if (Math.cos(a) > 0.82) continue; // l'entrée, devant
      b.add(K.ico(0.2, 0), { p: [Math.sin(a) * 4.95, 0.1, Math.cos(a) * 4.95], c: PAL.stone, jit: 0.08 });
    }
    for (let i = 0; i <= 14; i++) {
      const a = PI * 0.62 + (i / 14) * PI * 0.76,
        x = Math.sin(a) * 4.7,
        z = Math.cos(a) * 4.7,
        h = 1.6 + ((i * 7) % 3) * 0.12;
      b.add(K.cyl(0.15, 0.17, h, 5), { p: [x, h / 2, z], c: BOIS, c2: BOISL, jit: 0.04 });
      b.add(K.cone(0.15, 0.28, 5), { p: [x, h + 0.14, z], c: BOISL, jit: 0.03 });
    }
    b.add(K.box(6.4, 0.1, 0.1), { p: [0, 1.1, -4.55], c: BOISD, jit: 0 });
    tente(b, -2.6, -2.4, 0.5, 0xf3ead2);
    col.push([-2.6, -2.4, 1.35]);
    ratelier(b, 2.5, -2.9, -0.45);
    col.push([2.5, -2.9, 0.9]);
    const mq = L >= 2 ? [-1.7, 0, 1.7] : [-0.9, 0.9];
    for (const x of mq) {
      mannequin(b, x, -0.6);
      col.push([x, -0.6, 0.38]);
    }
    if (L >= 2) {
      ratelier(b, 3.6, -0.6, -1.35);
      col.push([3.6, -0.6, 0.9]);
      b.add(K.cyl(0.06, 0.07, 3.4, 5), { p: [0, 1.7, -3.7], c: BOISD, jit: 0 });
      b.add(K.box(0.9, 1.3, 0.03), { p: [0, 2.7, -3.68], c: L >= 5 ? OR : BLEU, c2: L >= 5 ? 0xfff0a0 : 0x4a6ac8, ch: L >= 5 ? 's' : 'm', jit: 0 });
      b.add(K.oct(0.12), { p: [0, 3.5, -3.7], c: OR, jit: 0 });
    }
    if (L >= 3) {
      const tx = 3.2,
        tz = -3.0;
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) b.add(K.cyl(0.09, 0.11, 3.2, 5), { p: [tx + sx * 0.6, 1.6, tz + sz * 0.6], c: BOISD, jit: 0.03 });
      b.add(K.box(1.6, 0.14, 1.6), { p: [tx, 3.1, tz], c: BOIS, jit: 0.03 });
      for (const [dx, dz, w, d] of [[0, 0.75, 1.6, 0.08], [0, -0.75, 1.6, 0.08], [0.75, 0, 0.08, 1.6], [-0.75, 0, 0.08, 1.6]])
        b.add(K.box(w, 0.5, d), { p: [tx + dx, 3.4, tz + dz], c: BOISL, jit: 0.03 });
      b.add(K.cone(1.25, 0.9, 4), { p: [tx, 4.2, tz], r: [0, PI / 4, 0], c: ROUGE, c2: 0xe86a4f, jit: 0 });
      col.push([tx, tz, 1.0]);
    }
    if (L >= 4) {
      tente(b, -3.4, 0.4, -0.9, 0xd9503f);
      col.push([-3.4, 0.4, 1.3]);
    }
    if (L >= 5)
      for (const sx of [-1, 1]) {
        const x = sx * 2.4,
          z = 2.4;
        b.add(K.cyl(0.32, 0.18, 0.5, 7), { p: [x, 0.25, z], c: PAL.iron, jit: 0 });
        b.add(K.cone(0.28, 0.5, 6), { p: [x, 0.7, z], c: 0xff9d3c, c2: 0xffe08a, ch: 'g', jit: 0 });
        col.push([x, z, 0.35]);
      }
    const troupes = [];
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) troupes.push([(i - 1.5) * 1.15 + r * 0.55, 1.4 + r * 1.2]);
    return {
      parts: [{ name: 'body', b }],
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      porte: [0, 4.6],
      lab: [0, L >= 3 ? 5.6 : 4.4, -1],
      troupes,
      mannequins: mq.map(x => [x, -0.6]),
      rad: 5.0
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI;
  const PIER = 0xd8d0c0,
    PIERL = 0xefe9dc,
    PIERD = 0xb3a993,
    PIERDD = 0x8c836f,
    MEN = 0x8f8a99,
    MENL = 0xb4afbd,
    MARB = 0xeee9df,
    MARBL = 0xfbf9f4,
    MARBD = 0xd6cfc0,
    LAZ = 0x3e4f96,
    LAZL = 0x6b7cc4,
    NUIT = 0x222a5c,
    NUITL = 0x34407e,
    RUNE = 0xc9a6ff,
    LAI = PAL.bronze,
    LAIL = PAL.bronzeL,
    FER = PAL.iron,
    OR = PAL.gold,
    ORD = PAL.goldD,
    ORL = 0xfff2c4,
    EAUC = 0x3f8fd0,
    EAUL = 0x8fd2ff,
    BUIS = 0x3f7d3a,
    BUISL = 0x5c9c48,
    CRIS = 0xe9dcff,
    CRISL = 0xffffff;
  const ELK = ['eau', 'feu', 'bois', 'vent', 'terre', 'elec'],
    AA = i => PI / 6 + (i * PI) / 3,
    RA = 3.7,
    RW = 6.2,
    RS = 7.0,
    RC = 1.25,
    YT = 1.02,
    YH = 2.3,
    HC = 4.3,
    HE = 0.6,
    HA = 0.85,
    RD0 = 7.85,
    RD1 = 8.3,
    RT = 7.3;
  const pol = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
  const anneau = (r0, r1, y0, y1) =>
    K.lathe(
      [
        [r0, y0],
        [r1, y0],
        [r1, y1],
        [r0, y1],
        [r0, y0]
      ],
      24
    );
  const colonne = (b, x, y, z, h, o) => {
    const r = 0.34;
    b.add(K.box(r * 2.5, 0.16, r * 2.5), { p: [x, y + 0.08, z], c: o.dor ? ORD : MARBD, c2: o.dor ? OR : MARBD, ch: o.dor ? 's' : 'm', jit: 0 });
    b.add(K.cyl(r * 1.12, r * 1.2, 0.12, 10), { p: [x, y + 0.22, z], c: MARB, jit: 0 });
    b.add(K.cyl(r * 0.86, r, h - 0.66, 10), { p: [x, y + 0.28 + (h - 0.66) / 2, z], c: MARBD, c2: MARBL, jit: 0.015 });
    b.add(K.cyl(r * 1.25, r * 0.88, 0.2, 10), { p: [x, y + h - 0.28, z], c: o.dor ? ORD : MARB, c2: o.dor ? ORL : MARBL, ch: o.dor ? 's' : 'm', jit: 0 });
    b.add(K.box(r * 2.6, 0.16, r * 2.6), { p: [x, y + h - 0.09, z], c: o.dor ? OR : MARB, c2: o.dor ? ORL : MARBL, ch: o.dor ? 's' : 'm', jit: 0 });
  };
  const menhir = (b, d, a, r, h, sd) => {
    const [x, z] = pol(a, r);
    b.group({ p: [x, 0, z], r: [0.04 * Math.sin(sd * 3.1), a, 0.05 * Math.cos(sd * 2.3)] }, b => {
      b.add(K.box(0.9, h, 0.6, 0.72, 0.8), { p: [0, h / 2, 0], c: MEN, c2: MENL, jit: 0.07 });
      b.add(K.box(0.94, 0.3, 0.64), { p: [0, 0.15, 0], c: K.shade(MEN, 0.8), jit: 0.05 });
      d.group({ p: [x, 0, z], r: [0, a, 0] }, b =>
        b.add(K.prism([[-0.09, 0], [0.09, 0], [0.04, 0.3], [0.12, 0.42], [0, 0.62], [-0.12, 0.42], [-0.04, 0.3]], 0.04), {
          p: [0, h * 0.42, -0.31],
          r: [-PI / 2, 0, 0],
          s: [1, 1, -1],
          c: RUNE,
          c2: 0xf2e6ff,
          ch: 'g',
          jit: 0
        })
      );
    });
  };
  const brasero = (b, x, z, y, o) => {
    const m = o.dor ? OR : o.bronze ? LAI : FER;
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * PI) / 3;
      b.add(K.box(0.06, 1.1, 0.06), { p: [x + Math.sin(a) * 0.2, y + 0.55, z + Math.cos(a) * 0.2], r: [Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2], c: m, ch: 's', jit: 0 });
    }
    b.add(K.cyl(0.36, 0.18, 0.24, 8), { p: [x, y + 1.18, z], c: m, c2: o.bronze || o.dor ? LAIL : PAL.ironL, ch: 's', jit: 0 });
    b.add(K.ico(0.2, 0), { p: [x, y + 1.3, z], s: [1.4, 0.5, 1.4], c: 0x5a2a12, ch: 'g', jit: 0.1 });
    SH.flame(b, { p: [x, y + 1.28, z], s: 0.75 });
  };

  const temple = ctx => {
    const L = Math.max(1, Math.min(6, Math.round(+ctx.lvl || 1))),
      dor = L >= 6,
      YF = L >= 2 ? 0.42 : 0.12,
      b = K.make(1401),
      d = K.make(1402),
      co = K.make(1403),
      je = K.make(1404),
      cr = K.make(1405),
      tc = K.make(1406),
      col = [],
      chaine = (x0, z0, x1, z1, r) => {
        const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / (r * 0.9)));
        for (let i = 0; i <= n; i++) col.push([x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n, r]);
      };
    let haut = 0;
    const AC = [];
    for (let k = 0; k < 12; k++) AC.push(PI / 12 + (k * PI) / 6);

    if (L === 1) {
      b.add(K.cyl(6.85, 7.0, YF, 24), { p: [0, YF / 2, 0], c: PIERD, c2: PIER, jit: 0.02 });
      for (let i = 0; i < 36; i++) {
        const a = i * 2.399,
          r = 1.6 + ((i * 0.618) % 1) * 4.9,
          [x, z] = pol(a, r);
        b.add(K.box(0.7 + 0.3 * ((i * 0.37) % 1), 0.02, 0.5 + 0.3 * ((i * 0.53) % 1)), { p: [x, YF + 0.005, z], r: [0, a, 0], c: i % 3 ? PIERDD : PIERL, jit: 0.05 });
      }
    } else {
      b.add(K.cyl(RS + 0.6, RS + 0.6, 0.14, 24), { p: [0, 0.07, 0], c: MARBD, jit: 0.01 });
      b.add(K.cyl(RS + 0.3, RS + 0.3, 0.14, 24), { p: [0, 0.21, 0], c: MARB, jit: 0.01 });
      b.add(K.cyl(RS, RS, 0.14, 24), { p: [0, 0.35, 0], c: MARB, c2: MARBL, jit: 0.01 });
      b.add(anneau(RS - 0.25, RS + 0.01, YF - 0.01, YF + 0.01), { c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.box(3.0, 0.42, 1.2, 1, 0.3), { p: [0, 0.21, RS + 0.25], r: [0, 0, 0], c: MARBD, c2: MARB, jit: 0 });
    }
    b.add(K.lathe([[L >= 2 ? RS + 0.55 : 6.95, 0.03], [8.45, 0.03]].reverse(), 24), { c: L >= 2 ? MARBD : PIERDD, c2: L >= 2 ? MARBD : PIERDD, jit: 0.02 });
    d.add(anneau(RC + 0.15, RC + 0.55, YF, YF + 0.015), { c: L >= 2 ? MARBD : PIERDD, jit: 0 });
    d.add(anneau(RA + 1.0, RA + 1.15, YF, YF + 0.015), { c: dor ? OR : L >= 2 ? LAZ : PIERDD, ch: dor ? 's' : 'm', jit: 0 });
    ELK.forEach((e, i) => {
      const a = AA(i),
        E = K.EL[e];
      d.group({ p: [0, YF, 0], r: [0, a, 0] }, b =>
        b.add(
          K.prism(
            [
              [-0.34, RC + 0.6],
              [0.34, RC + 0.6],
              [0.12, RA - 0.85],
              [-0.12, RA - 0.85]
            ],
            0.02
          ),
          { c: K.mix(L >= 2 ? MARB : PIER, E.main, 0.55), c2: K.mix(MARB, E.light, 0.5), jit: 0 }
        )
      );
    });

    d.add(K.lathe([[RC, 0], [RC + 0.08, 0.3], [RC, 0.46], [RC - 0.16, 0.46], [RC - 0.16, 0.2]], 16), { p: [0, YF, 0], c: L >= 2 ? MARBD : PIERD, c2: L >= 2 ? MARBL : PIER, jit: 0 });
    d.add(K.cyl(RC - 0.15, RC - 0.15, 0.04, 16), { p: [0, YF + 0.34, 0], c: EAUC, c2: EAUL, ch: 's', jit: 0 });
    d.add(K.cyl(0.2, 0.3, 1.05, 8), { p: [0, YF + 0.6, 0], c: L >= 2 ? MARBD : PIERD, c2: L >= 2 ? MARBL : PIER, jit: 0.02 });
    d.add(K.cyl(0.5, 0.22, 0.26, 8), { p: [0, YF + 1.24, 0], c: dor ? ORD : L >= 2 ? LAI : PIERD, c2: dor ? ORL : L >= 2 ? LAIL : PIER, ch: L >= 2 ? 's' : 'm', jit: 0 });
    for (let k = 0; k < 6; k++) d.add(K.oct(0.06), { p: [Math.sin(AA(k)) * 0.5, YF + 1.36, Math.cos(AA(k)) * 0.5], c: K.EL[ELK[k]].main, ch: 'g', jit: 0 });
    co.add(K.oct(0.42), { p: [0, YF + YH, 0], s: [1, 1.75, 1], c: CRIS, c2: CRISL, ch: 'g', jit: 0.04 });
    co.add(K.oct(0.2), { p: [0, YF + YH - 0.95, 0], s: [1, 1.4, 1], c: 0xb9a0ff, c2: CRIS, ch: 'g', jit: 0 });
    co.add(K.oct(0.16), { p: [0, YF + YH + 0.98, 0], s: [1, 1.5, 1], c: 0xb9a0ff, c2: CRIS, ch: 'g', jit: 0 });
    col.push([0, 0, RC + 0.25]);

    const autels = [];
    ELK.forEach((e, i) => {
      const a = AA(i),
        [x, z] = pol(a, RA),
        E = K.EL[e],
        ry = a + PI;
      d.group({ p: [x, YF, z], r: [0, ry, 0] }, b => {
        if (L === 1) {
          b.add(K.box(1.15, 0.86, 0.95, 0.9, 0.9), { p: [0, 0.43, 0], c: PIERD, c2: PIER, jit: 0.06 });
          b.add(K.cyl(0.6, 0.55, 0.16, 7), { p: [0, YT - 0.08, 0], c: PIERDD, c2: PIERD, jit: 0.04 });
        } else {
          b.add(K.cyl(0.8, 0.86, 0.18, 6), { p: [0, 0.09, 0], c: MARBD, jit: 0 });
          b.add(K.cyl(0.46, 0.54, 0.62, 6), { p: [0, 0.49, 0], c: MARB, c2: MARBL, jit: 0.01 });
          b.add(K.cyl(0.5, 0.5, 0.08, 6), { p: [0, 0.42, 0], c: E.main, c2: E.light, jit: 0 });
          b.add(K.cyl(0.7, 0.5, 0.2, 6), { p: [0, 0.9, 0], c: MARBD, c2: MARBL, jit: 0 });
          b.add(K.torus(0.58, 0.04, 4, 12), { p: [0, YT, 0], r: [PI / 2, 0, 0], c: dor ? OR : LAI, c2: dor ? ORL : LAIL, ch: 's', jit: 0 });
        }
        b.add(K.cyl(0.46, 0.38, 0.06, 10), { p: [0, YT - 0.02, 0], c: 0x2c2a33, jit: 0 });
        const hs = L === 1 ? 1.5 : 2.1;
        b.add(K.box(1.0, hs, 0.24, 0.85, 1), { p: [0, hs / 2, -1.02], c: L >= 2 ? MARBD : MEN, c2: L >= 2 ? MARBL : MENL, jit: 0.03 });
        b.add(K.box(0.66, 0.76, 0.06), { p: [0, hs - 0.62, -0.9], c: L >= 2 ? K.mix(NUIT, E.deep, 0.5) : 0x4a4656, jit: 0 });
        if (L >= 2) b.add(K.box(0.82, 0.08, 0.3), { p: [0, hs + 0.04, -1.02], c: dor ? OR : E.main, c2: dor ? ORL : E.light, ch: dor ? 's' : 'm', jit: 0 });
      });
      const ps = pol(a, RA - 0.78);
      autels.push({ e, x, z, a, ry, sy: (L === 1 ? 1.5 : 2.1) - 0.62, plaque: [ps[0], YF + 0.7, ps[1], ry, 0.5] });
      col.push([x, z, 0.78]);
      const st = pol(a, RA + 1.02);
      col.push([st[0], st[1], 0.5]);
    });

    if (L === 1) {
      AC.forEach((a, k) => menhir(b, d, a, RW, 2.6 + 0.7 * ((k * 0.618) % 1) + (k === 0 || k === 11 ? 0.6 : 0), k));
      const [x0, z0] = pol(AC[11], RW),
        [x1, z1] = pol(AC[0], RW);
      b.add(K.box(Math.hypot(x1 - x0, z1 - z0) + 1.0, 0.5, 0.7, 0.92, 0.9), { p: [0, 3.55, (z0 + z1) / 2], c: MEN, c2: MENL, jit: 0.07 });
      haut = 3.85;
      for (let k = 0; k < 11; k++) {
        const a0 = AC[k] + 0.11,
          a1 = AC[k + 1] - 0.11;
        for (let j = 0; j < 6; j++) {
          const a = a0 + ((a1 - a0) * (j + 0.5)) / 6,
            [x, z] = pol(a, RW);
          b.add(K.rock(0.3 + 0.06 * ((j * 0.7 + k) % 1), 30 + k * 7 + j, 0), { p: [x, 0.24, z], s: [1.2, 0.85, 1], c: PIERDD, c2: PIERD, jit: 0.08 });
        }
      }
      for (const sd of [1, -1]) {
        b.add(K.cyl(0.32, 0.4, 0.75, 7), { p: [sd * 2.0, 0.375, 7.55], c: PIERD, c2: PIER, jit: 0.05 });
        b.add(K.cyl(0.42, 0.3, 0.2, 7), { p: [sd * 2.0, 0.85, 7.55], c: PIERDD, jit: 0.04 });
        SH.flame(b, { p: [sd * 2.0, 0.92, 7.55], s: 0.8 });
        col.push([sd * 2.0, 7.55, 0.5]);
      }
    } else {
      AC.forEach(a => {
        const [x, z] = pol(a, RW);
        colonne(b, x, YF, z, HC, { dor });
      });
      const ye = YF + HC;
      b.add(anneau(RW - 0.4, RW + 0.42, ye, ye + 0.3), { c: MARBD, c2: MARB, jit: 0 });
      b.add(anneau(RW - 0.36, RW + 0.38, ye + 0.3, ye + HE - 0.12), { c: L >= 3 ? LAZ : MARB, c2: L >= 3 ? LAZL : MARBL, jit: 0 });
      b.add(anneau(RW - 0.45, RW + 0.5, ye + HE - 0.12, ye + HE), { c: dor ? OR : MARB, c2: dor ? ORL : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      haut = ye + HE;
      for (let k = 0; k < 11; k++) {
        const a0 = AC[k],
          a1 = AC[k + 1],
          [x0, z0] = pol(a0, RW),
          [x1, z1] = pol(a1, RW),
          ln = Math.hypot(x1 - x0, z1 - z0) - 0.62,
          am = (a0 + a1) / 2,
          [xm, zm] = pol(am, RW * Math.cos(PI / 12));
        b.group({ p: [xm, YF, zm], r: [0, am, 0] }, b => {
          b.add(K.box(ln, 0.16, 0.36), { p: [0, 0.08, 0], c: MARBD, jit: 0 });
          b.add(K.box(ln, 0.1, 0.32), { p: [0, 0.92, 0], c: dor ? OR : MARB, c2: dor ? ORL : MARBL, ch: dor ? 's' : 'm', jit: 0 });
          for (let j = 0; j < 5; j++) b.add(K.cyl(0.07, 0.1, 0.76, 5), { p: [-ln / 2 + (ln * (j + 0.5)) / 5, 0.54, 0], c: MARB, c2: MARBL, jit: 0 });
          if (L >= 5) {
            b.add(K.box(ln * 0.9, 0.14, 0.4), { p: [0, 1.03, 0], c: BUIS, c2: BUISL, jit: 0.1 });
            for (let j = 0; j < 4; j++) b.add(K.ico(0.06, 0), { p: [-ln / 2 + (ln * (j + 0.6)) / 4, 1.12, 0.12 * (j % 2 ? 1 : -1)], c: [0xff9ad0, 0xfff1a0, 0xffffff, 0xc9a6ff][(j + k) % 4], ch: 'g', jit: 0 });
          }
        });
      }
      for (const sd of [1, -1]) {
        brasero(b, sd * 1.95, RS + 0.35, 0.05, { bronze: 1, dor });
        col.push([sd * 1.95, RS + 0.35, 0.42]);
      }
    }
    AC.forEach(a => {
      const [x, z] = pol(a, RW);
      col.push([x, z, L === 1 ? 0.55 : 0.45]);
    });
    for (let k = 0; k < 11; k++) {
      const [x0, z0] = pol(AC[k] + 0.08, RW),
        [x1, z1] = pol(AC[k + 1] - 0.08, RW);
      chaine(x0, z0, x1, z1, 0.45);
    }

    if (L >= 3) {
      const ya = YF + HC + HE,
        y1 = ya + HA,
        Rc = RW + 0.22;
      b.add(anneau(RW - 0.3, RW + 0.3, ya, y1 - 0.1), { c: MARB, c2: MARBL, jit: 0 });
      b.add(anneau(RW - 0.34, RW + 0.36, y1 - 0.1, y1 + 0.02), { c: dor ? OR : MARBD, c2: dor ? ORL : MARB, ch: dor ? 's' : 'm', jit: 0 });
        prof = [
          [Rc, 0],
          [Rc * 0.97, 0.75],
          [Rc * 0.87, 1.6],
          [Rc * 0.7, 2.45],
          [Rc * 0.47, 3.15],
          [Rc * 0.22, 3.62],
          [1.05, 3.72]
        ];
      b.add(K.lathe(prof, 12, { a0: PI / 12 }), { p: [0, y1, 0], c: LAZ, c2: LAZL, jit: 0.02 });
      for (let k = 0; k < 12; k++) {
        const a = AC[k];
        for (let i = 0; i < prof.length - 1; i++) {
          const [r0, h0] = prof[i],
            [r1, h1] = prof[i + 1],
            ln = Math.hypot(r1 - r0, h1 - h0);
          b.group({ p: [0, y1, 0], r: [0, a, 0] }, b =>
            b.add(K.box(0.16, ln + 0.06, 0.14), {
              p: [0, (h0 + h1) / 2, (r0 + r1) / 2 + 0.04],
              r: [Math.atan2(r1 - r0, h1 - h0), 0, 0],
              c: dor ? OR : MARBL,
              c2: dor ? ORL : MARBL,
              ch: dor ? 's' : 'm',
              jit: 0
            })
          );
        }
      }
      const yl = y1 + 3.72;
      b.add(K.cyl(1.15, 1.15, 0.14, 12), { p: [0, yl, 0], c: MARB, jit: 0 });
      for (let k = 0; k < 6; k++) b.add(K.box(0.12, 1.0, 0.12), { p: [Math.sin(AA(k)) * 0.92, yl + 0.57, Math.cos(AA(k)) * 0.92], c: dor ? OR : MARBL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.75, 0.75, 0.9, 6), { p: [0, yl + 0.57, 0], c: CRIS, c2: CRISL, ch: 'g', jit: 0 });
      b.add(K.cyl(1.2, 1.2, 0.12, 12), { p: [0, yl + 1.12, 0], c: MARB, jit: 0 });
      b.add(K.dome(0.95, 12, 3), { p: [0, yl + 1.18, 0], c: dor ? ORD : LAZ, c2: dor ? ORL : LAZL, ch: dor ? 's' : 'm', jit: 0 });
      b.add(K.cyl(0.05, 0.09, 0.8, 6), { p: [0, yl + 2.45, 0], c: dor ? OR : LAI, ch: 's', jit: 0 });
      b.add(K.oct(0.2), { p: [0, yl + 2.95, 0], s: [1, 1.5, 1], c: CRIS, c2: CRISL, ch: 'g', jit: 0 });
      haut = yl + 3.25;
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RW + 0.4),
          E = K.EL[e];
        b.group({ p: [x - Math.sin(a) * 0.1, ya + HA / 2 - 0.05, z - Math.cos(a) * 0.1], r: [0, a, 0] }, b => {
          b.add(K.cyl(0.3, 0.3, 0.05, 12), { r: [PI / 2, 0, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.cyl(0.22, 0.22, 0.06, 12), { p: [0, 0, 0.01], r: [PI / 2, 0, 0], c: E.main, c2: E.light, ch: 'g', jit: 0 });
        });
      });
      const Ri = RW - 0.32,
        pin = [
          [Ri, 0],
          [Ri * 0.96, 0.75],
          [Ri * 0.85, 1.55],
          [Ri * 0.66, 2.35],
          [Ri * 0.42, 3.0],
          [1.0, 3.45]
        ];
      for (let i = 0; i < pin.length - 1; i++) {
        d.add(K.lathe([pin[i + 1], pin[i]], 12, { a0: PI / 12 }), {
          p: [0, y1 - 0.12, 0],
          c: i % 2 ? NUIT : NUITL,
          c2: i % 2 ? NUITL : 0x45509a,
          ch: 'g',
          jit: 0
        });
        for (let k = 0; k < 9; k++) {
          const a = k * 0.698 + i * 0.4,
            r = (pin[i][0] + pin[i + 1][0]) / 2 - 0.1;
          d.add(K.oct(0.06 + 0.03 * ((k + i) % 2)), { p: [Math.sin(a) * r, y1 - 0.12 + (pin[i][1] + pin[i + 1][1]) / 2, Math.cos(a) * r], c: OR, c2: ORL, ch: 'g', jit: 0 });
        }
      }
      d.add(K.cyl(0.98, 0.98, 0.02, 12), { p: [0, y1 + 3.3, 0], c: 0xd8ecff, c2: 0xffffff, ch: 'g', jit: 0 });
    }

    if (L >= 4) {
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RT),
          E = K.EL[e],
          ht = 5.6;
        b.group({ p: [x, 0, z], r: [0, a, 0] }, b => {
          b.add(K.box(1.05, 1.1, 1.05), { p: [0, 0.55, 0], c: MARBD, c2: MARB, jit: 0.02 });
          b.add(K.box(1.15, 0.12, 1.15), { p: [0, 1.12, 0], c: dor ? OR : MARB, ch: dor ? 's' : 'm', jit: 0 });
          b.add(K.cyl(0.4, 0.46, ht - 1.2, 8), { p: [0, 1.18 + (ht - 1.2) / 2, 0], c: MARB, c2: MARBL, jit: 0.01 });
          for (const y of [2.3, 3.5, 4.6]) b.add(K.box(0.12, 0.42, 0.06), { p: [0, y, 0.44], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          b.add(K.cyl(0.62, 0.62, 0.12, 8), { p: [0, ht, 0], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
          for (let k = 0; k < 8; k++) b.add(K.box(0.1, 0.24, 0.1), { p: [Math.sin((k * PI) / 4) * 0.56, ht + 0.18, Math.cos((k * PI) / 4) * 0.56], c: MARBL, jit: 0 });
          b.add(K.cyl(0.5, 0.5, 0.06, 8), { p: [0, ht + 0.32, 0], c: MARBD, jit: 0 });
          b.add(K.cone(0.58, 1.5, 8), { p: [0, ht + 1.1, 0], c: E.dark, c2: E.main, ch: 's', jit: 0.02 });
          b.add(K.cyl(0.03, 0.03, 0.5, 5), { p: [0, ht + 2.05, 0], c: dor ? OR : LAI, ch: 's', jit: 0 });
        });
        tc.add(K.oct(0.22), { p: [x, ht + 2.65, z], s: [1, 1.6, 1], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
        col.push([x, z, 0.75]);
        haut = Math.max(haut, ht + 3.0);
      });
    }

    if (L >= 5) {
      b.add(K.lathe([[RD0, 0.03], [RD0, 0.09], [RD1, 0.09], [RD1, 0.03]], 24), { c: EAUC, c2: EAUL, ch: 's', jit: 0 });
      b.add(anneau(RD1, RD1 + 0.16, 0, 0.3), { c: MARBD, c2: MARB, jit: 0 });
      b.add(anneau(RD0 - 0.14, RD0, 0, 0.22), { c: MARBD, c2: MARB, jit: 0 });
      b.add(K.box(2.8, 0.16, 0.75), { p: [0, 0.1, 7.975], c: MARB, c2: MARBL, jit: 0 });
      for (const sd of [1, -1]) b.add(K.box(0.12, 0.32, 0.75), { p: [sd * 1.33, 0.24, 7.975], c: dor ? OR : MARBD, ch: dor ? 's' : 'm', jit: 0 });
      for (let k = 0; k < 18; k++) {
        const a = 0.35 + k * 0.32,
          [x, z] = pol(a, (RD0 + RD1) / 2 + 0.06 * ((k % 3) - 1));
        if (Math.abs(Math.sin(a / 2)) < 0.2) continue;
        b.add(K.cyl(0.11, 0.11, 0.02, 6), { p: [x, 0.08, z], c: 0x4f9a48, jit: 0.08 });
        if (k % 2) b.add(K.ico(0.05, 0), { p: [x, 0.12, z], c: [0xffffff, 0xff9ad0, 0xfff1a0][k % 3], ch: 'g', jit: 0 });
      }
      [PI / 3, (2 * PI) / 3, PI, (4 * PI) / 3, (5 * PI) / 3].forEach((a, k) => {
        const [x, z] = pol(a, (RD0 + RD1) / 2);
        b.add(K.cyl(0.08, 0.1, 0.18, 6), { p: [x, 0.12, z], c: MARBD, jit: 0 });
        je.add(K.cone(0.07, 0.9, 6), { p: [x, 0.62, z], c: 0x9fd8ff, c2: 0xffffff, ch: 'x', jit: 0 });
        je.add(K.ico(0.12, 0), { p: [x, 1.05, z], s: [1, 0.6, 1], c: 0x9fd8ff, ch: 'x', jit: 0 });
        for (const da of [-0.17, 0.17]) {
          const [bx, bz] = pol(a + da, RS + 0.35);
          b.add(K.ico(0.32, 0), { p: [bx, 0.5, bz], c: BUIS, c2: BUISL, jit: 0.08 });
          b.add(K.cyl(0.24, 0.2, 0.2, 8), { p: [bx, 0.2, bz], c: dor ? OR : 0xb5553a, ch: dor ? 's' : 'm', jit: 0 });
          col.push([bx, bz, 0.4]);
        }
      });
    }

    if (dor) {
      ELK.forEach((e, i) => {
        const a = AA(i),
          [x, z] = pol(a, RW - 0.46),
          E = K.EL[e];
        d.group({ p: [x, YF + HC + 0.25, z], r: [0, a + PI, 0] }, b => {
          b.add(K.box(0.8, 0.05, 0.05), { c: OR, ch: 's', jit: 0 });
          b.add(K.prism([[-0.34, 0], [0.34, 0], [0.34, -1.25], [0, -1.55], [-0.34, -1.25]], 0.03), { p: [0, 0, 0.02], r: [PI / 2, 0, 0], s: [1, 1, -1], c: E.dark, c2: E.main, jit: 0 });
          b.add(K.oct(0.11), { p: [0, -0.62, 0.05], c: OR, c2: ORL, ch: 's', jit: 0 });
        });
      });
      const yc = haut + 0.9;
      cr.add(K.torus(1.25, 0.06, 4, 24), { p: [0, yc, 0], r: [PI / 2, 0, 0], c: ORD, c2: ORL, ch: 's', jit: 0 });
      ELK.forEach((e, i) => {
        const [x, z] = pol(AA(i), 1.25);
        cr.add(K.oct(0.17), { p: [x, yc, z], s: [1, 1.4, 1], c: K.EL[e].main, c2: K.EL[e].glow, ch: 'g', jit: 0 });
        cr.add(K.cone(0.05, 0.42, 4), { p: [x * 0.86, yc + 0.28, z * 0.86], c: OR, ch: 's', jit: 0 });
      });
      cr.add(K.torus(1.25, 0.11, 3, 24), { p: [0, yc, 0], r: [PI / 2, 0, 0], c: 0xffe9b0, ch: 'x', jit: 0 });
      haut = yc + 0.55;
    }

    const R0 = 6.85,
      marche = [15, 45, 75].map(t => {
        const c = Math.cos((t * PI) / 180) * R0,
          s = Math.sin((t * PI) / 180) * R0;
        return [-c, c, -s, s, YF, YF];
      });
    if (L >= 2) marche.push([-1.5, 1.5, R0 - 0.2, RS + 0.85, YF, 0.04]);
    const parts = [
      { name: 'body', b },
      { name: 'dedans', b: d, parent: 'body' },
      { name: 'coeur', b: co, parent: 'dedans', pivot: [0, YF + YH, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.5 }, { k: 'pos', axis: 'y', amp: 0.08, sp: 1.3 }] }
    ];
    if (L >= 4) parts.push({ name: 'tours', b: tc, parent: 'body', pivot: [0, 8.2, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.1, sp: 1.1 }] });
    if (L >= 5) parts.push({ name: 'jets', b: je, parent: 'body', pivot: [0, 0.2, 0], anim: [{ k: 'scl', axis: 'y', amp: 0.12, sp: 3.1 }] });
    if (dor) parts.push({ name: 'couronne', b: cr, parent: 'body', pivot: [0, haut - 0.55, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.6 }] });
    return {
      parts,
      bake: { ground: 0.1, groundH: 0.5 },
      col,
      marche,
      porte: [0, 9.4],
      lab: [0, haut + 1.4, 0],
      autels,
      coeur: [0, YF + YH, 0],
      yf: YF,
      voir: autels.map(A => {
        const p = pol(A.a, RA - 1.4);
        return { k: 'autel', i: A.e, a: p, r: 1.25 };
      }),
      haut,
      rad: 8.5
    };
  };
  MODELS['vil.elem'] = temple;

  const lire = ctx => {
    const o = {};
    let v = ctx.ma;
    if (typeof v === 'number' || (typeof v === 'string' && /^-?\d+$/.test(v))) {
      for (const e of ELK) o[e] = +v;
      return o;
    }
    if (typeof v === 'string') {
      const q = {};
      for (const s of v.split(',')) {
        const [k, n] = s.split(':');
        q[k] = +n;
      }
      v = q;
    }
    for (const e of ELK) o[e] = v && Number.isFinite(+v[e]) ? Math.max(-1, Math.min(10, Math.round(+v[e]))) : -1;
    return o;
  };
  MODELS['elem.autels'] = ctx => {
    const ma = lire(ctx),
      YF = Number.isFinite(+ctx.y) ? +ctx.y : 0.42,
      SY = Number.isFinite(+ctx.sy) ? +ctx.sy : 1.48,
      b = K.make(1411),
      fl = K.make(1412),
      vo = K.make(1413),
      orb = K.make(1414),
      yb = YF + YT;
    ELK.forEach((e, i) => {
      const a = AA(i),
        [x, z] = pol(a, RA),
        E = K.EL[e],
        L = ma[e],
        f = Math.max(0, L) / 10,
        ry = a + PI;
      b.group({ p: [x, YF, z], r: [0, ry, 0] }, b => {
        for (let k = 0; k < 10; k++) {
          const t = PI + ((k - 4.5) * PI) / 5.4;
          b.add(K.oct(0.05), { p: [Math.sin(t) * 0.6, YT + 0.05, Math.cos(t) * 0.6], s: [1, 1.3, 1], c: k < L ? E.main : 0x5a5662, c2: k < L ? E.glow : 0x6e6a76, ch: k < L ? 'g' : 'm', jit: 0 });
        }
        if (L < 0) {
          b.add(K.cyl(0.5, 0.53, 0.14, 8), { p: [0, YT + 0.07, 0], c: 0x8d8796, c2: 0xa7a1b0, jit: 0.04 });
          for (const r of [PI / 4, -PI / 4]) b.add(K.box(1.12, 0.05, 0.09), { p: [0, YT + 0.15, 0], r: [0, r, 0], c: FER, ch: 's', jit: 0 });
          b.add(K.cyl(0.13, 0.13, 0.05, 10), { p: [0, YT + 0.05, 0.53], r: [PI / 2, 0, 0], c: LAI, c2: LAIL, ch: 's', jit: 0 });
          b.add(K.box(0.04, 0.09, 0.03), { p: [0, YT + 0.04, 0.565], c: 0x1e1a16, jit: 0 });
          b.add(K.box(0.6, 0.7, 0.06), { p: [0, SY, -0.86], c: 0x77727f, c2: 0x8f8a99, jit: 0.04 });
          for (let k = 0; k < 7; k++) b.add(K.torus(0.05, 0.014, 3, 6), { p: [-0.3 + k * 0.1, SY + 0.05 - 0.06 * Math.sin((k / 6) * PI), -0.81], r: [0, k % 2 ? PI / 2 : 0, 0], c: FER, ch: 's', jit: 0 });
          return;
        }
        SH.motif(b, e, { p: [0, SY - 0.28, -0.84], s: 0.85 });
        if (L === 0) {
          b.add(K.ico(0.07, 0), { p: [0, YT + 0.03, 0], c: E.dark, c2: E.main, ch: 'g', jit: 0 });
          return;
        }
        b.add(K.cyl(0.3, 0.44, 2.4, 8, { open: true }), { p: [0, YT + 1.25, 0], c: K.mix(0x000000, E.light, 0.08 + 0.22 * f), c2: 0x000000, ch: 'x', jit: 0 });
        if (e === 'feu') {
          SH.flame(b, { p: [0, YT, 0], s: 0.6 + 1.0 * f });
          const n = L >= 4 ? Math.min(7, L - 2) : 0;
          for (let k = 0; k < n; k++) {
            const t = (k * 2 * PI) / n,
              h = 0.25 + 0.25 * f;
            b.add(K.cone(0.07, h, 5), { p: [Math.sin(t) * 0.32, YT + h / 2, Math.cos(t) * 0.32], r: [0.2 * Math.cos(t), t, -0.2 * Math.sin(t)], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          }
          if (L >= 6) for (let k = 0; k < L - 3; k++) fl.add(K.ico(0.03, 0), { p: [x + Math.sin(k * 2.4) * 0.35, YF + YT + 0.7 + ((k * 0.37) % 1) * 0.9, z + Math.cos(k * 2.4) * 0.35], c: E.light, c2: E.glow, ch: 'g', jit: 0 });
        } else if (e === 'eau') {
          b.add(K.cyl(0.42, 0.42, 0.04, 10), { p: [0, YT + 0.02, 0], c: E.main, c2: E.light, ch: 's', jit: 0 });
          const h = 0.3 + 0.9 * f;
          b.add(K.cone(0.06 + 0.04 * f, h, 6), { p: [0, YT + h / 2, 0], c: E.light, c2: E.glow, ch: 'x', jit: 0 });
          for (let k = 0; k < 2 + Math.ceil(L / 2); k++) {
            const t = k * 2.4,
              r = 0.28 + 0.1 * (k % 3);
            fl.add(K.sph(0.035 + 0.015 * (k % 2), 6, 4), { p: [x + Math.sin(t) * r, YF + YT + 0.3 + ((k * 0.41) % 1) * (0.4 + 0.6 * f), z + Math.cos(t) * r], c: E.light, c2: E.glow, ch: 's', flat: false, jit: 0 });
          }
          if (L >= 6) fl.add(K.sph(0.08 + 0.008 * L, 10, 7), { p: [x, YF + YT + 1.05 + 0.3 * f, z], c: E.main, c2: E.glow, ch: 's', flat: false, jit: 0 });
        } else if (e === 'bois') {
          if (L <= 2) SH.leaf(b, { p: [0, YT, 0], s: 0.9 + 0.3 * L });
          else {
            const h = 0.35 + 0.85 * f;
            b.add(K.tube(K.curve([[0, YT, 0], [0.05, YT + h * 0.4, 0.03], [-0.04, YT + h * 0.75, -0.02], [0, YT + h, 0]], 6), [0.07, 0.06, 0.05, 0.045, 0.035, 0.028, 0.02], 5), { c: PAL.barkD, c2: PAL.bark, jit: 0.05 });
            const n = 1 + Math.floor(L / 2);
            for (let k = 0; k < n; k++) {
              const t = k * 2.4,
                r = k ? 0.16 + 0.03 * k : 0,
                s = 0.16 + 0.12 * f - 0.01 * k;
              b.add(K.ico(s, 1), { p: [Math.sin(t) * r, YT + h + 0.02 - 0.05 * k, Math.cos(t) * r], c: k % 2 ? E.dark : E.main, c2: E.light, jit: 0.08 });
            }
            if (L >= 5) for (let k = 0; k < L - 2; k++) b.add(K.ico(0.04, 0), { p: [Math.sin(k * 1.9) * 0.24, YT + h - 0.05 + 0.1 * Math.cos(k), Math.cos(k * 1.9) * 0.24], c: [0xff9ad0, 0xfff1a0, 0xffffff][k % 3], ch: 'g', jit: 0 });
            if (L >= 8) for (let k = 0; k < 8; k++) b.add(K.prism([[0, -0.1], [0.06, 0], [0, 0.12], [-0.06, 0]], 0.02), { p: [Math.sin((k * PI) / 4) * 0.5, YT + 0.04, Math.cos((k * PI) / 4) * 0.5], r: [-1.2, (k * PI) / 4, 0], c: E.main, c2: E.light, jit: 0 });
          }
        } else if (e === 'terre') {
          SH.crystal(b, { p: [0, YT - 0.02, 0], s: 0.7 + 0.9 * f });
          for (let k = 0; k < L; k++) {
            const t = k * 2.4 + 0.5,
              r = 0.42 + 0.06 * (k % 3);
            fl.add(K.rock(0.06 + 0.012 * L, 70 + k, 0), { p: [x + Math.sin(t) * r, YF + YT + 0.35 + ((k * 0.43) % 1) * (0.3 + 0.6 * f), z + Math.cos(t) * r], c: E.dark, c2: E.main, jit: 0.08 });
          }
          if (L >= 5) fl.add(K.oct(0.08 + 0.01 * L), { p: [x, YF + YT + 0.9 + 0.4 * f, z], s: [1, 1.5, 1], c: 0xffb347, c2: 0xffe0a0, ch: 'g', jit: 0 });
        } else if (e === 'elec') {
          const n = 2 + Math.floor(L / 3);
          for (let k = 0; k < n; k++) b.add(K.torus(0.16 - 0.012 * k, 0.035, 4, 10), { p: [0, YT + 0.06 + k * 0.08, 0], r: [PI / 2, 0, 0], c: LAI, c2: LAIL, ch: 's', jit: 0 });
          b.add(K.cyl(0.04, 0.06, n * 0.08 + 0.1, 6), { p: [0, YT + (n * 0.08 + 0.1) / 2, 0], c: FER, jit: 0 });
          const yo = YT + n * 0.08 + 0.16,
            ro = 0.08 + 0.07 * f;
          b.add(K.sph(ro, 8, 6), { p: [0, yo, 0], c: E.light, c2: E.glow, ch: 'g', flat: false, jit: 0 });
          const Z = [
            [-0.02, 0],
            [0.08, 0.3],
            [0.02, 0.3],
            [0.1, 0.62],
            [-0.06, 0.32],
            [0.0, 0.32],
            [-0.08, 0]
          ];
          for (let k = 0; k < 1 + Math.floor(L / 2); k++) {
            const t = (k * 2 * PI) / (1 + Math.floor(L / 2)) + 0.4,
              s = 0.55 + 0.6 * f;
            b.group({ p: [0, yo, 0], r: [0, t, 0] }, b => b.add(K.prism(Z, 0.03), { p: [0, 0, 0.02], r: [-0.9, 0, 0], s: [s, s, s], c: E.main, c2: E.glow, ch: 'g', jit: 0 }));
          }
        } else {
          const n = 2 + Math.round(L * 0.6),
            h = 0.4 + 1.0 * f;
          for (let k = 0; k < n; k++) {
            const u = k / Math.max(1, n - 1),
              r = 0.1 + 0.32 * u * (0.6 + 0.4 * f);
            vo.add(K.torus(r, 0.022, 3, 12), { p: [x, YF + YT + 0.08 + u * h, z], r: [PI / 2 + 0.25 * Math.sin(k * 1.7), 0, 0.25 * Math.cos(k * 1.3)], c: E.main, c2: E.glow, ch: 'g', jit: 0 });
          }
          for (let k = 0; k < Math.floor(L / 2); k++)
            vo.add(K.prism([[0, -0.08], [0.03, 0], [0, 0.08], [-0.03, 0]], 0.01), { p: [x + Math.sin(k * 2.2) * 0.38, YF + YT + 0.3 + ((k * 0.37) % 1) * h, z + Math.cos(k * 2.2) * 0.38], r: [0.4 * k, k, 1.2], c: 0xffffff, c2: E.light, ch: 'g', jit: 0 });
        }
      });
      const [ox, oz] = pol(a, 0.95);
      orb.add(K.oct(0.11), { p: [ox, YF + YH, oz], s: [1, 1.9, 1], c: L >= 0 ? E.main : 0x6e6a76, c2: L >= 0 ? E.glow : 0x8a8692, ch: L >= 0 ? 'g' : 'm', jit: 0 });
    });
    orb.add(K.torus(0.95, 0.015, 3, 24), { p: [0, YF + YH, 0], r: [PI / 2, 0, 0], c: 0x9c8cd8, ch: 'x', jit: 0 });
    const parts = [
      { name: 'body', b },
      { name: 'flotte', b: fl, parent: 'body', pivot: [0, YF + 1.5, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.6 }] },
      { name: 'orbite', b: orb, parent: 'body', pivot: [0, YF + YH, 0], anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }] }
    ];
    if (ma.vent > 0) {
      const [x, z] = pol(AA(ELK.indexOf('vent')), RA);
      parts.push({ name: 'vortex', b: vo, parent: 'body', pivot: [x, YF + YT, z], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 2.4 }] });
    }
    return { parts, bake: {}, ma };
  };
}
{
const {PAL,TAU}=K,PI=Math.PI,mix=K.mix,shade=K.shade,sin=Math.sin,cos=Math.cos;
const MARB=0xe9e4d8,MARBD=0xb9b2a8,MARBL=0xfbf8f0,NUIT=0x2c3a78,NUITD=0x1c2553,NUITL=0x4a5aa8,OR=PAL.gold,ORD=PAL.goldD,ORL=0xffe9a0;
const ROSE=0xf08fb8,ROSED=0xc45f8f,ROSEL=0xffd9ea,ROSEG=0xffb3d9,LUNE=0x8fd6ff,LUNEL=0xe6f6ff,LUNED=0x3f7fd8,ECO=0x4a3540,ECOL=0x7b5c62;

const mesh=(F,o={})=>{const v=[];for(const f of F)for(const x of K.face(f,o).v)v.push(x);return{v,n:null};};
const loft=(R,o={})=>{const F=[];for(let k=0;k<R.length-1;k++){const L=R[k],U=R[k+1],n=Math.max(L.length,U.length),m=o.open?n-1:n;for(let i=0;i<m;i++){const j=(i+1)%n;
      if(U.length===1)F.push([U[0],L[i],L[j]]);else if(L.length===1)F.push([U[i],L[0],U[j]]);else F.push([U[i],L[i],L[j]],[U[i],L[j],U[j]]);}}
  if(o.capT)F.push(R[R.length-1]);if(o.capB)F.push(R[0].slice().reverse());return mesh(o.inv?F.map(f=>f.slice().reverse()):F,o);};
const pol=(a,r,y)=>[sin(a)*r,y,cos(a)*r];                                     // point autour de l'axe Y (a = 0 → +Z)
const limb=(b,P,R,seg,c,c2,n,o={})=>b.add(K.tube(n?K.curve(P,n):P,R,seg,{open:o.open!==false}),Object.assign({c,c2,jit:.09},o.add||{}));
const vein=(sh,seed,n,r,dir=[0,-1,0])=>{const v=sh.v,N=v.length/3,rnd=K.rng(seed),P=i=>[v[i*3],v[i*3+1],v[i*3+2]],eq=(a,c)=>Math.abs(a[0]-c[0])+Math.abs(a[1]-c[1])+Math.abs(a[2]-c[2])<1e-5;
  let cur=null,bs=-1e9;for(let k=0;k<8;k++){const c=P(Math.floor(rnd()*N)),s=-(c[0]*dir[0]+c[1]*dir[1]+c[2]*dir[2])+rnd()*.6;if(s>bs){bs=s;cur=c;}}
  const path=[cur];for(let k=0;k<n;k++){let best=null;bs=-1e9;for(let i=0;i<N;i++)if(eq(P(i),cur)){const t=i-i%3;for(let q=0;q<3;q++){const c=P(t+q);if(eq(c,cur)||path.some(p=>eq(p,c)))continue;
        const l=Math.hypot(c[0]-cur[0],c[1]-cur[1],c[2]-cur[2]),s=((c[0]-cur[0])*dir[0]+(c[1]-cur[1])*dir[1]+(c[2]-cur[2])*dir[2])/l+rnd()*.9;if(s>bs){bs=s;best=c;}}}
    if(!best)break;path.push(best);cur=best;}
  return K.tube(path.map(p=>[p[0]*1.012,p[1]*1.012,p[2]*1.012]),path.map((p,i)=>i===0||i===path.length-1?r*.35:r),3);};
const marbre=(b,r,seed,det,o,nv=0,vl=5,vr=.035)=>{const sh=K.rock(r,seed,det,o.rough===undefined?.24:o.rough),tr={p:o.p,r:o.r,s:o.s};b.add(sh,Object.assign({c:o.c||MARBD,c2:o.c2||MARBL,jit:.07},tr));
  for(let i=0;i<nv;i++)b.add(vein(sh,seed*7+i*13,vl,vr/(typeof o.s==='number'?o.s:1),[sin(i*2.4)*.7,-1,cos(i*2.4)*.7]),Object.assign({c:ORD,c2:OR,ch:'s',jit:0},tr));return sh;};
const GLY=[[[0,-.5,0,.5],[0,.5,.32,.18],[0,.05,.32,-.27]],[[0,-.5,.3,0],[.3,0,0,.5],[0,.5,-.3,0],[-.3,0,0,-.5]],[[-.25,-.5,-.25,.5],[-.25,.5,.25,.1],[.25,.1,-.25,-.1]],
  [[0,-.5,0,.5],[-.3,.2,0,.5],[.3,.2,0,.5],[-.3,-.2,.3,-.2]],[[-.28,-.5,.28,.5],[.28,-.5,-.28,.5],[-.28,.5,.28,.5]]];
const glyph=(k,dbl,w=.1)=>{const F=[];for(const s of GLY[k%GLY.length]){const dx=s[2]-s[0],dy=s[3]-s[1],l=Math.hypot(dx,dy),px=-dy/l*w/2,py=dx/l*w/2;F.push([[s[0]+px,s[1]+py,0],[s[0]-px,s[1]-py,0],[s[2]-px,s[3]-py,0],[s[2]+px,s[3]+py,0]]);}return mesh(F,{dbl});};
const rune=(b,k,p,r,s,c=LUNE,dbl)=>b.add(glyph(k,dbl),{p,r,s,c,c2:LUNEL,ch:'g',jit:0});
const cristal=(b,p,h,r,rot,g,c=LUNE)=>b.add(K.lathe([[r*.7,0],[r,h*.68],[0,h]],5),{p,r:rot,c:g?c:mix(c,0xffffff,.35),c2:0xffffff,ch:g?'g':'s',jit:.08});

const R1=(b,g=.15,h=.6)=>({parts:[{name:'body',b}],bake:{ground:g,groundH:h}});

const celArbre0=()=>{const b=K.make(7001);
  limb(b,[[0,-.15,0],[.32,1.1,.1],[-.22,2.2,-.1],[.2,3.2,.12]],[.56,.42,.34,.31,.28,.25],5,ECO,ECOL,5);
  for(const a of[.6,2.9,4.6])limb(b,[pol(a,.3,.55),pol(a+.2,.85,.1),pol(a+.5,1.35,-.05)],[.2,.13,0],4,ECO,ECOL,0);          // racines
  const M=[[-2.0,4.3,.4,1.5,11],[1.9,4.7,-.5,1.65,12],[.1,5.7,.2,1.85,13],[.6,4.1,1.9,1.3,14],[-.7,4.4,-1.8,1.35,15],[3.0,3.6,1.0,1.0,16],[-2.9,3.3,-.7,.95,17]];
  for(const q of[M[0],M[1],M[3],M[4]])limb(b,[[.2,3.0,.1],[q[0]*.5,3.6,q[2]*.5],[q[0]*.9,q[1]-.3,q[2]*.9]],[.22,.15,.08],4,ECO,ECOL,0);   // charpentières
  M.forEach((q,i)=>b.add(K.rock(q[3],q[4],0,.2),{p:[q[0],q[1],q[2]],r:[i,i*2,0],s:[1.2,.62,1.2],c:i%2?ROSE:mix(ROSE,ROSED,.5),c2:ROSEL,jit:.1}));   // nuages de fleurs
  {const F=[];for(let i=0;i<29;i++){const q=M[i%7],a=b.rnd()*TAU,u=b.rnd()*1.5-.5,h=Math.sqrt(1-u*u*.6),r=q[3]*1.02,x=q[0]+sin(a)*h*r*1.2,y=q[1]+u*r*.62,z=q[2]+cos(a)*h*r*1.2,w=.11+b.rnd()*.08;
      F.push([[x+cos(a)*w,y,z-sin(a)*w],[x-cos(a)*w,y,z+sin(a)*w],[x+sin(a)*w*.5,y+w*1.5,z+cos(a)*w*.5]]);}
    b.add(mesh(F,{dbl:true}),{c:ROSEG,c2:0xffffff,ch:'g',jit:.08});}
  return R1(b);};
const celArbre1=()=>{const b=K.make(7002),TR=0xcfc4b4,TRL=0xf5efe2;
  limb(b,[[0,-.15,0],[-.15,1.6,.1],[.2,3.4,-.05],[0,5.2,.1],[.1,7.2,0]],[.5,.36,.3,.25,.2,.14],5,TR,TRL,5);
  const M=[[-1.9,3.6,.4,1.5,21],[2.0,4.5,-.5,1.7,22],[-1.3,5.6,-1.2,1.45,23],[1.4,6.3,1.1,1.5,24],[-.3,7.5,.2,1.9,25],[.3,8.6,-.1,1.0,26]];
  M.slice(0,4).forEach(q=>limb(b,[[.1,q[1]-1.5,0],[q[0]*.55,q[1]-.9,q[2]*.55],[q[0],q[1]-.15,q[2]]],[.16,.11,.06],4,TR,TRL,0));
  M.forEach((q,i)=>b.add(K.rock(q[3],q[4],0,.16),{p:[q[0],q[1],q[2]],r:[0,i*1.7,0],s:[1.15,.36,1.15],c:0xd9a83a,c2:i%2?OR:ORL,ch:'s',jit:.1}));   // plateaux dorés
  M.slice(1,4).forEach((q,i)=>b.add(K.rock(q[3]*.6,q[4]+9,0,.2),{p:[q[0]+.2,q[1]+.32,q[2]-.1],s:[1,.4,1],c:OR,c2:ORL,ch:'s',jit:.1}));
  for(const q of[[-2.6,3.0,.9],[2.9,3.9,-.2],[-1.9,5.0,-1.9],[2.2,5.7,1.6],[.8,6.8,-.9],[-1.2,6.9,1.2]])b.add(K.oct(.15),{p:q,s:[1,1.7,1],c:ORL,c2:0xffffff,ch:'g',jit:0});   // gouttes de lumière
  return R1(b);};
const celArbre2=()=>{const b=K.make(7003),F=[];
  limb(b,[[0,-.15,0],[-.3,1.0,.15],[.25,2.2,-.1],[0,3.5,0]],[.75,.55,.45,.4,.36,.3],6,0x2b2f52,0x59608f,5);
  for(const a of[1.2,3.4,5.3])limb(b,[pol(a,.4,.6),pol(a+.3,1.2,.05),pol(a+.5,1.8,-.05)],[.26,.15,0],4,0x2b2f52,0x59608f,0);
  b.add(K.rock(2.9,31,1,.14),{p:[0,4.9,0],s:[1.15,.62,1.15],c:NUIT,c2:0x6478c8,jit:.09});b.add(K.rock(1.5,32,0,.2),{p:[-.6,6.3,.4],s:[1.1,.6,1.1],c:NUIT,c2:0x6f84d8,jit:.09});
  for(let i=0;i<46;i++){const a=i/46*TAU+b.rnd()*.1,r=2.2+b.rnd()*1.1,y=4.6-(r-2.2)*.5,l=2.2+b.rnd()*2.0,w=.16+b.rnd()*.1,p=pol(a,r,y),t=pol(a+.05,r+.25,Math.max(.25,y-l));
    F.push([[p[0]+cos(a)*w,p[1],p[2]-sin(a)*w],[p[0]-cos(a)*w,p[1],p[2]+sin(a)*w],t]);}
  b.add(mesh(F,{dbl:true}),{c:0x9ff0ff,c2:NUIT,ch:'g',jit:.1});
  for(let i=0;i<7;i++){const a=i*.9+.3;b.add(K.oct(.13),{p:pol(a,2.3+(i%3)*.4,1.1+(i%4)*.5),s:[1,1.6,1],c:0xcffaff,ch:'g',jit:0});}   // lucioles
  return R1(b);};
MODELS['pay.cel.arbre']=ctx=>[celArbre0,celArbre1,celArbre2][(+ctx.v||0)%3]();

const celRoc0=()=>{const b=K.make(7101);
  marbre(b,1.5,3,1,{p:[0,1.25,0],s:[1.15,1,.95],r:[0,.4,.1]},3,5,.04);
  marbre(b,.8,5,0,{p:[1.5,.5,.7],s:[1,.8,1],r:[0,1,0]});
  cristal(b,[-1.25,.1,.9],1.5,.26,[.25,0,.4],false);cristal(b,[-1.0,.1,1.25],.9,.18,[.5,0,.1],true);
  rune(b,0,[.35,1.5,1.42],[-.25,.25,0],.7);
  return R1(b);};
const celRoc1=()=>{const b=K.make(7102);
  marbre(b,2.9,7,1,{p:[-.6,2.65,-.3],s:[1,1.05,.9],r:[0,.7,.08]},3,6,.06);
  marbre(b,1.9,9,1,{p:[2.2,1.3,.6],s:[1,.9,1],r:[.1,2,0]},1,5,.05);
  marbre(b,1.2,11,0,{p:[-2.6,.7,1.6],s:[1.1,.8,1],r:[0,.5,0]});
  b.group({p:[.9,0,2.5],r:[-.08,.25,.03]},b=>{b.add(K.box(1.3,3.4,.5,.8,.8),{p:[0,1.7,0],c:MARBD,c2:MARBL});b.add(K.box(1.15,.14,.5),{p:[0,3.45,0],c:ORD,c2:OR,ch:'s'});
    for(let i=0;i<3;i++)rune(b,i+1,[0,.9+i*.85,.26-i*.02],[0,0,0],.6);});
  cristal(b,[-2.3,1.2,2.0],2.2,.34,[.3,0,.35],false);cristal(b,[-1.7,1.0,2.4],1.3,.24,[.6,0,-.1],true);cristal(b,[3.2,1.8,-.4],1.7,.3,[-.2,0,-.55],false);cristal(b,[-.4,4.6,-.2],1.5,.3,[0,0,.2],true);
  return R1(b);};
const celRoc2=()=>{const b=K.make(7103);
  marbre(b,2.4,13,1,{p:[0,2.15,0],s:[1.2,.95,1.15],r:[0,.3,0]},2,5,.08);
  marbre(b,2.0,15,1,{p:[.2,5.4,-.1],s:[.9,2.0,.85],r:[0,1.2,.06]},2,6,.08);
  marbre(b,1.5,17,1,{p:[.55,9.6,-.2],s:[.7,2.1,.66],r:[0,2.5,.1]},2,6,.08);
  marbre(b,1.3,19,0,{p:[-2.3,.8,1.2],s:[1,.9,1]});marbre(b,1.0,21,0,{p:[2.4,.6,-1.3],s:[1,.8,1],r:[0,1,0]});
  cristal(b,[.85,11.9,-.25],2.0,.32,[0,0,-.1],true);                                             // la pointe : un cristal lumineux
  b.add(K.torus(2.6,.07,3,16),{p:[.3,7.2,-.1],r:[PI/2+.14,0,.1],c:ORD,c2:OR,ch:'s',jit:0});
  for(let i=0;i<6;i++){const a=i*TAU/6;rune(b,i,[.3+sin(a)*3.0,7.25+sin(a+1)*.4,-.1+cos(a)*3.0],[0,a,0],.75,LUNE,true);}
  for(const q of[[2.0,10.0,1.2,.3],[-1.6,8.9,-1.0,.24],[1.3,4.2,2.3,.28]])b.add(K.oct(q[3]),{p:[q[0],q[1],q[2]],s:[1,1.6,1],r:[.3,q[0],.2],c:MARB,c2:MARBL,jit:.08});
  cristal(b,[-2.2,.3,-1.4],2.0,.32,[-.3,0,.4],false);cristal(b,[2.5,.2,1.6],1.6,.28,[.35,0,-.4],false);cristal(b,[-1.2,.2,2.6],1.2,.22,[.5,0,.2],true);
  return R1(b);};
MODELS['pay.cel.roc']=ctx=>[celRoc0,celRoc1,celRoc2][(+ctx.v||0)%3]();

const celSol0=()=>{const b=K.make(7201),F=[];
  [[0,0,.95,0],[.28,.1,.7,1.3],[-.25,.18,.6,2.9],[.05,-.3,.5,4.4]].forEach((q,i)=>{const a=q[3],tx=q[0]+sin(a)*.28,tz=q[1]+cos(a)*.28;
    b.add(K.tube(K.curve([[q[0],-.03,q[1]],[q[0]+sin(a)*.05,q[2]*.7,q[1]+cos(a)*.05],[tx,q[2],tz]],2),[.035,.03,.02],3,{open:true}),{c:0x3f8a6a,c2:0x9fe0b8,jit:.06});
    b.add(K.cone(.13,.26,5),{p:[tx+sin(a)*.03,q[2]-.1,tz+cos(a)*.03],r:[.5*cos(a),0,-.5*sin(a)],c:i%2?ROSEG:LUNE,c2:0xffffff,ch:'g',jit:0});                   // clochette
    for(const k of[-1,1]){const l=a+k*1.3;F.push([[q[0],0,q[1]],[q[0]+sin(l)*.3+cos(l)*.08,.22,q[1]+cos(l)*.3-sin(l)*.08],[q[0]+sin(l)*.42,.1,q[1]+cos(l)*.42]]);}});
  b.add(mesh(F,{dbl:true}),{c:0x2f7a5e,c2:0x7fd6a6,jit:.1});
  return R1(b,.1,.3);};
const celSol1=()=>{const b=K.make(7202);
  b.add(K.box(.7,.16,.7,.85,.85),{p:[0,.08,0],c:MARBD,c2:MARB});b.add(K.cyl(.13,.17,.6,6,{open:true}),{p:[0,.46,0],c:MARBD,c2:MARBL});
  b.add(K.box(.62,.1,.62),{p:[0,.8,0],c:MARB,c2:MARBL});
  b.add(K.box(.34,.34,.34),{p:[0,1.02,0],c:0xffd98a,c2:0xfff4c8,ch:'g',jit:0});                                                    // la flamme, derrière ses montants
  for(const sx of[-1,1])for(const sz of[-1,1])b.add(K.box(.08,.36,.08),{p:[sx*.2,1.03,sz*.2],c:MARBD,c2:MARB});
  b.add(K.box(.86,.3,.86,0,0),{p:[0,1.36,0],c:NUIT,c2:NUITL});b.add(K.box(.9,.05,.9),{p:[0,1.215,0],c:ORD,c2:OR,ch:'s'});
  return R1(b,.1,.3);};
const celSol2=()=>{const b=K.make(7203),F=[];
  for(let i=0;i<16;i++){const a=i/16*TAU+b.rnd()*.3,h=.45+b.rnd()*.6,l=h*(.2+b.rnd()*.5),w=.05,r0=.05+b.rnd()*.2,sx=sin(a),cx=cos(a);
    F.push([[sx*r0+cx*w,-.02,cx*r0-sx*w],[sx*r0-cx*w,-.02,cx*r0+sx*w],[sx*(r0+l),h,cx*(r0+l)]]);}
  b.add(mesh(F,{dbl:true}),{c:NUITL,c2:0xbfe9ff,jit:.12});
  cristal(b,[.3,-.02,.1],.6,.1,[.2,0,-.35],true);cristal(b,[-.25,-.02,.25],.42,.08,[.4,0,.4],true);cristal(b,[.02,-.02,-.3],.5,.09,[-.4,0,.1],false);
  for(const q of[[.4,.75,.3],[-.3,.9,-.1],[.1,1.15,.15]])b.add(K.oct(.045),{p:q,c:0xeafcff,ch:'g',jit:0});                          // poussières de lune
  return R1(b,.1,.3);};
MODELS['pay.cel.sol']=ctx=>[celSol0,celSol1,celSol2][(+ctx.v||0)%3]();
const arche=(f,n,z,sx=1,sy=1,bruit=0,seed=1)=>{const R=[];for(let i=0;i<=n;i++){const q=f(i/n),k=1+bruit*K.hash3(i,Math.round(z*10),7,seed);R.push([q[0]*sx*k,q[1]*sy*(i&&i<n?k:1),z+(i&&i<n?bruit*2*K.hash3(i,3,Math.round(z*10),seed):0)]);}return R;};
const boyau=(b,R,c,c2)=>b.add(loft(R.map(r=>r.map(q=>[q[0],q[2],-q[1]])),{capB:true}),{r:[PI/2,0,0],c,c2,ch:'g',jit:.05});
MODELS['pay.cel.grotte']=ctx=>{const b=K.make(7301),lu=K.make(7302),CY=2.6,RG=2.2,T0=2.614,N=14,AR=0x4a4763,ARL=0x9a94ad;
  const fi=u=>{const t=-T0+2*T0*u;return[sin(t)*RG,CY+cos(t)*RG];},fo=u=>{const a=PI*(1-u);return[cos(a)*5.0,Math.pow(sin(a),.7)*6.5];};
  const I=[arche(fi,N,-3.6,.55),arche(fi,N,-1.6,1.1),arche(fi,N,1.2,1.15),arche(fi,N,2.6)];boyau(b,I,0x020308,0x151c3c);
  const O=[arche(fo,N,-4.0,.8,.82,.05,3),arche(fo,N,-1.2,1,1,.07,4),arche(fo,N,1.6,.96,.98,.07,5),arche(fo,N,2.7,.8,.93,.03,6)];
  b.add(loft(O,{inv:true,open:true}),{c:AR,c2:ARL,jit:.1});b.add(mesh([O[0]]),{c:AR,c2:ARL});b.add(loft([I[3],O[3]],{open:true}),{c:AR,c2:ARL,jit:.08});
  for(let i=0;i<16;i++){const t=-T0+(i+.5)/16*2*T0,x=sin(t)*2.62,y=CY+cos(t)*2.62;
    b.add(K.box(1.2,.84,.9+(i%2)*.12,.72,1),{p:[x,y,2.9],r:[0,0,PI-t],c:i%2?MARB:MARBL,c2:i%2?MARBD:MARB,jit:.05});
    if(i%2===0&&i>0&&i<15)rune(b,i/2,[sin(t)*2.66,CY+cos(t)*2.66,3.37],[0,0,-t],.46);}
  b.add(K.torus(RG+.02,.08,3,22,2*T0),{p:[0,CY,3.38],r:[0,0,PI/2-T0],c:ORD,c2:OR,ch:'s',jit:0});
  b.add(K.torus(3.06,.06,3,22,2*T0),{p:[0,CY,3.3],r:[0,0,PI/2-T0],c:ORD,c2:OR,ch:'s',jit:0});
  b.add(K.oct(.3),{p:[0,CY+3.2,3.3],s:[1,1.5,.7],c:LUNE,c2:0xffffff,ch:'g',jit:0});                 // gemme de clef
  b.add(K.box(3.6,.36,1.5),{p:[0,.18,3.5],c:MARBD,c2:MARB});b.add(K.box(2.7,.36,1.1),{p:[0,.54,3.2],c:MARBD,c2:MARBL});b.add(K.box(2.3,.06,.5),{p:[0,.73,3.1],c:NUIT,c2:NUITL});
  b.add(mesh([Array.from({length:12},(_,i)=>[sin(-i*TAU/12)*2.3,CY+cos(i*TAU/12)*2.3,1.6])],{dbl:true}),{c:0x02060f,c2:0x07183a,ch:'x',jit:0});
  for(const q of[[-1.9,.9,.6,1.3,-.5],[2.0,.9,-.4,1.6,.5],[-1.4,.8,-1.6,1.0,-.3],[1.2,.8,-2.2,1.2,.35]])cristal(b,[q[0],q[1],q[2]],q[3],.2,[0,0,q[4]],true);
  marbre(b,1.7,31,1,{p:[-4.4,1.2,2.6],s:[1,1,.9],r:[0,.4,0]},2,5,.06);marbre(b,1.4,33,1,{p:[4.5,.95,2.4],s:[1.1,.9,1],r:[0,2,0]},2,5,.06);marbre(b,.8,35,0,{p:[3.2,.5,3.9],s:[1,.8,1]});
  for(const q of[[-3.5,2.2,3.0,2.6,.36,.45],[-4.0,2.3,2.4,1.7,.28,.8],[-2.9,1.6,3.5,1.3,.22,.2],[3.7,1.9,2.9,2.2,.32,-.5],[4.4,1.8,2.3,1.4,.24,-.85],[-1.6,6.0,1.4,1.9,.3,.25],[-2.3,5.5,1.6,1.2,.22,.6],[2.9,5.0,1.5,1.5,.26,-.5]])
    cristal(b,[q[0],q[1],q[2]],q[3],q[4],[.15,0,q[5]],q[4]<.27);
  limb(b,[[1.6,5.8,.4],[1.9,6.5,.5],[1.5,7.2,.3]],[.2,.14,.08],4,0xcfc4b4,0xf5efe2,0);
  for(const q of[[2.4,6.8,.7,1.1,41],[.9,7.4,.2,1.2,42],[1.9,7.95,.1,.7,43]])b.add(K.rock(q[3],q[4],0,.16),{p:[q[0],q[1],q[2]],s:[1.15,.36,1.15],c:0xd9a83a,c2:ORL,ch:'s',jit:.1});
  lu.add(K.torus(.85,.2,4,9,PI*1.15),{p:[0,2.7,-.9],r:[0,0,PI*.42],c:LUNE,c2:0xffffff,ch:'g',jit:.04});lu.add(K.oct(.24),{p:[.45,3.0,-.9],s:[1,1.5,1],c:0xffffff,ch:'g',jit:0});
  lu.add(K.ico(1.5,0),{p:[0,2.7,-.9],c:0x071a40,ch:'x',jit:0});
  return{parts:[{name:'body',b},{name:'lune',b:lu,parent:'body',pivot:[0,2.7,-.9],anim:[{k:'rot',axis:'y',spin:true,sp:.6},{k:'pos',axis:'y',amp:.18,sp:1.2}]}],bake:{ground:.15,groundH:.6}};};
MODELS['pay.cel.monument']=ctx=>{const b=K.make(7401),as=K.make(7402),an=K.make(7403),fl=K.make(7404),PX=5.1,HA=19.5,RA=PX,CA=[0,15.2,0];
  b.add(K.cyl(7.4,7.7,.4,18),{p:[0,.2,0],s:[1,1,.66],c:MARBD,c2:MARB,jit:.05});b.add(K.cyl(3.4,3.6,.35,14),{p:[0,.57,0],c:NUITD,c2:NUIT});
  b.add(K.torus(2.7,.1,3,18),{p:[0,.77,0],r:[PI/2,0,0],c:LUNE,ch:'g',jit:0});b.add(K.torus(3.42,.07,3,18),{p:[0,.76,0],r:[PI/2,0,0],c:ORD,c2:OR,ch:'s',jit:0});
  for(let i=0;i<6;i++){const a=i*TAU/6+.3;rune(b,i,[sin(a)*1.9,.77,cos(a)*1.9],[-PI/2,0,-a],.8);}
  b.add(K.cyl(.5,1.1,CA[1]-2.6,8,{open:true}),{p:[0,(CA[1]-1)/2+.3,0],c:0x0b2a55,c2:0x020812,ch:'x',jit:0});
  for(const q of[[3.0,.3,1.2],[2.4,.6,1.0]])b.add(K.box(q[0],.3,q[2]),{p:[0,q[1]-.15,4.6-q[1]],c:MARBD,c2:MARB});   // marches
  b.sym(sd=>b.group({p:[sd*PX,0,0]},b=>{b.add(K.box(4.2,.8,4.2,.92,.92),{p:[0,.4,0],c:NUITD,c2:NUIT});b.add(K.box(3.6,.6,3.6,.9,.9),{p:[0,1.1,0],c:MARBD,c2:MARB});
    for(let k=0;k<5;k++){const y=1.4+k*3.44,r=1.62-k*.07;b.add(K.cyl(r-.07,r,3.44,10,{open:true,a0:k*.3}),{p:[0,y+1.72,0],c:k%2?MARB:MARBD,c2:k%2?MARBL:MARB,jit:.06});
      b.add(K.cyl(r+.1,r+.1,.3,10,{open:true,a0:k*.3}),{p:[0,y+.1,0],c:ORD,c2:OR,ch:'s',jit:.03});
      if(k<4)for(const f of[1,-1])rune(b,k+(sd>0?0:2)+(f>0?0:1),[0,y+1.8,f*(r+.03)],[0,f>0?0:PI,0],1.7);}
    b.add(K.box(3.9,.7,3.9,1,1),{p:[0,HA-.55,0],c:MARB,c2:MARBL});b.add(K.box(3.3,.5,3.3,1.18,1.18),{p:[0,HA-1.15,0],c:MARBD,c2:MARB});b.add(K.box(4.0,.14,4.0),{p:[0,HA-.13,0],c:ORD,c2:OR,ch:'s'});
    for(const q of[[sd*1.5,.3,2.2,2.8,.42,-sd*.25],[sd*.6,.3,2.6,1.6,.28,-sd*.05],[sd*1.6,.3,-2.1,2.2,.36,-sd*.3],[-sd*1.6,.6,2.4,1.3,.24,sd*.3]])cristal(b,[q[0],q[1],q[2]],q[3],q[4],[.2*Math.sign(q[2]),0,q[5]],q[4]<.3);}));
  const clav=(B,f,o={})=>B.add(K.box(2.25,1.7,2.6,.78,1),{p:[cos(f)*RA+(o.dx||0),HA+sin(f)*RA+(o.dy||0),o.dz||0],r:[o.rx||0,o.ry||0,f+PI/2+(o.rz||0)],c:o.c||MARBD,c2:o.c2||MARB,jit:.06});
  for(let i=0;i<6;i++){const f=PI-(i+.5)*.245;clav(b,f,{c:i%2?MARB:MARBD,c2:i%2?MARBL:MARB});if(i%2===0)b.add(K.box(.5,1.74,2.7),{p:[cos(f)*RA,HA+sin(f)*RA,0],r:[0,0,f+PI/2],c:NUIT,c2:NUITL});}
  for(let i=0;i<2;i++){const f=(i+.5)*.245;clav(b,f,{c:i%2?MARB:MARBD,c2:i%2?MARBL:MARB});}
  b.add(K.box(1.2,2.1,2.8,.7,1),{p:[cos(1.725)*RA,HA+sin(1.725)*RA+.05,0],r:[0,0,1.725+PI/2],c:ORD,c2:OR,ch:'s'});                   // clef d'or, au bord de la cassure
  b.add(K.box(2.0,1.5,2.3),{p:[4.4,1.05,5.0],r:[.2,.7,.25],c:MARBD,c2:MARB});b.add(K.cyl(1.4,1.4,2.2,10),{p:[-3.9,1.3,-4.6],r:[PI/2,.5,0],c:MARBD,c2:MARBL});   // claveau et tambour tombés
  [[.62,.5,.4,.3,.2,.25],[.9,.9,.9,-.5,-.3,.5],[1.17,.3,1.3,.6,.25,-.3],[1.43,-.2,.6,-.4,.4,.2]].forEach((q,i)=>clav(fl,q[0],{dx:q[1],dy:q[2],dz:q[3],rx:q[4],rz:q[5],c:i%2?MARB:MARBD,c2:MARBL}));
  for(const q of[[2.2,HA+6.6,1.4,.4],[4.6,HA+5.4,-1.2,.3],[.8,HA+7.0,-.9,.34],[3.4,HA+2.6,1.6,.26],[5.6,HA+3.4,.9,.22]])fl.add(K.oct(q[3]),{p:[q[0],q[1],q[2]],s:[1,1.4,1],r:[.4,q[0],.3],c:MARB,c2:MARBL,jit:.08});
  as.add(K.ico(1.25,1),{p:CA,c:0xffd46a,c2:0xfffbe0,ch:'g',jit:.06});as.add(K.ico(2.3,1),{p:CA,c:0x4a3408,ch:'x',jit:0});
  for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?1.3:2.1;as.add(K.cone(.3,l,4),{p:[CA[0]+sin(a)*(1.1+l/2),CA[1],CA[2]+cos(a)*(1.1+l/2)],r:[PI/2*cos(a),0,-PI/2*sin(a)],c:OR,c2:0xfffbe0,ch:'g',jit:0});}
  for(const sy of[1,-1])as.add(K.cone(.34,2.4,4),{p:[CA[0],CA[1]+sy*2.2,CA[2]],r:[sy>0?0:PI,0,0],c:OR,c2:0xfffbe0,ch:'g',jit:0});
  as.add(K.torus(3.0,.13,4,26),{p:CA,r:[PI/2-.5,0,0],c:ORD,c2:OR,ch:'s',jit:.03});for(let i=0;i<6;i++){const a=i*TAU/6;cristal(as,[CA[0]+cos(a)*3.0,CA[1]+sin(a)*3.0*cos(PI/2-.5)-.5,CA[2]-sin(a)*3.0*sin(PI/2-.5)],1.0,.2,[0,0,0],true,i%2?LUNE:ROSEG);}
  an.add(K.torus(3.9,.16,4,30),{p:CA,c:ORD,c2:OR,ch:'s',jit:.03});
  for(let i=0;i<10;i++){const a=i*TAU/10;if(i%2)an.add(K.oct(.3),{p:[CA[0]+cos(a)*3.9,CA[1]+sin(a)*3.9,CA[2]],s:[1,1,1.6],c:ROSEG,c2:0xffffff,ch:'g',jit:0});else rune(an,i/2,[CA[0]+cos(a)*4.45,CA[1]+sin(a)*4.45,CA[2]],[0,0,a-PI/2],.8,LUNE,true);}
  return{parts:[{name:'body',b},
    {name:'astre',b:as,parent:'body',pivot:CA,anim:[{k:'rot',axis:'y',spin:true,sp:.5},{k:'pos',axis:'y',amp:.35,sp:.9}]},
    {name:'anneau',b:an,parent:'body',pivot:CA,anim:[{k:'rot',axis:'x',spin:true,sp:.38},{k:'rot',axis:'y',spin:true,sp:-.23}]},
    {name:'blocs',b:fl,parent:'body',pivot:[2.5,HA+4,0],anim:[{k:'pos',axis:'y',amp:.4,sp:.7},{k:'rot',axis:'z',amp:.04,sp:.5}]}],bake:{ground:.15,groundH:.8}};};
const celFlot=v=>{const b=K.make(7501+v),R=v?2.7:3.1,AR=0x4a4763,ARL=0x9a94ad;
  b.add(K.cyl(R,R*.9,.5,10),{p:[0,-.25,0],c:0x5f8f86,c2:0xa6d6b4,jit:.06});
  b.add(K.lathe([[0,-R*1.4],[R*.3,-R*.8],[R*.7,-R*.3],[R*.93,-.45]],9),{c:AR,c2:ARL,jit:.09});
  for(let i=0;i<3;i++){const a=i*2.1+v;b.add(K.rock(R*.3,90+i+v*5,0,.25),{p:[sin(a)*R*.5,-R*(.42+i*.1),cos(a)*R*.5],c:AR,c2:ARL,jit:.08});
    cristal(b,[sin(a+1)*R*.62,-R*.42,cos(a+1)*R*.62],1.3+i*.4,.2,[PI+.15*cos(a),0,.15*sin(a)],i<2);}   // cristaux pendants
  if(!v){
    limb(b,[[-.6,-.1,-.2],[-.4,.9,-.1],[-.8,1.7,.1],[-.5,2.4,0]],[.3,.22,.18,.14],5,ECO,ECOL,0);
    const M=[[-1.5,2.8,.2,1.0,11],[.2,3.1,-.4,1.15,12],[-.6,3.7,.3,1.0,13],[-.7,2.6,1.1,.8,14]],F=[];
    M.forEach((q,i)=>b.add(K.rock(q[3],q[4],0,.2),{p:[q[0],q[1],q[2]],r:[i,i*2,0],s:[1.2,.62,1.2],c:i%2?ROSE:mix(ROSE,ROSED,.5),c2:ROSEL,jit:.1}));
    for(let i=0;i<14;i++){const q=M[i%4],a=b.rnd()*TAU,u=b.rnd()*1.4-.4,h=Math.sqrt(1-u*u*.6),r=q[3]*1.02,x=q[0]+sin(a)*h*r*1.2,y=q[1]+u*r*.62,z=q[2]+cos(a)*h*r*1.2,w=.1+b.rnd()*.07;
      F.push([[x+cos(a)*w,y,z-sin(a)*w],[x-cos(a)*w,y,z+sin(a)*w],[x+sin(a)*w*.5,y+w*1.5,z+cos(a)*w*.5]]);}
    b.add(mesh(F,{dbl:true}),{c:ROSEG,c2:0xffffff,ch:'g',jit:.08});
    for(const q of[[1.5,-.9,2.6],[2.0,.5,1.3]]){b.add(K.cyl(.3,.34,q[2],7,{open:true}),{p:[q[0],q[2]/2,q[1]],c:MARBD,c2:MARBL});b.add(K.cyl(.3,.24,.2,7),{p:[q[0],q[2]+.08,q[1]],r:[.25,0,.2],c:MARB});b.add(K.box(.9,.2,.9),{p:[q[0],.1,q[1]],c:MARBD,c2:MARB});}
    b.add(K.cyl(.3,.3,.8,7),{p:[.6,.3,1.9],r:[PI/2,.6,0],c:MARBD,c2:MARBL});
    b.add(K.torus(.42,.05,3,8),{p:[1.5,2.0,-.9],r:[PI/2,0,0],c:ORD,c2:OR,ch:'s',jit:0});
    b.group({p:[-1.7,0,-1.4],r:[-.06,.9,.05]},b=>{b.add(K.box(.8,1.7,.3,.75,.8),{p:[0,.85,0],c:MARBD,c2:MARBL});rune(b,1,[0,1.15,.16],[0,0,0],.45);rune(b,3,[0,.55,.17],[0,0,0],.45);});
  }else{
    b.add(K.cyl(1.35,1.35,.08,8),{p:[.2,.03,.5],c:LUNED,c2:LUNE,ch:'s',jit:.05});
    {const P=[[.2,.08,1.5,.7],[.2,.05,2.55,.75],[.2,-.8,2.95,.7],[.2,-2.6,3.05,.55],[.2,-4.3,3.0,.3]],F=[];
      for(let i=0;i<4;i++){const a=P[i],c=P[i+1];F.push([[a[0]-a[3],a[1],a[2]],[c[0]-c[3],c[1],c[2]],[c[0]+c[3],c[1],c[2]],[a[0]+a[3],a[1],a[2]]]);}
      b.add(mesh(F,{dbl:true}),{c:0xffffff,c2:LUNE,ch:'s',jit:.08});
      b.add(mesh(F.slice(1).map(f=>[[f[0][0]+.3,f[0][1],f[0][2]+.04],[f[1][0]+.25,f[1][1],f[1][2]+.04],[f[1][0]+.42,f[1][1],f[1][2]+.04],[f[0][0]+.5,f[0][1],f[0][2]+.04]]),{dbl:true}),{c:0xffffff,c2:LUNEL,ch:'g',jit:0});}
    for(const q of[[-.2,-4.1,2.95,1.0,.3],[.5,-4.3,3.0,1.3,-.2],[.2,-4.0,3.2,.8,0]])cristal(b,[q[0],q[1],q[2]],q[3],.16,[PI,0,q[4]],true);     // stalactites au bout de la chute
    b.add(K.torus(1.15,.2,4,10),{p:[-.5,1.25,-.9],r:[0,.5,0],c:MARBD,c2:MARBL,jit:.06});b.add(K.torus(.93,.05,3,10),{p:[-.5,1.25,-.9],r:[0,.5,0],c:ORD,c2:OR,ch:'s',jit:0});
    b.add(K.oct(.26),{p:[-.5,1.3,-.9],s:[1,1.5,1],c:LUNE,c2:0xffffff,ch:'g',jit:0});b.add(K.box(1.9,.2,.8),{p:[-.5,.1,-.9],r:[0,.5,0],c:MARBD,c2:MARB});
    cristal(b,[1.6,-.05,-1.0],1.9,.3,[.1,0,-.3],false);cristal(b,[1.9,-.05,-.4],1.1,.2,[.3,0,-.5],true);cristal(b,[-2.0,-.05,.6],1.4,.24,[.1,0,.4],false);
    limb(b,[[-1.4,-.1,1.3],[-1.6,.9,1.4],[-1.3,1.8,1.3]],[.16,.11,.06],4,0xcfc4b4,0xf5efe2,0);
    for(const q of[[-1.8,1.7,1.6,.8,41],[-1.0,2.2,1.2,.9,42]])b.add(K.rock(q[3],q[4],0,.16),{p:[q[0],q[1],q[2]],s:[1.15,.36,1.15],c:0xd9a83a,c2:ORL,ch:'s',jit:.1});}
  return{parts:[{name:'body',b}],bake:{}};};
MODELS['pay.cel.flot']=ctx=>celFlot((+ctx.v||0)%2);
}
{
const {PAL,TAU}=K,PI=Math.PI;
const NOIRC=0x15181d,OR=PAL.gold,ORD=PAL.goldD;
const PEAUX=[PAL.skin,0xc68e60,0xf2cfaa,0x9a6a45];
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const HY=1.45,HR=.21;                       // centre et rayon de la tête
const tete=(b,sk)=>{b.add(K.sph(HR,7,4),{p:[0,HY,0],s:[1,.96,1],c:sk,flat:false,jit:0});
  b.sym(sd=>b.add(K.oct(.034),{p:[sd*.078,HY+.025,-.186],s:[1,1.3,.5],c:NOIRC,jit:0}));
  b.add(K.cone(.028,.065,4),{p:[0,HY-.025,-.21],r:[-PI/2,0,0],c:K.shade(sk,.86),jit:0});
  b.add(K.box(.085,.016,.02),{p:[0,HY-.085,-.178],c:K.shade(sk,.5),jit:0});};
const jambe=(l,sd,o)=>{const x=sd*.115;l.add(K.box(.15,.11,.28,.86,.75),{p:[x,.055,-.03],c:o.bot,jit:.04});
  l.add(K.cyl(.082,.07,.52,5,{open:true}),{p:[x,.36,0],c:o.jam,c2:o.jam2||o.jam});
  if(o.rev!==undefined)l.add(K.cyl(.092,.08,.07,5,{open:true}),{p:[x,.15,0],c:o.rev,jit:0});};
const bras=(a,sd,x,o)=>{a.add(K.cyl(.074,.062,.4,5),{p:[sd*x,1.0,0],c:o.man,c2:o.man2||o.man});
  if(o.rev!==undefined)a.add(K.cyl(.07,.07,.06,5,{open:true}),{p:[sd*x,.83,0],c:o.rev,jit:0});
  a.add(K.ico(.068,0),{p:[sd*x,.755,-.008],s:[.85,1,1],c:o.main,jit:.04});};
const buste=(b,G,c,c2)=>b.add(K.cyl(.25*G,.215*G,.62,6,{a0:PI/6}),{p:[0,.93,0],s:[1,1,.8],c,c2:c2===undefined?c:c2,jit:.05});
const anneau=(b,y,rt,rb,h,c,o={})=>b.add(K.cyl(rt,rb,h,o.seg||6,{open:true,a0:PI/6}),{p:[0,y,o.z||0],s:[1,1,o.sz||.8],c,c2:o.c2===undefined?c:o.c2,ch:o.ch||'m',jit:o.jit===undefined?.04:o.jit});

const FER=PAL.iron,FERL=PAL.ironL,ACIER=PAL.steel,BOISO=PAL.wood,BLEUG=0x3a5aa8;
const casque=b=>{b.add(K.dome(HR+.035,8,3),{p:[0,HY+.03,0],c:FERL,c2:ACIER,jit:0});b.add(K.cyl(HR+.05,HR+.05,.035,8,{open:true}),{p:[0,HY+.03,0],c:FER,jit:0});
  b.add(K.box(.04,.12,.3),{p:[0,HY+.24,.02],c:0xd9503f,jit:.03});};
const tabard=(b,G)=>{b.add(K.box(.3*G,.46,.035),{p:[0,.98,-.17*G],c:BLEUG,c2:0x4a6ac8,jit:.02});b.add(K.oct(.05),{p:[0,1.06,-.19*G],s:[1,1.2,.5],c:OR,jit:0});};
function outil(o,b,aL,aR,ax,G){
  if(o==='pioche'){aR.add(K.cyl(.022,.022,.68,5),{p:[ax,.47,-.04],c:BOISO,jit:.03});                  // manche de bois, tête de fer pointue des deux côtés
    aR.add(K.box(.055,.06,.42),{p:[ax,.15,-.04],c:FER,c2:FERL,jit:0});
    for(const sz of[1,-1])aR.add(K.cone(.03,.14,4),{p:[ax,.15,-.04+sz*.27],r:[sz*PI/2,0,0],c:ACIER,jit:0});
    aL.add(K.cyl(.024,.024,.1,5),{p:[-ax,.72,-.03],c:BOISO,jit:0});}
  else if(o==='marteau'){aR.add(K.cyl(.02,.02,.44,5),{p:[ax,.55,-.04],c:BOISO,jit:.03});              // marteau de forgeron, tablier de cuir
    aR.add(K.box(.1,.1,.22),{p:[ax,.33,-.04],c:FER,c2:FERL,jit:0});
    b.add(K.box(.3*G,.5,.03),{p:[0,.72,-.18*G],c:0x6b4320,c2:0x8a5a2b,jit:.03});}
  else if(o==='balance'){aR.add(K.box(.02,.14,.02),{p:[ax,.66,-.02],c:PAL.bronze,jit:0});           // balance à deux plateaux, pendue à la main
    aR.add(K.box(.36,.025,.025),{p:[ax,.59,-.02],c:PAL.bronzeL,jit:0});
    for(const sx of[1,-1]){aR.add(K.box(.008,.12,.008),{p:[ax+sx*.16,.53,-.02],c:PAL.bronze,jit:0});
      aR.add(K.cyl(.075,.055,.025,8),{p:[ax+sx*.16,.47,-.02],c:OR,c2:ORD,jit:0});}
    b.add(K.cyl(.27*G,.3*G,.06,6,{open:true,a0:PI/6}),{p:[0,.78,0],s:[1,1,.8],c:0x2f8a5c,jit:0});}        // une ceinture verte de marchande
  else if(o==='sac'){b.add(K.sph(.2,6,5),{p:[0,1.02,.2*G+.05],s:[1,1.25,.8],c:0xb58a52,c2:0xcfa56a,jit:.06});   // le sac de minerai sur le dos, sa sangle
    b.add(K.box(.05,.62,.04),{p:[0,1.05,0],r:[0,0,.55],s:[1,1,1],c:0x6b4320,jit:0});
    for(let i=0;i<3;i++)b.add(K.oct(.045),{p:[(i-1)*.08,1.27,.2*G+.02],c:0x8fd6ff,ch:'g',jit:0});}            // des éclats d'étoile qui dépassent
  else if(o==='garde'){casque(b);tabard(b,G);                                                           // casque, tabard bleu, lance et bouclier rond
    aR.add(K.cyl(.02,.02,1.9,5),{p:[ax,.92,-.05],c:BOISO,jit:.02});aR.add(K.cone(.045,.2,4),{p:[ax,1.96,-.05],c:ACIER,jit:0});
    aL.add(K.cyl(.23,.23,.05,10),{p:[-ax-.07,.86,-.02],r:[0,0,PI/2],c:BLEUG,c2:0x4a6ac8,jit:0});
    aL.add(K.cyl(.07,.07,.07,8),{p:[-ax-.1,.86,-.02],r:[0,0,PI/2],c:OR,jit:0});}
  else if(o==='troupe'){casque(b);tabard(b,G);                                                          // casque, tabard, épée et petit bouclier
    aR.add(K.box(.05,.62,.016),{p:[ax,.36,-.06],c:ACIER,c2:0xe8eef2,ch:'s',jit:0});
    aR.add(K.box(.17,.03,.045),{p:[ax,.69,-.06],c:OR,jit:0});
    aL.add(K.cyl(.17,.17,.045,8),{p:[-ax-.07,.86,-.02],r:[0,0,PI/2],c:0xd9503f,c2:0xe86a4f,jit:0});}
}
MODELS['pnj.villageois']=ctx=>{const th=1,v=borne(Math.round(+ctx.v||0),0,2),b=K.make(800+th*10+v),lL=K.make(801+th*10+v),lR=K.make(802+th*10+v),aL=K.make(803+th*10+v),aR=K.make(804+th*10+v);
  const G=[1,1.16,.9][v],sk=PEAUX[(th*2+v)%4];let L,A;     // G : corpulence · L, A : habits des jambes et des bras
  {   // ---------------- Céleste : toge claire, galons d'or
    const T=[0xf3ecdc,0xdfe6f6,0xf2dfe6][v],TD=K.shade(T,.8),AC=[OR,0x4a5aa8,0xc9952a][v];
    buste(b,G,TD,T);anneau(b,.55,.215*G,.3*G,.34,TD,{c2:T});                                         // toge : buste et jupe longue
    anneau(b,.4,.305*G,.31*G,.045,OR,{jit:0});anneau(b,.74,.225*G,.225*G,.06,OR,{jit:0});            // ourlet et ceinture d'or
    b.add(K.box(.13,.6,.05),{p:[.02,.98,-.158*G],r:[0,0,.5],c:AC,jit:.03});                           // drapé en travers du buste
    b.add(K.oct(.05),{p:[-.17*G,1.21,-.14*G],s:[1,1,.6],c:OR,jit:0});                                  // agrafe à l'épaule
    tete(b,sk);
    if(v===0){b.add(K.dome(HR+.012,7,2),{p:[0,HY+.03,.02],c:0x6a4a2c,jit:.05});                        // cheveux bruns, couronne de laurier d'or
      b.add(K.cyl(.215,.225,.04,7,{open:true}),{p:[0,HY+.09,.02],r:[.18,0,0],c:OR,jit:0});
      b.sym(sd=>b.add(K.cone(.03,.09,3),{p:[sd*.19,HY+.14,-.05],r:[-.5,0,-sd*.3],c:OR,jit:0}));
    }else if(v===1){b.add(K.dome(HR+.03,7,3),{p:[0,HY+.02,.03],s:[1,1,1.05],c:0x3a4a98,c2:0x4a5aa8,jit:.04});   // voile bleu nuit galonné, corpulente
      b.add(K.box(.36,.4,.05,.8,1),{p:[0,HY-.2,.19],r:[.15,0,0],c:0x3a4a98});
      b.add(K.cyl(.243,.243,.03,7,{open:true}),{p:[0,HY+.03,.03],c:OR,jit:0});
      b.add(K.oct(.035),{p:[0,HY+.13,-.2],s:[1,1.3,.6],c:OR,jit:0});
    }else{b.add(K.cyl(.19,.215,.07,7,{open:true}),{p:[0,HY+.03,.03],c:PAL.white,jit:.03});               // ancien : couronne de cheveux blancs, barbe, diadème
      b.add(K.cone(.11,.24,5),{p:[0,HY-.2,-.13],r:[PI-.25,0,0],c:PAL.white,c2:0xd8d4c8,jit:.04});
      b.add(K.cyl(.2,.2,.03,7,{open:true}),{p:[0,HY+.115,0],r:[.2,0,0],c:OR,jit:0});b.add(K.oct(.035),{p:[0,HY+.15,-.19],c:0x7ff3ff,jit:0});
      b.add(K.prism([[-.2,0],[.2,0],[.27,.75],[-.27,.75]],.03),{p:[0,1.2,.21*G],r:[PI/2-.12,0,0],c:0xc9952a,c2:OR,jit:.05});}   // cape d'or dans le dos
    L={jam:sk,bot:[0xb58652,0x8f6236,0xb58652][v],rev:OR};A={man:sk,man2:T,rev:OR,main:sk};
  }
  jambe(lL,-1,L);jambe(lR,1,L);const ax=.25*G+.07;bras(aL,-1,ax,A);bras(aR,1,ax,A);
  outil(ctx.o,b,aL,aR,ax,G);
  const an=ph=>[{k:'rot',axis:'x',amp:.5,sp:6,ph}];
  return{parts:[{name:'corps',b},
      {name:'legL',b:lL,parent:'corps',pivot:[-.115,.62,0],anim:an(0)},{name:'legR',b:lR,parent:'corps',pivot:[.115,.62,0],anim:an(PI)},
      {name:'armL',b:aL,parent:'corps',pivot:[-ax,1.2,0],anim:an(PI)},{name:'armR',b:aR,parent:'corps',pivot:[ax,1.2,0],anim:an(0)}],
    bake:{ground:.1,groundH:.3,map:{s:'m',x:'g'}},h:1.7,r:.35};};

const renard=()=>{const b=K.make(861),t=K.make(862),q=K.make(863),W=0xf6f3ea,WD=0xcfd6e6,LU=0x9ff6ff;   // renard blanc à queue lumineuse (≈ 0,6 m)
  b.add(K.sph(.16,6,4),{p:[0,.3,.06],s:[1,1,1.85],c:WD,c2:W,flat:false,jit:0});
  b.add(K.cone(.13,.2,5),{p:[0,.32,-.2],r:[-1.9,0,0],c:W,jit:.04});                                           // jabot
  for(const sd of[1,-1])for(const z of[-.14,.26]){b.add(K.cyl(.04,.032,.2,4,{open:true}),{p:[sd*.085,.12,z],c:W,c2:WD});b.add(K.box(.07,.04,.1,.8,.8),{p:[sd*.085,.02,z-.015],c:0x3a4a78,jit:0});}   // pattes aux bouts bleu nuit
  b.add(K.cyl(.1,.11,.035,6,{open:true}),{p:[0,.37,-.2],r:[-.6,0,0],c:OR,jit:0});                              // collier d'or
  t.add(K.sph(.125,6,4),{p:[0,.47,-.3],s:[1,.92,1],c:W,flat:false,jit:0});
  t.add(K.cone(.07,.17,5),{p:[0,.44,-.44],r:[-PI/2-.1,0,0],c:W,c2:WD,jit:.03});t.add(K.oct(.024),{p:[0,.435,-.53],c:NOIRC,jit:0});
  t.sym(sd=>{t.add(K.cone(.05,.15,4),{p:[sd*.075,.6,-.27],r:[.1,0,-sd*.25],c:W,c2:0x3a4a78,jit:.03});t.add(K.oct(.024),{p:[sd*.06,.495,-.405],s:[.6,1.2,.6],c:0xffcf5a,ch:'g',jit:0});});
  q.add(K.tube([[0,.33,.33],[0,.4,.52],[0,.53,.66],[0,.64,.69]],[.05,.11,.115,.08],5),{c:WD,c2:W,jit:.04});
  q.add(K.tube([[0,.63,.69],[0,.74,.68],[0,.83,.62]],[.085,.06,0],5),{c:LU,c2:0xffffff,ch:'g',jit:0});
  return{parts:[{name:'corps',b},{name:'tete',b:t,parent:'corps',pivot:[0,.4,-.22],anim:[{k:'rot',axis:'x',amp:.1,sp:2.2},{k:'rot',axis:'y',amp:.25,sp:.9}]},
    {name:'queue',b:q,parent:'corps',pivot:[0,.33,.33],anim:[{k:'rot',axis:'y',amp:.45,sp:3.5}]}],bake:{ground:.1,groundH:.2},h:.9};};
MODELS['pnj.animal']=ctx=>renard();
MODELS['pnj.guide']=ctx=>{const r=MODELS['pnj.villageois']({v:0}),b=r.parts[0].b,aR=r.parts[4].b,BLEU=0x3fa7c9;
  b.add(K.cyl(.31,.31,.035,10),{p:[0,HY+.175,0],c:OR,jit:0});
  b.add(K.cone(.2,.44,8),{p:[0,HY+.4,0],c:OR,c2:ORD,jit:.02});
  b.add(K.oct(.075),{p:[0,HY+.7,0],c:0xfff3b0,ch:'g',jit:0});
  b.add(K.cyl(.2,.22,.11,6,{open:true,a0:PI/6}),{p:[0,1.21,0],s:[1,1,.82],c:BLEU,jit:.03});
  b.add(K.box(.09,.3,.04),{p:[.09,1.02,-.19],r:[0,0,-.12],c:BLEU,jit:.02});
  aR.add(K.box(.21,.27,.07),{p:[.32,.73,-.11],r:[.25,0,0],c:0x7a3b2e,jit:.02});aR.add(K.box(.17,.23,.075),{p:[.32,.73,-.11],r:[.25,0,0],c:0xf3ead2,jit:0});
  return r;};
}
{
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vSc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vN = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const moy = L => vSc(L.reduce(vAdd, [0, 0, 0]), 1 / L.length);
  const forme = (o, T, lisse) => {
    const v = [],
      F = [];
    for (const t of T) {
      let a = t[0],
        b = t[1],
        c = t[2];
      const n = vX(vSub(b, a), vSub(c, a));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-9) continue;
      if (vDot(n, t[3]) < 0) {
        const q = b;
        b = c;
        c = q;
      }
      F.push([a, b, c]);
      for (const p of [a, b, c]) v.push(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    }
    if (!lisse) return { v, n: null };
    const cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      fn = F.map(f => vX(vSub(f[1], f[0]), vSub(f[2], f[0]))),
      un = fn.map(vN),
      voisins = new Map(),
      n = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!voisins.has(k)) voisins.set(k, []);
        voisins.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of voisins.get(cle(p))) if (vDot(un[i], un[j]) > 0.5) m = vAdd(m, fn[j]);
        n.push(...vN(m));
      })
    );
    return { v, n };
  };
  const mel = (a, b, t) =>
    typeof a[0] === 'number' ? a.map((x, k) => x + (b[k] - x) * t) : a.map((p, k) => mel(p, b[k], t));
  const couper = (L, f, fermee, garde = []) => {
    const n = L.length,
      out = [];
    L.forEach((p, i) => {
      if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
      else out.push(mel(p, L[(i + n - 1) % n], f), mel(p, L[(i + 1) % n], f));
    });
    return out;
  };
  const adoucir = (R, f, tours) => {
    let A = R;
    for (let t = 0; t < tours; t++) A = A.map(r => couper(r, f, true));
    const bout = r => {
      const c = moy(r);
      return r.map(() => c);
    };
    return couper([bout(A[0]), ...A, bout(A[A.length - 1])], f, false);
  };
  const arrondir = (R, r, o = {}) => {
    const t = (p, q, d) => Math.min(0.45, d / (Math.hypot(...vSub(p, q)) || 1)),
      coupe = (L, d, fermee, garde = []) => {
        const n = L.length,
          out = [];
        L.forEach((p, i) => {
          if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
          else {
            const a = L[(i + n - 1) % n],
              b = L[(i + 1) % n];
            out.push(mel(p, a, t(p, a, d)), mel(p, b, t(p, b, d)));
          }
        });
        return out;
      },
      coupeLong = (A, d, garde) => {
        const n = A.length,
          out = [];
        A.forEach((r0, i) => {
          if (i === 0 || i === n - 1 || garde.includes(i)) return out.push(r0);
          for (const v of [A[i - 1], A[i + 1]]) {
            if (v.every(q => q === v[0])) {
              const u = Math.min(0.45, d / (r0.reduce((x, p) => x + Math.hypot(...vSub(p, v[0])), 0) / r0.length || 1));
              out.push(r0.map(p => mel(p, v[0], u)));
            } else out.push(r0.map((p, k) => mel(p, v[k], t(p, v[k], d))));
          }
        });
        return out;
      };
    let A = R.map(q => coupe(coupe(q, r, true), r / 2, true));
    const bout = q => {
        const c = moy(q);
        return q.map(() => c);
      },
      g1 = (o.garde || []).map(i => i + 1);
    A = coupeLong([bout(A[0]), ...A, bout(A[A.length - 1])], r, g1);
    const g2 = g1.map(i => 2 * i - 1);
    return coupeLong(A, r / 2, g2);
  };
  const enveloppe = (R, lisse) => {
    const C = R.map(moy),
      o = moy(C),
      T = [],
      n = R[0].length;
    for (let i = 0; i < R.length - 1; i++) {
      const m = Math.hypot(...vSub(C[i], C[i + 1])) < 1e-6 ? o : vSc(vAdd(C[i], C[i + 1]), 0.5);
      for (let k = 0; k < n; k++) {
        const a = R[i][k],
          b = R[i][(k + 1) % n],
          c = R[i + 1][(k + 1) % n],
          d = R[i + 1][k];
        T.push([a, b, c, vSub(moy([a, b, c]), m)], [a, c, d, vSub(moy([a, c, d]), m)]);
      }
    }
    for (const q of [
      [0, 1],
      [R.length - 1, R.length - 2]
    ]) {
      const A = R[q[0]],
        dir = vSub(C[q[0]], C[q[1]]);
      for (let k = 1; k < n - 1; k++) T.push([A[0], A[k], A[k + 1], dir]);
    }
    return [o, forme(o, T, lisse)];
  };
  const lame = (P, e, c, ec, N, o = {}) => {
    if (o.f) {
      const Q = couper(
        P.map((p, i) => [p[0], p[1], p[2], e[i]]),
        o.f,
        true,
        o.garde
      );
      P = Q.map(q => [q[0], q[1], q[2]]);
      e = Q.map(q => q[3]);
    }
    N = vN(N);
    const h = (p, t, s) => vAdd(p, vSc(N, (s * t) / 2)),
      T = [],
      n = P.length,
      c1 = h(c, ec, 1),
      c2 = h(c, ec, -1),
      Nm = vSc(N, -1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a1 = h(P[i], e[i], 1),
        b1 = h(P[j], e[j], 1),
        a2 = h(P[i], e[i], -1),
        b2 = h(P[j], e[j], -1),
        dh = vSub(moy([P[i], P[j]]), c);
      T.push([c1, a1, b1, N], [c2, b2, a2, Nm], [a1, b1, b2, dh], [a1, b2, a2, dh]);
    }
    return [c, forme(c, T, o.lisse)];
  };
  const plan = (A, U, V, L) => L.map(q => vAdd(A, vAdd(vSc(U, q[0]), vSc(V, q[1]))));
  const plaque = (G, N, e) => {
    const I = G.map((L, i) => L.map((p, j) => vSub(p, vSc(N[i][j], e)))),
      T = [],
      ni = G.length,
      nj = G[0].length;
    for (let i = 0; i < ni - 1; i++)
      for (let j = 0; j < nj - 1; j++) {
        const n = moy([N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]]);
        T.push([G[i][j], G[i][j + 1], G[i + 1][j + 1], n], [G[i][j], G[i + 1][j + 1], G[i + 1][j], n]);
        T.push(
          [I[i][j], I[i][j + 1], I[i + 1][j + 1], vSc(n, -1)],
          [I[i][j], I[i + 1][j + 1], I[i + 1][j], vSc(n, -1)]
        );
      }
    const bord = (a, b, A, B, d) => T.push([a, b, B, d], [a, B, A, d]);
    for (let j = 0; j < nj - 1; j++) {
      bord(G[0][j], G[0][j + 1], I[0][j], I[0][j + 1], vSub(G[0][j], G[1][j]));
      bord(G[ni - 1][j], G[ni - 1][j + 1], I[ni - 1][j], I[ni - 1][j + 1], vSub(G[ni - 1][j], G[ni - 2][j]));
    }
    for (let i = 0; i < ni - 1; i++) {
      bord(G[i][0], G[i + 1][0], I[i][0], I[i + 1][0], vSub(G[i][0], G[i][1]));
      bord(G[i][nj - 1], G[i + 1][nj - 1], I[i][nj - 1], I[i + 1][nj - 1], vSub(G[i][nj - 1], G[i][nj - 2]));
    }
    const o = moy(G.flat());
    return [o, forme(o, T, true)];
  };
  const dents = (L, n, h, dir, dec) => {
    const S = [0];
    for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...vSub(L[i], L[i - 1])));
    const tot = S[S.length - 1],
      w = tot / (n + 0.5),
      at = s => {
        let i = 1;
        while (i < L.length - 1 && S[i] < s) i++;
        const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
        return vAdd(L[i - 1], vSc(vSub(L[i], L[i - 1]), t));
      },
      T = [];
    for (let k = 0; k < n; k++) {
      const s0 = (k + dec) * w,
        A = at(s0 + w * 0.06),
        B = at(s0 + w * 0.94),
        M = at(s0 + w / 2),
        dans = vN(vX([0, 1, 0], vSub(B, A))),
        C = vAdd(M, vSc(dans, 0.07)),
        D = vAdd(vAdd(M, vSc(dir, h)), vSc(dans, 0.015)),
        G = moy([A, B, C, D]);
      for (const f of [
        [A, B, D],
        [B, C, D],
        [C, A, D],
        [A, C, B]
      ])
        T.push([f[0], f[1], f[2], vSub(moy(f), G)]);
    }
    const o = moy(L);
    return [o, forme(o, T)];
  };
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));
  const anneauT = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [q[6], q[7], z],
    [-q[6], q[7], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  const anneauM = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];

  const COUL = {
    vert: 0x2f9a3c,
    vertF: 0x1f7a30,
    creme: 0xf3efe2,
    cremeO: 0xd9d4c4,
    flamme: 0xf0582c,
    flammeH: 0xffa04a,
    rouge: 0xd92f2f,
    rougeH: 0xff6a3c,
    oeil: 0xe3202e,
    noir: 0x1c2127,
    gueule: 0x5a1418,
    langue: 0xc8404a,
    poil: 0xd8dde6,
    poilH: 0xffffff,
    trefle: 0x37c24a
  };
  const COUL2 = {
    vert: 0x2f8a6c,
    creme: 0xf2d6bc,
    cremeO: 0xe2c3a6,
    peche: 0xf2cdab,
    bleu: 0x74c4ef,
    bord: 0xf0903a,
    jaune: 0xffe05a,
    ivoire: 0xdcbf86, // les cornes : ivoire un peu jauni au pied…
    ivoireP: 0xf3e4bb, // … plus clair à la pointe
    rayure: 0x6a5236, // les rayures et les marques de griffes
    felure: 0x3a2c1e, // la fêlure
    trou: 0x8f8f98,
    peau: 0x17493b,
    oeilJaune: 0xf2cc3a,
    oeilRouge: 0xe2453f,
    trait: 0x16302a
  };
  const doux = { flat: false, jit: 0 };

  const N = 16,
    L = 0.95,
    RAY = [0.5, 0.56, 0.62, 0.66, 0.68, 0.68, 0.66, 0.63, 0.59, 0.55, 0.5, 0.44, 0.38, 0.31, 0.25, 0.18, 0.12];
  const W = 2.4,
    DPH = (Math.PI * 2) / 10,
    AY = 0.38,
    AX = 0.1;

  const flammeDouble = (b, A, U, V, t, cCoeur, cBord, k = 1) => {
    U = vN(U);
    V = vN(vSub(V, vSc(U, vDot(V, U))));
    const F = [
        [-0.2, 0],
        [-0.32, 0.36],
        [-0.27, 0.7],
        [-0.42, 0.98],
        [-0.17, 0.9],
        [-0.12, 1.3],
        [0.02, 1.78],
        [0.13, 1.22],
        [0.34, 1.08],
        [0.21, 0.76],
        [0.32, 0.4],
        [0.2, 0]
      ],
      E = [0.12, 0.08, 0.05, 0, 0.04, 0.03, 0, 0.03, 0, 0.05, 0.08, 0.12],
      c = [0, 0.55],
      Nn = vX(U, V);
    for (const q of [
      [1, 1, cBord],
      [0.8, 1.7, cCoeur]
    ]) {
      const P = F.map(f =>
        vAdd(A, vAdd(vSc(V, (c[0] + (f[0] - c[0]) * q[0]) * t), vSc(U, (c[1] + (f[1] - c[1]) * q[0]) * t * k)))
      );
      poser(
        b,
        lame(
          P,
          E.map(e => e * t * q[1]),
          vAdd(A, vSc(U, c[1] * t * k)),
          0.12 * t * q[1],
          Nn,
          { f: 0.2, garde: [3, 6, 8], lisse: true }
        ),
        {
          c: q[2],
          ...doux
        }
      );
    }
  };

  const corneUsee = (b, B0, d, L, r, s, graine, C) => {
    const R = K.rng(graine),
      al = (a, z) => a + (z - a) * R(),
      U = vN(vSub([0, 0, 1], vSc(d, d[2]))), // angle 0 : vers l'avant
      V = vSc(vX(d, U), s), // angle π/2 : vers le dehors et le bas
      N = 14, // points autour
      NI = 8, // anneaux le long
      ri = r * 0.68, // le rayon du creux
      fond = 0.16, // la profondeur du creux
      rad = a => vAdd(vSc(U, Math.cos(a)), vSc(V, Math.sin(a))),
      P = (l, a, rr) => vAdd(vAdd(B0, vSc(d, l)), vSc(rad(a), rr)),
      ang = k => (2 * Math.PI * k) / N;
    const ech = new Array(N).fill(0),
      k1 = Math.floor(al(0, 2.99)),
      k2 = (k1 + 5 + Math.floor(R() * 5)) % N;
    ech[k1] = al(0.06, 0.08);
    ech[(k1 + 1) % N] = ech[k1] * 0.4;
    ech[k2] = al(0.03, 0.045);
    const O = [];
    for (let i = 0; i <= NI; i++) {
      const A = [];
      for (let k = 0; k < N; k++)
        A.push(P(i === NI ? L - ech[k] : (L * i) / NI, ang(k), i === 0 || i === NI ? r : r * (1 + al(-0.035, 0.035))));
      O.push(A);
    }
    const I0 = [],
      I1 = [];
    for (let k = 0; k < N; k++) {
      I0.push(P(L - ech[k], ang(k), ri));
      I1.push(P(L - fond, ang(k), ri));
    }
    const Ti = [],
      Tc = [];
    for (let k = 0; k < N; k++) {
      const j = (k + 1) % N,
        n = rad(ang(k + 0.5));
      for (let i = 0; i < NI; i++) Ti.push([O[i][k], O[i][j], O[i + 1][j], n], [O[i][k], O[i + 1][j], O[i + 1][k], n]);
      Ti.push([O[NI][k], O[NI][j], I0[j], d], [O[NI][k], I0[j], I0[k], d]); // le bord du bout, ébréché
      Tc.push([I0[k], I0[j], I1[j], vSc(n, -1)], [I0[k], I1[j], I1[k], vSc(n, -1)]); // le dedans du creux
    }
    for (let k = 1; k < N - 1; k++) {
      Ti.push([O[0][0], O[0][k], O[0][k + 1], vSc(d, -1)]);
      Tc.push([I1[0], I1[k], I1[k + 1], d]);
    }
    const o = moy(O.flat());
    poser(b, [o, forme(o, Ti, true)], { c: C.ivoire, c2: C.ivoireP, flat: false, jit: 0 });
    poser(b, [o, forme(o, Tc, false)], { c: C.trou, jit: 0 });
    const trait = (Tt, l0, a0, l1, a1, w, z, bout) => {
      const n = 8,
        Q = [];
      for (let t = 0; t <= n; t++) {
        const u = t / n,
          zz = t && t < n ? al(-z, z) : 0;
        Q.push([P(l0 + (l1 - l0) * u, a0 + (a1 - a0) * u + zz, r * 1.045), rad(a0 + (a1 - a0) * u + zz), u]);
      }
      const bords = Q.map((q, t) => {
        const tg = vSub(Q[Math.min(n, t + 1)][0], Q[Math.max(0, t - 1)][0]),
          cote = vN(vX(q[1], tg)),
          ww = (w / 2) * (bout ? Math.pow(1 - q[2], 0.7) : Math.pow(Math.sin(Math.PI * q[2]), 0.6));
        return [vAdd(q[0], vSc(cote, ww)), vSub(q[0], vSc(cote, ww))];
      });
      for (let t = 0; t < n; t++)
        Tt.push(
          [bords[t][0], bords[t + 1][0], bords[t + 1][1], Q[t][1]],
          [bords[t][0], bords[t + 1][1], bords[t][1], Q[t][1]]
        );
    };
    const Tr = [],
      Tf = [];
    trait(
      Tf,
      L - ech[k1] - 0.004,
      ang(k1) + 0.1,
      L - ech[k1] - al(0.38, 0.5),
      ang(k1) + al(-0.25, 0.25),
      0.028,
      0.09,
      true
    );
    const lg = al(0.45, 0.8),
      ag = al(-0.9, -0.5);
    for (let j = 0; j < 3; j++) trait(Tr, lg + j * 0.08, ag, lg + j * 0.08 + 0.16, ag + 1.4, 0.03, 0.015);
    for (let j = 0; j < 4; j++) {
      const l0 = al(0.2, 1.25),
        a0 = al(-1.2, 1.3);
      trait(Tr, l0, a0, l0 + al(0.08, 0.22), a0 + al(-0.7, 0.7), 0.018, 0.02);
    }
    poser(b, [o, forme(o, Tr, false)], { c: C.rayure, ch: 'g', jit: 0 });
    poser(b, [o, forme(o, Tf, false)], { c: C.felure, ch: 'g', jit: 0 });
  };
  const COUPES = [0, 6, 12, 20]; // en pas de 1/20 de la longueur
  const meche = (m, graine, cCoeur, cBord) => {
    const U = vN(m.U),
      V = vN(vSub(m.V, vSc(U, vDot(m.V, U)))),
      Nn = vX(U, V),
      larg = u => m.w * (1 + 0.5 * Math.sin(Math.PI * u)) * Math.pow(Math.max(0, 1 - u), 0.8),
      axe = u => m.L * 0.11 * (Math.sin(1.7 * Math.PI * u + m.g) - Math.sin(m.g)),
      P = (u, v) => vAdd(m.A, vAdd(vSc(U, u * m.L), vSc(V, v))),
      bord = (i, cote) => {
        const pic = i % 3 === (cote > 0 ? 1 : 2),
          f = pic ? 1.32 + 0.2 * Math.abs(Math.sin(i * 7.3 + m.g * 3.1)) : 0.84,
          u = i / 20 + (pic ? 0.035 : 0);
        return [u, axe(u) + cote * larg(u) * f];
      },
      out = [];
    for (let k = 0; k < COUPES.length - 1; k++) {
      const i0 = COUPES[k],
        i1 = COUPES[k + 1],
        G = [],
        D = [];
      for (let i = i0; i <= i1; i++) {
        G.push(bord(i, 1));
        D.push(bord(i, -1));
      }
      if (k) {
        G[0] = [G[0][0] - 0.025, G[0][1]];
        D[0] = [D[0][0] - 0.025, D[0][1]];
      }
      const um = (i0 + i1) / 40,
        cUV = [um, axe(um)],
        b = K.make(graine + k);
      for (const q of [
        [1, 0.03, 0.05, cBord],
        [0.58, 0.05, 0.07, cCoeur]
      ]) {
        const C2 = [...G, ...[...D].reverse()].map(p => P(p[0], axe(p[0]) + (p[1] - axe(p[0])) * q[0]));
        poser(
          b,
          lame(
            C2,
            C2.map(() => q[1]),
            P(cUV[0], cUV[1]),
            q[2],
            Nn,
            {}
          ),
          { c: q[3], ...doux }
        );
      }
      out.push({ b, pivot: P(i0 / 20, axe(i0 / 20)) });
    }
    return out;
  };

  const teteV2 = (T, C, TE, MA, CRIN, JO) => {
    const crane = [
      anneauT(-0.42, [0.06, 0.64, 0.46, 0.5, 0.48, 0.0, 0.3, -0.12]),
      anneauT(0.2, [0.06, 0.8, 0.6, 0.62, 0.6, 0.02, 0.36, -0.04]),
      anneauT(0.72, [0.06, 0.74, 0.6, 0.6, 0.6, 0.02, 0.36, -0.02]),
      anneauT(1.05, [0.06, 0.48, 0.42, 0.39, 0.42, 0.02, 0.34, 0.0]),
      anneauT(1.75, [0.06, 0.38, 0.37, 0.33, 0.37, 0.02, 0.32, 0.0]),
      anneauT(2.0, [0.06, 0.32, 0.33, 0.28, 0.33, 0.02, 0.28, 0.0]),
      anneauT(2.12, [0.05, 0.24, 0.25, 0.2, 0.25, 0.04, 0.2, 0.02])
    ].map(r => r.map(T));
    poser(TE, enveloppe(arrondir(crane, 0.16), true), { c: C.vert, ...doux });
    const visiere = (x, a) => [
      [x, 0.5 + a * 0.06, -0.22],
      [x, 1.0 - a * 0.06, -0.22],
      [x, 0.82 + a * 0.11, 0.88 - a * 0.38],
      [x, 0.58 + a * 0.04, 0.92 - a * 0.37]
    ];
    poser(
      TE,
      enveloppe(
        arrondir(
          [visiere(-0.7, 1), visiere(0, 0), visiere(0.7, 1)].map(r => r.map(T)),
          0.12,
          { garde: [1] }
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    TE.sym(s => {
      const Nf = vN([s * 0.2, 0.77, 0.606]),
        surFront = (x, z, h) => vAdd(T([s * x, 0.74 - 0.259 * (x - 0.06) - 0.788 * (z - 0.72), z]), vSc(Nf, h)),
        O = [0.55, 0.71], // la pointe du haut (dehors)
        Pp = [0.17, 0.9], // la pointe du bas (vers le milieu ; les deux yeux ne se touchent pas)
        lo = Math.hypot(Pp[0] - O[0], Pp[1] - O[1]),
        u = [(Pp[0] - O[0]) / lo, (Pp[1] - O[1]) / lo],
        w = [-u[1], u[0]][1] > 0 ? [-u[1], u[0]] : [u[1], -u[0]], // vers le bas de l'œil
        B = 0.16, // la profondeur du bord rond
        oe = (d, p) => [O[0] + u[0] * d + w[0] * p, O[1] + u[1] * d + w[1] * p],
        bas = t => B * Math.sin(Math.PI * Math.pow(t, 1.35)),
        contour = [oe(-0.035, -0.004), oe(lo + 0.045, -0.004)];
      for (let i = 11; i >= 1; i--) contour.push(oe((i / 12) * lo, bas(i / 12)));
      const ci = [0.6 * lo, 0.4 * B],
        rond = (r, n) => {
          const L2 = [];
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            L2.push(oe(ci[0] + Math.cos(a) * r, Math.max(0, ci[1] + Math.sin(a) * r)));
          }
          return L2;
        },
        couche = (L2, h, e, c, grossir = 0) => {
          const m2 = [L2.reduce((a, q) => a + q[0], 0) / L2.length, L2.reduce((a, q) => a + q[1], 0) / L2.length],
            P3 = L2.map(q => {
              const dx = q[0] - m2[0],
                dz = q[1] - m2[1],
                l = Math.hypot(dx, dz) || 1;
              return surFront(q[0] + (dx / l) * grossir, q[1] + (dz / l) * grossir, h);
            });
          poser(
            TE,
            lame(
              P3,
              P3.map(() => e),
              surFront(m2[0], m2[1], h),
              e,
              Nf,
              {}
            ),
            { c, ch: 'g', jit: 0 }
          );
        };
      couche(contour, 0.02, 0.012, C.noir, 0.016); // le trait autour de l'œil
      couche(contour, 0.026, 0.012, C.oeilJaune);
      couche(rond(0.6 * B + 0.012, 20), 0.031, 0.01, C.noir); // le trait autour de l'iris
      couche(rond(0.6 * B, 20), 0.036, 0.01, C.oeilRouge);
      const pc = oe(ci[0], ci[1]),
        R = 0.6 * B;
      for (const q of [
        [0.012, R * 0.72],
        [R * 0.6, 0.012]
      ])
        couche(
          [
            [pc[0] - q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] + q[1]],
            [pc[0] - q[0], pc[1] + q[1]]
          ],
          0.042,
          0.01,
          C.noir
        );
      TE.add(K.cyl(0.1, 0.1, 0.16, 10), {
        p: T([s * 0.225, 0.23, 2.09]),
        r: [Math.PI / 2, 0, 0],
        c: C.vert,
        ...doux
      });
      TE.add(K.cyl(0.06, 0.06, 0.02, 10), {
        p: T([s * 0.225, 0.23, 2.175]),
        r: [Math.PI / 2, 0, 0],
        c: C.noir,
        jit: 0
      });
      const B0 = T([s * 0.44, 0.86, -0.06]),
        d = vN([s * 0.7, 0.66, -0.22]);
      corneUsee(TE, B0, d, 1.6, 0.1, s, s > 0 ? 731 : 737, C);
      TE.add(K.tube([vAdd(B0, vSc(d, 0.02)), vAdd(B0, vSc(d, 0.2))], [0.15, 0.15], 10), { c: C.vert, ...doux });
      for (const q of [
        [0.58, 0.08, 0.36, 0.3, 1.35, 0.6],
        [0.54, -0.22, 0.12, -0.05, 1.05, 0.5]
      ]) {
        const A = T([s * q[0], q[1], q[2]]),
          U = vN([s * q[5], q[3], -0.8]);
        flammeDouble(JO, A, U, vSub([0, 1, 0], vSc(U, U[1])), q[4], C.jaune, C.bord);
      }
    });
    poser(
      TE,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.47, 0.0, 0.47, -0.15, 0.4, -0.3]),
            anneauM(0.2, [0.595, 0.02, 0.595, -0.15, 0.5, -0.35]),
            anneauM(0.72, [0.595, 0.02, 0.595, -0.15, 0.55, -0.35]),
            anneauM(0.97, [0.46, 0.02, 0.46, -0.1, 0.44, -0.25]),
            anneauM(1.08, [0.43, 0.0, 0.43, -0.1, 0.42, -0.22])
          ].map(r => r.map(T)),
          0.1
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    const LB = 0.045, // l'épaisseur des lèvres (affinées à sa demande)
      HD = 0.16, // la hauteur des dents (un peu moins qu'au début : la mâchoire remontée de 4 cm, à sa demande)
      YB = -(2 * LB + HD), // le bas de la lèvre du bas (le haut de la mâchoire est caché dedans)
      ZD = 1.885, // l'avant des dents
      LG = [
        [0.9, 0.445],
        [1.05, 0.44],
        [1.75, 0.385],
        [2.0, 0.345],
        [2.135, 0.27]
      ],
      wB = z => {
        for (let i = 1; i < LG.length; i++)
          if (z <= LG[i][0])
            return (
              LG[i - 1][1] + ((LG[i][1] - LG[i - 1][1]) * Math.max(0, z - LG[i - 1][0])) / (LG[i][0] - LG[i - 1][0])
            );
        return LG[LG.length - 1][1];
      },
      rect = (z, w, y0, y1) => [
        [w, y0, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, y0, z]
      ],
      barre = (z0, z1, y0, y1, dw, rond, ra) => {
        const R = [],
          r = (y0 - y1) / 2,
          ym = (y0 + y1) / 2,
          zc = rond ? z0 + r : z0;
        if (rond)
          for (let i = 1; i < 7; i++) {
            const t = (Math.PI / 2) * (i / 7),
              z = zc - r * Math.cos(t);
            R.push(rect(z, wB(z) + dw, ym + r * Math.sin(t), ym - r * Math.sin(t)));
          }
        for (const z of [zc, ...LG.map(q => q[0]).filter(z => z > zc && z < z1), z1])
          R.push(rect(z, wB(z) + dw, y0, y1));
        return enveloppe(
          arrondir(
            R.map(q => q.map(T)),
            ra
          ),
          true
        );
      };
    poser(TE, barre(0.97, ZD - 0.012, 0.02, YB, 0.015, true, 0.03), { c: C.noir, ...doux }); // les lèvres et le fond, en U
    poser(TE, barre(1.6, 2.135, 0.02, -LB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du haut, jusqu'au bout
    poser(TE, barre(1.6, ZD + 0.025, YB + LB, YB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du bas
    poser(TE, barre(1.02, ZD, -LB, -LB - HD, 0.027, true, 0.02), { c: 0xffffff, ...doux }); // les dents
    const Pm = [];
    for (let i = 0; i <= 8; i++) {
      const u = (i / 8) * 2 - 1;
      Pm.push(T([0.17 * u, -LB - 0.04 * Math.cos((u * Math.PI) / 2), 2.09]));
    }
    Pm.push(T([0.17, -LB + 0.02, 2.09]), T([-0.17, -LB + 0.02, 2.09]));
    poser(
      TE,
      lame(
        Pm,
        Pm.map(() => 0.09),
        T([0, -LB - 0.005, 2.09]),
        0.09,
        [0, 0, 1],
        { f: 0.2, lisse: true }
      ),
      { c: C.noir, ...doux }
    );
    const Tl = [],
      seg = (A, B, n, w) => {
        const d = vN(vSub(B, A)),
          c = vSc(vN(vX(n, d)), w / 2),
          A2 = vSub(A, vSc(d, w / 2)),
          B2 = vAdd(B, vSc(d, w / 2));
        Tl.push([vAdd(A2, c), vAdd(B2, c), vSub(B2, c), n], [vAdd(A2, c), vSub(B2, c), vSub(A2, c), n]);
      },
      ligne = (L, f, n) => {
        for (let i = 0; i < L.length - 1; i++) seg(f(L[i]), f(L[i + 1]), n, 0.016);
      },
      yp = p => -LB - p * HD;
    for (const s of [-1, 1]) {
      const cote = q => T([s * (wB(q[0]) + 0.031), yp(q[1]), q[0]]);
      ligne(
        [
          [ZD, 0.5],
          [1.863, 0.54],
          [1.806, 0.25],
          [1.756, 0.5],
          [1.299, 0.58],
          [1.249, 0.87],
          [1.239, 0.33]
        ],
        cote,
        [s, 0, 0]
      );
      ligne(
        [
          [1.155, 0.57],
          [1.04, 0.57]
        ],
        cote,
        [s, 0, 0]
      );
    }
    const wT = wB(ZD) + 0.027;
    ligne(
      [
        [-wT, 0.55],
        [-wT + 0.05, 0.55],
        [-wT + 0.1, 0.27],
        [-wT + 0.15, 0.55],
        [wT - 0.15, 0.55],
        [wT - 0.1, 0.27],
        [wT - 0.05, 0.55],
        [wT, 0.55]
      ],
      q => T([q[0], yp(q[1]), ZD + 0.004]),
      [0, 0, 1]
    );
    const oL = T([0, yp(0.5), 1.5]);
    poser(TE, [oL, forme(oL, Tl, false)], { c: C.noir, ch: 'g', jit: 0 });
    TE.add(K.cone(0.17, 0.9, 4), {
      p: T([0, 0.88, 0.28]),
      r: [-0.12, Math.PI / 4, 0],
      c: C.noir,
      ch: 's',
      jit: 0
    });
    for (const q of [
      [0.87, 0.58, 0.11],
      [0.845, 0.76, 0.085]
    ])
      TE.add(K.sph(q[2], 4, 2), {
        p: T([0, q[0], q[1]]),
        r: [0.17, Math.PI / 4, 0],
        s: [1, 0.55, 1.5],
        c: C.noir,
        ch: 's',
        jit: 0
      });
    [
      [0, 0.98, 0, 0.6, 1.57, 3.5, 0.38],
      [0.12, 0.99, 0.16, 0.8, 0.35, 3.0, 0.32],
      [0.24, 0.92, 0.38, 0.7, 1.1, 3.3, 0.36],
      [0.34, 0.86, 0.5, 0.58, 1.35, 3.1, 0.34],
      [0.42, 0.74, 0.62, 0.45, 0.75, 3.5, 0.38],
      [0.52, 0.48, 0.82, 0.2, 0.45, 3.2, 0.34],
      [0.48, 0.18, 0.75, -0.05, 0.25, 2.7, 0.3]
    ].forEach((q, g) => {
      for (const s of q[0] ? [-1, 1] : [1])
        CRIN.push({
          A: T([s * q[0], q[1], -0.2]),
          U: [s * Math.sin(q[2]), q[3], -Math.cos(q[2])],
          V: [s * Math.sin(q[4]), Math.cos(q[4]), 0],
          L: q[5],
          w: q[6],
          g
        });
    });
    const CH = T([0, -0.1, 0.1]);
    poser(
      MA,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.52, 0.06, 0.52, -0.12, 0.46, -0.28]),
            anneauM(0.0, [0.62, 0.06, 0.62, -0.2, 0.58, -0.4]),
            anneauM(0.34, [0.64, 0.06, 0.64, -0.3, 0.61, -0.52]),
            anneauM(0.43, [0.64, 0.0, 0.64, -0.3, 0.61, -0.55]),
            anneauM(0.55, [0.64, -0.07, 0.64, -0.36, 0.61, -0.53]),
            anneauM(0.72, [0.63, -0.15, 0.63, -0.38, 0.6, -0.5]),
            anneauM(0.86, [0.55, -0.2, 0.55, -0.38, 0.53, -0.48]),
            anneauM(0.95, [0.5, -0.215, 0.5, -0.38, 0.48, -0.47]),
            anneauM(0.99, [0.43, -0.22, 0.43, -0.39, 0.42, -0.47]),
            anneauM(1.2, [0.42, -0.22, 0.42, -0.38, 0.41, -0.46]),
            anneauM(1.74, [0.38, -0.22, 0.38, -0.38, 0.37, -0.45]),
            anneauM(1.8, [0.37, -0.22, 0.37, -0.36, 0.36, -0.42]),
            anneauM(1.885, [0.36, -0.22, 0.36, -0.26, 0.35, -0.29])
          ].map(r => r.map(T)),
          0.12
        ),
        true
      ),
      { c: C.peche, ...doux }
    );
    return CH;
  };

  const dragon = (O, vol, v2) => {
    const w = (vol && vol.w) || W,
      C = v2 ? Object.assign({}, COUL, COUL2) : COUL,
      nb = n => (v2 ? Math.round(n * 1.5) : n);
    const J = [];
    for (let k = 0; k <= N; k++) J.push([O[0], O[1], O[2] - k * L]);
    const T = q => [O[0] + q[0], O[1] + q[1], O[2] + q[2]];
    const TE = K.make(500),
      MA = K.make(501),
      MO = K.make(502),
      FQ = K.make(503),
      JO = K.make(504),
      CRIN = [],
      SEG = [],
      parts = [];
    let CH;

    if (v2) CH = teteV2(T, C, TE, MA, CRIN, JO);
    else {
      const crane = [
        anneauT(-0.38, [0.24, 0.5, 0.44, 0.32, 0.46, -0.12, 0.26, -0.3]),
        anneauT(0.1, [0.34, 0.7, 0.62, 0.46, 0.64, -0.04, 0.36, -0.2]),
        anneauT(0.68, [0.33, 0.64, 0.56, 0.44, 0.56, -0.02, 0.32, -0.1]),
        anneauT(1.2, [0.26, 0.44, 0.43, 0.32, 0.43, -0.02, 0.26, -0.08]),
        anneauT(1.72, [0.25, 0.38, 0.39, 0.27, 0.39, -0.02, 0.24, -0.06]),
        anneauT(2.04, [0.14, 0.29, 0.23, 0.2, 0.23, 0.0, 0.14, -0.04])
      ].map(r => r.map(T));
      poser(TE, enveloppe(adoucir(crane, 0.22, 2), true), Object.assign({ c: C.creme }, doux));
      TE.sym(s => {
        TE.add(K.sph(0.2, 8, 6), {
          p: T([s * 0.3, 0.56, 0.82]),
          s: [1.05, 0.6, 1.5],
          r: [0.2, s * 0.25, 0],
          c: C.creme,
          ...doux
        });
        TE.add(K.sph(0.22, 8, 6), {
          p: T([s * 0.38, 0.02, 1.48]),
          s: [0.9, 0.75, 1.35],
          c: C.creme,
          ...doux
        });
      });
      const fond = (z, w, y1) => [
        [w, -0.02, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, -0.02, z]
      ];
      poser(TE, enveloppe([fond(0.3, 0.4, -0.2), fond(0.95, 0.34, -0.36), fond(1.6, 0.2, -0.54)].map(r => r.map(T))), {
        c: C.gueule,
        jit: 0
      });
      const bordHaut = [
        [-0.5, -0.03, 0.42],
        [-0.42, -0.03, 1.15],
        [-0.33, -0.03, 1.72],
        [-0.14, -0.03, 1.98],
        [0.14, -0.03, 1.98],
        [0.33, -0.03, 1.72],
        [0.42, -0.03, 1.15],
        [0.5, -0.03, 0.42]
      ].map(T);
      poser(TE, dents(bordHaut, 17, 0.17, [0, -1, 0], 0), {
        c: 0xffffff,
        jit: 0
      });
      TE.sym(s => {
        TE.add(K.cone(0.06, 0.3, 5), {
          p: T([s * 0.27, -0.16, 1.82]),
          r: [Math.PI, 0, s * 0.1],
          c: 0xffffff,
          jit: 0
        });
        TE.add(K.sph(0.12, 7, 5), {
          p: T([s * 0.15, 0.3, 1.9]),
          s: [1, 0.8, 1.1],
          c: C.creme,
          ...doux
        });
        TE.add(K.sph(0.055, 6, 4), {
          p: T([s * 0.17, 0.35, 1.99]),
          s: [1, 0.6, 0.6],
          c: C.noir,
          jit: 0
        });
        TE.group({ p: T([s * 0.47, 0.42, 0.86]), r: [0, s * 0.62, 0] }, g => {
          g.add(K.sph(0.13, 8, 6), {
            s: [0.55, 0.85, 1.3],
            c: C.oeil,
            ch: 'g',
            ...doux
          });
          g.add(K.sph(0.13, 6, 4), {
            p: [s * 0.04, 0, 0.02],
            s: [0.25, 0.75, 0.3],
            c: C.noir,
            ch: 'g',
            ...doux
          });
        });
        TE.add(K.box(0.07, 0.06, 0.4), {
          p: T([s * 0.44, 0.57, 0.86]),
          r: [0.4, s * 0.55, s * 0.5],
          c: C.noir,
          jit: 0
        });
        TE.add(
          K.tube(
            K.curve(
              [
                [s * 0.28, 0.6, 0.35],
                [s * 0.44, 1.0, 0.12],
                [s * 0.62, 1.5, -0.28],
                [s * 0.8, 1.95, -0.82]
              ].map(T),
              10
            ),
            [0.14, 0.12, 0.09, 0.05, 0]
          ),
          { c: C.noir, ch: 's', ...doux }
        );
        TE.add(K.cyl(0.17, 0.17, 0.12, 8), {
          p: T([s * 0.29, 0.62, 0.33]),
          r: [-0.75, 0, s * -0.25],
          c: C.creme,
          ...doux
        });
        MO.add(
          K.tube(
            K.curve(
              [
                [s * 0.3, 0.12, 1.86],
                [s * 0.78, 0.06, 1.98],
                [s * 1.3, -0.12, 1.66],
                [s * 1.62, -0.5, 0.98],
                [s * 1.66, -0.96, 0.25],
                [s * 1.5, -1.32, -0.38]
              ].map(T),
              12
            ),
            [0.06, 0.055, 0.045, 0.035, 0.025, 0.015]
          ),
          { c: C.creme, ...doux }
        );
        for (const q of [
          [0.0, -0.05, 0.3],
          [-0.25, -0.22, 0.22],
          [0.22, 0.12, 0.34]
        ]) {
          const A = T([s * 0.58, q[0], q[2]]),
            d = vN([s * 0.55, q[1], -0.85]),
            v = vN(vSub([0, 1, 0], vSc(d, d[1])));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [0, 0.1],
                [0.25, 0.06],
                [0.5, -0.02],
                [0.22, -0.05],
                [0, -0.1]
              ]),
              [0.06, 0.04, 0, 0.03, 0.06],
              plan(A, d, v, [[0.12, 0]])[0],
              0.06,
              vX(d, v),
              { f: 0.2, garde: [2], lisse: true }
            ),
            { c: C.creme, ...doux }
          );
        }
        for (const q of [
          [0.42, 0.25, 0.75],
          [0.5, -0.1, 0.6],
          [0.36, 0.52, 0.85]
        ]) {
          const A = T([s * q[0], q[1], -0.2]),
            d = vN([s * 0.35, q[1] * 0.6, -1]),
            v = vN(vX(vX(d, [s, 0, 0]), d));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [-0.05, 0.16],
                [0.35 * q[2], 0.1],
                [0.75 * q[2], 0.12],
                [0.55 * q[2], -0.02],
                [0.25 * q[2], -0.08],
                [-0.05, -0.14]
              ]),
              [0.12, 0.07, 0, 0.04, 0.07, 0.12],
              plan(A, d, v, [[0.18, 0]])[0],
              0.12,
              vX(d, v),
              { f: 0.22, garde: [2], lisse: true }
            ),
            { c: C.vert, ...doux }
          );
        }
      });
      poser(
        TE,
        lame(
          [
            [0, 0.5, 1.12],
            [0, 0.82, 0.86],
            [0, 0.92, 0.98],
            [0, 1.02, 0.66],
            [0, 1.42, 0.5],
            [0, 1.2, 0.36],
            [0, 1.3, 0.12],
            [0, 0.95, 0.12],
            [0, 0.62, 0.06]
          ].map(T),
          [0.12, 0.08, 0, 0.07, 0, 0.06, 0, 0.08, 0.12],
          T([0, 0.78, 0.5]),
          0.12,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4, 6], lisse: true }
        ),
        { c: C.rouge, c2: C.rougeH, ...doux }
      );
      poser(
        TE,
        lame(
          [
            [0, 0.45, 0.2],
            [0, 0.85, -0.05],
            [0, 0.98, -0.42],
            [0, 0.8, -0.3],
            [0, 0.9, -0.75],
            [0, 0.55, -0.6],
            [0, 0.4, -0.45]
          ].map(T),
          [0.14, 0.08, 0, 0.06, 0, 0.1, 0.14],
          T([0, 0.6, -0.25]),
          0.14,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4], lisse: true }
        ),
        { c: C.vert, ...doux }
      );

      CH = T([0, -0.12, 0.22]);
      const OUV = 0.3;
      MA.group({ p: CH, r: [OUV, 0, 0] }, g => {
        poser(
          g,
          enveloppe(
            adoucir(
              [
                anneauM(-0.12, [0.5, 0.02, 0.48, -0.24, 0.24, -0.4]),
                anneauM(0.55, [0.45, 0.02, 0.43, -0.22, 0.2, -0.36]),
                anneauM(1.15, [0.36, 0.02, 0.33, -0.18, 0.15, -0.3]),
                anneauM(1.62, [0.24, 0.02, 0.2, -0.12, 0.08, -0.2])
              ],
              0.22,
              2
            ),
            true
          ),
          { c: C.creme, ...doux }
        );
        g.add(K.sph(0.3, 8, 5), {
          p: [0, 0.02, 0.75],
          s: [0.85, 0.22, 2.0],
          c: C.langue,
          ...doux
        });
        poser(
          g,
          dents(
            [
              [-0.4, 0.03, 0.12],
              [-0.32, 0.03, 0.95],
              [-0.17, 0.03, 1.48],
              [0.17, 0.03, 1.48],
              [0.32, 0.03, 0.95],
              [0.4, 0.03, 0.12]
            ],
            15,
            0.15,
            [0, 1, 0],
            0.5
          ),
          { c: 0xffffff, jit: 0 }
        );
        g.sym(s =>
          g.add(K.cone(0.055, 0.26, 5), {
            p: [s * 0.22, 0.14, 1.35],
            r: [0, 0, s * -0.1],
            c: 0xffffff,
            jit: 0
          })
        );
        for (const x of [-0.12, 0, 0.12])
          g.add(K.cone(0.07, 0.42, 5), {
            p: [x, -0.42, 1.1 - Math.abs(x)],
            r: [-2.5, 0, x * 2],
            c: C.cremeO,
            ...doux
          });
      });
    }

    const hautFlamme = k =>
      k < 3 ? 0 : k <= 4 ? 0.42 + (k - 3) * 0.16 : k <= 10 ? 0.78 : Math.max(0.3, 0.78 - (k - 10) * 0.08);
    for (let k = 1; k <= N; k++) {
      const b = K.make(510 + k),
        A = J[k - 1],
        r0 = RAY[k - 1],
        r1 = RAY[k],
        rz = z => r0 + (r1 - r0) * Math.min(1, Math.max(0, -z / L));
      const prof = [[0, -L - r1]];
      for (const a of [0.7, 1.15, 1.45]) prof.push([r1 * Math.sin(a), -L - r1 * Math.cos(a)]);
      prof.push([r1, -L], [r0, 0]);
      for (const a of [1.15, 0.7, 0.32]) prof.push([r0 * Math.sin(a), r0 * Math.cos(a)]);
      prof.push([0, r0]);
      b.add(K.lathe(prof, nb(10)), {
        p: A,
        r: [Math.PI / 2, 0, 0],
        c: v2 ? C.peau : C.vert,
        ...doux
      });
      for (const e of [0, 1]) {
        const z0 = -0.04 - e * L * 0.5,
          z1 = z0 - L * 0.5 + 0.05,
          G = [],
          NN = [];
        for (const t of [0, 0.55, 1]) {
          const z = z0 + (z1 - z0) * t,
            rr = rz(z) + 0.03 + t * t * 0.035,
            ligne = [],
            nl = [];
          for (let j = 0; j <= 5; j++) {
            const a = -1.2 + (j / 5) * 2.4,
              n = [Math.sin(a), -Math.cos(a), 0];
            ligne.push(vAdd(A, [n[0] * rr, n[1] * rr * 0.96, z]));
            nl.push(n);
          }
          G.push(ligne);
          NN.push(nl);
        }
        poser(b, plaque(G, NN, 0.09), { c: C.creme, ...doux });
      }
      if (v2) {
        const RANGS = 5, // rangées par anneau
          LARG = 0.19, // largeur d'une écaille (m)
          AMAX = 1.85, // de chaque côté du dos, jusqu'aux écailles claires du ventre
          S = (a, z, h) => {
            const r = rz(z) + h;
            return vAdd(A, [Math.sin(a) * r, Math.cos(a) * r, z]);
          },
          T = [],
          Tn = [];
        for (let i = 0; i < RANGS; i++) {
          const z0 = 0.04 - (i * L) / RANGS,
            zb = z0 - (L / RANGS) * 1.45,
            zc = z0 - (z0 - zb) * 0.3,
            n = Math.max(4, Math.round((2 * AMAX * rz(zc)) / LARG)),
            da = (2 * AMAX) / n,
            dec = (k * RANGS + i) % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AMAX + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = z => 0.006 + 0.032 * Math.min(1, Math.max(0, (z0 - z) / (z0 - zb))),
              Q = [
                [a - ha * 0.9, z0],
                [a + ha * 0.9, z0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), zc - (zc - zb) * Math.sin(th)]);
            }
            const H = Q.map(q => S(q[0], q[1], lev(q[1]))),
              B = Q.map(q => S(q[0], q[1], -0.01)),
              cz = (z0 + zb) / 2,
              c = S(a, cz, lev(cz) + 0.006),
              dehors = [Math.sin(a), Math.cos(a), 0],
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.02))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              T.push([c, I[q], I[q2], dehors]);
              if (q >= 2 && q2 >= 2)
                Tn.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
        poser(b, [A, forme(A, T, true)], { c: C.vert, ...doux });
        poser(b, [A, forme(A, Tn, true)], { c: C.trait, ...doux });
      }
      const h = hautFlamme(k);
      if (h > 0) {
        const y0 = r0 * 0.72,
          P = [
            [0, y0, 0.05],
            [0, r0 + h * 0.25, -0.05],
            [0, r0 + h * 0.7, -0.32],
            [0, r0 + h * 0.3, -0.3],
            [0, r0 + h, -0.66],
            [0, r0 + h * 0.36, -0.6],
            [0, rz(-0.8) + h * 0.62, -1.02],
            [0, rz(-0.8) * 0.8, -0.85]
          ].map(q => vAdd(A, q));
        poser(
          b,
          lame(P, [0.13, 0.09, 0, 0.06, 0, 0.06, 0, 0.12], vAdd(A, [0, r0 + h * 0.15, -0.45]), 0.12, [1, 0, 0], {
            f: 0.22,
            garde: [2, 4, 6],
            lisse: true
          }),
          { c: C.flamme, c2: C.flammeH, ...doux }
        );
      }
      if (k >= 6 && k <= 15)
        b.sym(s => {
          const rr = rz(-0.45),
            a = 1.05,
            n = [s * Math.sin(a), Math.cos(a), 0],
            R = v2 ? rr + 0.04 : rr * 0.8,
            base = vAdd(A, [n[0] * R, n[1] * R, -0.45]),
            hh = h * 0.6,
            v = n,
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.3, 0],
                [-0.1, hh * 0.55],
                [0.08, hh * 0.32],
                [0.3, hh],
                [0.34, hh * 0.3],
                [0.55, hh * 0.6],
                [0.4, 0]
              ]),
              [0.1, 0, 0.05, 0, 0.05, 0, 0.1],
              plan(base, d, v, [[0.15, hh * 0.15]])[0],
              0.1,
              vX(d, v),
              { f: 0.2, garde: [1, 3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        });
      if (v2 && k <= 2)
        for (const q of [
          [-0.6, 0.95],
          [0.6, 0.85]
        ]) {
          const a = q[0] * (k === 1 ? 1 : -1),
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * r0 * 0.8, n[1] * r0 * 0.8, -0.25]);
          flammeDouble(
            b,
            base,
            vN(vAdd(vSc(n, 0.35), [0, 0, -1])),
            [Math.cos(a), -Math.sin(a), 0],
            q[1],
            C.bleu,
            C.bord
          );
        }
      if (k <= 3 && !v2)
        for (const s of [-1, 0, 1]) {
          const rr = r0 * 0.85,
            a = s * 0.55,
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * rr, n[1] * rr, -0.15 - Math.abs(s) * 0.2]),
            d = vN([s * 0.25, 0.35, -1]),
            v = vN(vX(vX(d, n), d)),
            l = 1.1 - Math.abs(s) * 0.3 - k * 0.12;
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.05, 0.14],
                [l * 0.45, 0.16],
                [l, 0.22],
                [l * 0.7, 0.02],
                [l * 0.85, -0.06],
                [l * 0.4, -0.08],
                [-0.05, -0.14]
              ]),
              [0.1, 0.05, 0, 0.03, 0, 0.05, 0.1],
              plan(base, d, v, [[l * 0.2, 0]])[0],
              0.1,
              vX(d, v),
              { f: 0.22, garde: [2, 4], lisse: true }
            ),
            { c: C.poil, c2: C.poilH, ...doux }
          );
        }
      if (k === N) {
        const B = J[N];
        for (const a of [0, 2.1, -2.1]) {
          const n = [Math.sin(a), Math.cos(a), 0],
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(B, d, n, [
                [-0.35, 0],
                [0.1, 0.32],
                [0.45, 0.24],
                [1.05, 0.62],
                [0.8, 0.12],
                [1.35, 0.05],
                [0.85, -0.12],
                [0.4, -0.08],
                [-0.2, -0.06]
              ]),
              [0.1, 0.06, 0.04, 0, 0.04, 0, 0.04, 0.06, 0.1],
              plan(B, d, n, [[0.3, 0.06]])[0],
              0.1,
              vX(d, n),
              { f: 0.2, garde: [3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        }
        SH.flame(FQ, {
          p: vAdd(B, [0, 0, -0.1]),
          r: [-Math.PI / 2, 0, 0],
          s: 1.5
        });
      }
      SEG.push(b);
    }

    const patte = (k, av, s, boule) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        f = av ? 1 : -1,
        G = vAdd(A, [s * 0.36, -0.3, f * 0.2]),
        P = vAdd(G, [s * 0.1, -0.3 + (boule ? 0.22 : 0), f * 0.3 + (boule ? 0.18 : 0)]);
      b.add(K.tube(K.curve([A, vAdd(A, [s * 0.18, -0.1, f * 0.08]), G], 6), [0.3, 0.26, 0.2], nb(8)), {
        c: C.vert,
        ...doux
      });
      b.add(K.tube(K.curve([G, vAdd(G, [s * 0.06, -0.16, f * 0.15]), P], 6), [0.19, 0.17, 0.15], nb(8)), {
        c: C.creme,
        ...doux
      });
      poser(
        b,
        lame(
          plan(
            G,
            [0, 0, -f],
            [0, 1, 0],
            [
              [-0.12, 0.1],
              [0.3, 0.32],
              [0.2, 0.08],
              [0.5, 0.05],
              [0.15, -0.12]
            ]
          ),
          [0.07, 0, 0.04, 0, 0.07],
          vAdd(G, [0, 0.04, -f * 0.1]),
          0.07,
          [1, 0, 0],
          { f: 0.2, garde: [1, 3], lisse: true }
        ),
        { c: C.flamme, c2: C.flammeH, ...doux }
      );
      b.add(K.sph(0.19, nb(8), nb(6)), {
        p: P,
        s: [1.1, 0.8, 1.2],
        c: C.creme,
        ...doux
      });
      for (const a of [-0.55, 0, 0.55]) {
        const d = vN([s * 0.25 + Math.sin(a) * 0.9, boule ? 0.35 : -0.55, f * Math.cos(a) * 0.9]),
          q1 = vAdd(P, vSc(d, 0.15)),
          q2 = vAdd(q1, vAdd(vSc(d, 0.17), [0, boule ? 0.12 : -0.08, 0]));
        b.add(K.tube([q1, q2], [0.08, 0.065], nb(6)), { c: C.creme, ...doux });
        const dg = vN(vSub(q2, q1)),
          cr = [0, boule ? 0.05 : -0.07, 0];
        b.add(K.tube([q2, vAdd(q2, vSc(dg, 0.12)), vAdd(vAdd(q2, vSc(dg, 0.22)), cr)], [0.065, 0.045, 0], nb(5)), {
          c: C.noir,
          jit: 0,
          flat: !v2
        });
      }
      if (boule) {
        const Bo = vAdd(P, [s * 0.05, 0.34, f * 0.18]);
        b.add(K.sph(0.22, 10, 8), { p: Bo, c: C.noir, ch: 's', ...doux });
        const vers = vN([s * 0.6, 0.1, f * 0.8]),
          U = vN(vX([0, 1, 0], vers)),
          V = vX(vers, U),
          M = vAdd(Bo, vSc(vers, 0.21));
        for (const a of [0, 2.09, 4.19])
          b.add(K.sph(0.055, 6, 4), {
            p: vAdd(M, vAdd(vSc(U, Math.sin(a) * 0.065), vSc(V, Math.cos(a) * 0.065 + 0.02))),
            s: [1, 1, 0.5],
            c: C.trefle,
            ch: 'g',
            ...doux
          });
        b.add(K.box(0.025, 0.09, 0.02), {
          p: vAdd(M, vSc(V, -0.07)),
          c: C.trefle,
          ch: 'g',
          jit: 0
        });
      }
      return { b, pivot: A };
    };

    const patteV2 = (k, av, s) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        f = av ? 1 : -1,
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        G = vAdd(A, [s * 0.22, -0.9, -f * 0.12]), // le coude
        P = vAdd(G, [s * 0.04, -0.12, f * 0.72]), // le poignet
        Tv = [],
        Tt = [],
        Tp = [];
      const membre = (P0, P1, r0, r1, cd, AM, rangs) => {
        const lg = Math.hypot(...vSub(P1, P0)),
          d = vSc(vSub(P1, P0), 1 / lg),
          c0 = vN(vSub(cd, vSc(d, vDot(cd, d)))),
          e2 = vX(d, c0),
          rad = a => vAdd(vSc(c0, Math.cos(a)), vSc(e2, Math.sin(a))),
          Sm = (a, u, h) => vAdd(vAdd(P0, vSc(d, u * lg)), vSc(rad(a), r0 + (r1 - r0) * u + h));
        b.add(K.tube([P0, P1], [r0, r1], nb(8)), { c: C.peche, ...doux });
        const na = 10,
          nu = 4;
        for (let i = 0; i < na; i++)
          for (let j = 0; j < nu; j++) {
            const a0 = -AM - 0.05 + ((2 * AM + 0.1) * i) / na,
              a1 = -AM - 0.05 + ((2 * AM + 0.1) * (i + 1)) / na,
              u0 = j / nu,
              u1 = (j + 1) / nu,
              p = [Sm(a0, u0, 0.004), Sm(a1, u0, 0.004), Sm(a1, u1, 0.004), Sm(a0, u1, 0.004)],
              n = rad((a0 + a1) / 2);
            Tp.push([p[0], p[1], p[2], n], [p[0], p[2], p[3], n]);
          }
        for (let i = 0; i < rangs; i++) {
          const u0 = (i - 0.3) / rangs,
            ub = Math.min(1.04, u0 + 1.45 / rangs),
            uc = u0 + (ub - u0) * 0.3,
            rm = r0 + (r1 - r0) * uc,
            n = Math.max(3, Math.round((2 * AM * rm) / 0.13)),
            da = (2 * AM) / n,
            dec = i % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AM + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = u => 0.006 + 0.022 * Math.min(1, Math.max(0, (u - u0) / (ub - u0))),
              Q = [
                [a - ha * 0.9, u0],
                [a + ha * 0.9, u0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), uc + (ub - uc) * Math.sin(th)]);
            }
            const H = Q.map(q => Sm(q[0], q[1], lev(q[1]))),
              B = Q.map(q => Sm(q[0], q[1], -0.005)),
              um = (u0 + ub) / 2,
              c = Sm(a, um, lev(um) + 0.005),
              dehors = rad(a),
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.016))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              Tv.push([c, I[q], I[q2], dehors]);
              if (q >= 2 && q2 >= 2)
                Tt.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
      };
      membre(A, G, 0.2, 0.16, [s * 0.7, 0, -f], 1.75, 8);
      membre(G, P, 0.15, 0.12, [s * 0.6, -1, 0], 1.75, 6);
      poser(b, [A, forme(A, Tp, true)], { c: C.peau, ...doux });
      poser(b, [A, forme(A, Tv, true)], { c: C.vert, ...doux });
      poser(b, [A, forme(A, Tt, true)], { c: C.trait, ...doux });
      b.add(K.sph(0.16, nb(8), nb(6)), { p: G, c: C.peche, ...doux });
      {
        const dp = vN([s * 0.25, -0.35, -f]),
          u = vN(vX(dp, [0, 1, 0])),
          v = vX(u, dp),
          base = vSub(G, vSc(dp, 0.02)),
          bout = vAdd(G, vSc(dp, 0.38)),
          Tc = [],
          nc = 8;
        for (let i = 0; i < nc; i++) {
          const a0 = (i / nc) * Math.PI * 2,
            a1 = ((i + 1) / nc) * Math.PI * 2,
            pa = vAdd(base, vAdd(vSc(u, Math.cos(a0) * 0.14), vSc(v, Math.sin(a0) * 0.14))),
            pb = vAdd(base, vAdd(vSc(u, Math.cos(a1) * 0.14), vSc(v, Math.sin(a1) * 0.14)));
          Tc.push([pa, pb, bout, vSub(moy([pa, pb]), base)]);
        }
        poser(b, [G, forme(G, Tc, true)], { c: C.vert, ...doux });
      }
      const dF = vN(vSub(P, G)),
        M0 = vAdd(P, vSc(dF, 0.02)),
        M1 = vAdd(P, vSc(dF, 0.2)),
        cote = vN(vX([0, 1, 0], dF)),
        bas = vN(vX(dF, cote));
      b.add(K.tube([M0, M1], [0.14, 0.13], nb(8)), { c: C.creme, ...doux });
      for (const q of [M0, M1]) b.add(K.sph(q === M0 ? 0.14 : 0.13, nb(8), nb(6)), { p: q, c: C.creme, ...doux });
      for (const a of [-1, 0, 1]) {
        const q0 = vAdd(M1, vAdd(vSc(cote, a * 0.085), vSc(bas, -0.02))),
          q1 = vAdd(q0, vAdd(vSc(dF, 0.13), vSc(bas, 0.03))),
          q2 = vAdd(q1, vAdd(vSc(dF, 0.04), vSc(bas, 0.12)));
        b.add(K.tube(K.curve([q0, q1, q2], 4), [0.06, 0.055, 0.05], nb(6)), { c: C.creme, ...doux });
        b.add(K.sph(0.055, nb(6), nb(4)), { p: q1, c: C.creme, ...doux });
        const dg = vN(vSub(q2, q1));
        b.add(
          K.tube([q2, vAdd(q2, vSc(dg, 0.09)), vAdd(vAdd(q2, vSc(dg, 0.15)), vSc(dF, -0.06))], [0.05, 0.035, 0], nb(5)),
          {
            c: C.noir,
            ...doux
          }
        );
      }
      const Fr = [
          [0, 0],
          [0.08, 0.15],
          [0.32, 0.2],
          [0.58, 0.17],
          [0.7, 0.27],
          [0.76, 0.16],
          [1.05, 0.15],
          [1.6, 0.3],
          [1.12, 0.05],
          [1.38, -0.13],
          [0.98, -0.08],
          [0.78, -0.17],
          [0.66, -0.07],
          [0.34, -0.11],
          [0.08, -0.12]
        ],
        Er = [0.1, 0.08, 0.07, 0.05, 0, 0.05, 0.05, 0, 0.04, 0, 0.04, 0, 0.05, 0.07, 0.08],
        Ur = vN([s * 0.2, -0.06, -1]),
        Vr = vN(vSub([0, 1, 0], vSc(Ur, Ur[1]))),
        Nr = vSc(vN(vX(Ur, Vr)), 1),
        pied = vAdd(J[k - 1], [s * (r + 0.12), -r * 0.3, -L * 0.5 + 0.25]),
        axeR = u => (u < 1.05 ? 0.03 : 0.03 + (u - 1.05) * 0.1);
      for (const q of [
        [1, 1, C.bord],
        [0.62, 1.6, C.bleu]
      ]) {
        const Pr = Fr.map(e => vAdd(pied, vAdd(vSc(Ur, e[0]), vSc(Vr, axeR(e[0]) + (e[1] - axeR(e[0])) * q[0]))));
        poser(
          b,
          lame(
            Pr,
            Er.map(e => e * q[1] * 0.6),
            vAdd(pied, vAdd(vSc(Ur, 0.5), vSc(Vr, 0.03))),
            0.06 * q[1],
            Nr,
            { f: 0.2, garde: [4, 7, 9, 11], lisse: true }
          ),
          { c: q[2], ...doux }
        );
      }
      return { b, pivot: A };
    };

    parts.push(
      vol
        ? {
            name: 'tete',
            b: TE,
            pivot: [0, O[1], 0],
            anim: [
              { k: 'rot', axis: 'y', spin: true, sp: vol.sp },
              { k: 'pos', axis: 'y', amp: 0.8, sp: 0.7 }
            ]
          }
        : {
            name: 'tete',
            b: TE,
            pivot: J[0],
            anim: [
              { k: 'pos', axis: 'y', amp: 0.16, sp: 1.2 },
              { k: 'rot', axis: 'y', amp: 0.06, sp: w, ph: DPH }
            ]
          },
      ...(v2
        ? [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              anim: [{ k: 'rot', axis: 'x', amp: 0.01, sp: 1.6 }]
            },
            {
              name: 'joues',
              b: JO,
              parent: 'tete',
              pivot: T([0, -0.05, 0.3]),
              anim: [
                { k: 'scl', axis: 'z', amp: 0.09, sp: 5.5 },
                { k: 'scl', axis: 'y', amp: 0.06, sp: 4.1, ph: 1 }
              ]
            }
          ]
        : [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.6 }]
            },
            {
              name: 'moustaches',
              b: MO,
              parent: 'tete',
              pivot: T([0, 0.12, 1.86]),
              anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 2.1 }]
            }
          ])
    );
    CRIN.forEach((m, n) => {
      const phi = n * 2.1;
      meche(m, 520 + n * 4, C.bleu, C.bord).forEach((q, j) =>
        parts.push({
          name: 'meche' + (n + 1) + '_' + (j + 1),
          b: q.b,
          parent: j ? 'meche' + (n + 1) + '_' + j : 'tete',
          pivot: q.pivot,
          anim: [
            { k: 'rot', axis: 'y', amp: [0.07, 0.1, 0.13][j], sp: 3.4 + 0.37 * (n % 3), ph: phi - 1.1 * j },
            { k: 'rot', axis: 'x', amp: [0.05, 0.07, 0.1][j], sp: 2.6 + 0.29 * (n % 4), ph: 1.3 * phi - 1.0 * j }
          ]
        })
      );
    });
    for (let k = 1; k <= N; k++) {
      const amp = AY * (0.55 + (0.45 * k) / N);
      parts.push({
        name: 'anneau' + k,
        b: SEG[k - 1],
        parent: k === 1 ? 'tete' : 'anneau' + (k - 1),
        pivot: J[k - 1],
        anim: [
          { k: 'rot', axis: 'y', amp, sp: w, ph: -k * DPH },
          { k: 'rot', axis: 'x', amp: AX, sp: w * 0.5, ph: -k * DPH * 0.5 }
        ]
      });
    }
    parts.push({
      name: 'flammeQueue',
      b: FQ,
      parent: 'anneau' + N,
      pivot: J[N],
      anim: [
        { k: 'scl', axis: 'z', amp: 0.18, sp: 9 },
        { k: 'scl', axis: 'x', amp: 0.1, sp: 7, ph: 1 }
      ]
    });
    for (const q of [
      [2, true, 1, 'patteAvG', false],
      [2, true, -1, 'patteAvD', true],
      [10, false, 1, 'patteArG', false],
      [10, false, -1, 'patteArD', false]
    ].filter(q => !v2 || q[1])) {
      const p = v2 ? patteV2(q[0], q[1], q[2]) : patte(q[0], q[1], q[2], q[4]);
      parts.push({
        name: q[3],
        b: p.b,
        parent: 'anneau' + q[0],
        pivot: p.pivot,
        anim: [
          {
            k: 'rot',
            axis: 'x',
            amp: 0.22,
            sp: 1.8,
            ph: q[2] > 0 ? 0 : Math.PI
          }
        ]
      });
    }
    return parts;
  };

  MODELS['cel.dragon'] = () => ({
    parts: dragon([0, 0, 0], null, true),
    bake: {},
    scale: 1
  });
}
{
  const { PAL } = K,
    PI = Math.PI,
    TWO = 2 * PI;
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    MARB = 0xc9c1b2,
    GRIS = 0xb8c3d6,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    PLAN = 0x2b70d6,
    PLANL = 0xd8f0ff,
    BLOC = 0xf6f3ec,
    BLOCD = 0xd9d3c5,
    VEINE = 0x8fcfe8,
    AZ = 0x36c6ff,
    AZL = 0xbff6ff,
    AZD = 0x1b5fd6,
    NUA = 0xffffff,
    NUAD = 0xdfe8f5,
    CYP = 0x2f5e3a,
    CYPL = 0x4f8a55;
  const arc = (cx, cy, r, t0, t1, n) => {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
    return o;
  };
  const plat = (b, poly, z0, d, o) =>
    b.add(
      K.prism(
        poly.map(p => [p[0], -p[1]]),
        d,
        { y0: z0 }
      ),
      Object.assign({ r: [PI / 2, 0, 0] }, o)
    );
  const archP = (hw, hh, n) =>
    [
      [-hw, 0],
      [hw, 0]
    ].concat(arc(0, hh, hw, 0, PI, n));
  const colonne = (b, p, h, r, or) =>
    b.group({ p }, b => {
      b.add(K.box(r * 2.7, 0.28, r * 2.7), { p: [0, 0.14, 0], c: MARD, jit: 0.02 });
      b.add(K.cyl(r * 1.05, r * 1.15, 0.16, 10), { p: [0, 0.36, 0], c: MAR, jit: 0 });
      b.add(K.cyl(r * 0.86, r, h - 0.74, 10, { open: true }), {
        p: [0, 0.44 + (h - 0.74) / 2, 0],
        c: MARD,
        c2: MAR,
        jit: 0.02
      });
      b.add(K.cyl(r * 1.25, r * 0.9, 0.18, 10), { p: [0, h - 0.39, 0], c: or ? DOR : MAR, ch: or ? 's' : 'm', jit: 0 });
      b.add(K.box(r * 2.7, 0.26, r * 2.7), {
        p: [0, h - 0.13, 0],
        c: or ? DOR : MAR,
        c2: or ? DORL : undefined,
        ch: or ? 's' : 'm',
        jit: 0.02
      });
    });
  const nuage = (b, p, s) => {
    for (const [dx, dy, dz, r] of [
      [0, 0, 0, 0.42],
      [0.38, -0.05, 0.1, 0.32],
      [-0.36, -0.04, -0.08, 0.34],
      [0.1, 0.12, -0.25, 0.28],
      [-0.12, -0.1, 0.28, 0.26]
    ])
      b.add(K.ico(r * s, 1), {
        p: [p[0] + dx * s, p[1] + dy * s, p[2] + dz * s],
        s: [1, 0.62, 1],
        c: NUAD,
        c2: NUA,
        jit: 0.04
      });
  };
  const bloc = (b, p, s, ry) =>
    b.group({ p, r: [0, ry || 0, 0] }, b => {
      const h = s * 0.78;
      b.add(K.box(s, h, s * 0.9, 1, 0.92), { p: [0, h / 2, 0], c: BLOCD, c2: BLOC, jit: 0.05 });
      b.add(K.box(s * 0.7, 0.02, 0.05), { p: [-s * 0.05, h + 0.005, s * 0.1], r: [0, 0.5, 0], c: VEINE, jit: 0 });
      b.add(K.box(s * 0.45, 0.02, 0.04), { p: [s * 0.15, h + 0.005, -s * 0.2], r: [0, -0.7, 0], c: VEINE, jit: 0 });
      b.add(K.box(s * 0.55, 0.04, 0.02), { p: [0, h * 0.55, s * 0.455], r: [0, 0, 0.35], c: VEINE, jit: 0 });
      b.add(K.box(0.02, 0.04, s * 0.5), { p: [s * 0.505, h * 0.4, 0], r: [-0.3, 0, 0], c: VEINE, jit: 0 });
    });
  const cristal = (b, p, s, rx, rz, c, cl) => {
    b.add(K.cyl(0.07 * s, 0.11 * s, 0.34 * s, 6), {
      p: [p[0], p[1] + 0.17 * s, p[2]],
      r: [rx || 0, 0, rz || 0],
      c: c || AZD,
      c2: cl || AZ,
      ch: 'g',
      jit: 0
    });
    b.add(K.cone(0.07 * s, 0.18 * s, 6), {
      p: [p[0] - Math.sin(rz || 0) * 0.43 * s, p[1] + 0.43 * s, p[2] + Math.sin(rx || 0) * 0.43 * s],
      r: [rx || 0, 0, rz || 0],
      c: cl || AZ,
      c2: AZL,
      ch: 'g',
      jit: 0
    });
  };
  const cypres = (b, x, z, s) => {
    b.add(K.cyl(0.42 * s, 0.36 * s, 0.5 * s, 8), { p: [x, 0.25 * s + 0.4, z], c: MARD, c2: MAR, jit: 0.02 });
    b.add(K.cyl(0.44 * s, 0.44 * s, 0.07, 8), { p: [x, 0.5 * s + 0.4, z], c: DOR, ch: 's', jit: 0 });
    b.add(
      K.lathe(
        [
          [0.02, 0],
          [0.32, 0.3],
          [0.36, 1.0],
          [0.28, 1.8],
          [0.14, 2.5],
          [0.02, 2.9]
        ].map(q => [q[0] * s, q[1] * s]),
        8
      ),
      { p: [x, 0.5 * s + 0.4, z], c: CYP, c2: CYPL, jit: 0.05 }
    );
  };
  const lanterne = (b, p, or, glow) => {
    b.add(K.cyl(0.06, 0.08, 1.9, 6), { p: [p[0], p[1] + 0.95, p[2]], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
    b.add(K.oct(0.2), { p: [p[0], p[1] + 2.15, p[2]], s: [1, 1.5, 1], c: glow, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.torus(0.18, 0.03, 4, 10), { p: [p[0], p[1] + 2.15, p[2]], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.cone(0.08, 0.2, 6), { p: [p[0], p[1] + 2.55, p[2]], c: DOR, ch: 's', jit: 0 });
  };
  const dome = (b, y, R, ner) => {
    const Q = R * 0.22,
      prof = [
        [R, y - 0.05],
        [R * 0.99, y + 0.5 * Q],
        [R * 0.9, y + 1.5 * Q],
        [R * 0.7, y + 2.7 * Q],
        [R * 0.45, y + 3.5 * Q],
        [R * 0.2, y + 3.9 * Q],
        [0.2 * R, y + 4.0 * Q]
      ];
    b.add(K.lathe(prof, 16), { c: DOR, c2: DORL, ch: 's', jit: 0.03 });
    if (ner)
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8;
        b.add(
          K.tube(
            prof
              .slice(1)
              .map(q => [Math.sin(t) * (q[0] * 1.03 + 0.04), q[1] + 0.03, Math.cos(t) * (q[0] * 1.03 + 0.04)]),
            0.05,
            3
          ),
          { c: DORL, ch: 's', jit: 0 }
        );
      }
    b.add(K.cyl(0.2 * R, 0.24 * R, 1.4 * Q, 8), { p: [0, y + 4.7 * Q, 0], c: MAR, jit: 0.02 });
    b.add(K.cone(0.28 * R, 0.9 * Q, 8), { p: [0, y + 5.8 * Q, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
    return y + 6.3 * Q;
  };

  const engrenage = (b, c, R, n, axe, ep, teinte) =>
    b.group({ p: c, r: axe === 'x' ? [0, PI / 2, 0] : [0, 0, 0] }, g => {
      const C = teinte || DOR,
        CL = teinte ? K.mix(teinte, 0xffffff, 0.35) : DORL,
        e = ep || 0.12,
        td = Math.max(0.1, R * 0.2);
      g.add(K.torus(R - td * 0.25, td * 0.55, 4, Math.max(16, n * 2)), { c: C, c2: CL, ch: 's', jit: 0 });
      for (let i = 0; i < n; i++) {
        const a = (i * TWO) / n;
        g.add(K.box(td * 1.1, td * 0.9, e), {
          p: [Math.cos(a) * (R + td * 0.35), Math.sin(a) * (R + td * 0.35), 0],
          r: [0, 0, a],
          c: C,
          c2: CL,
          ch: 's',
          jit: 0
        });
      }
      const ns = R > 0.6 ? 6 : 4;
      for (let i = 0; i < ns; i++)
        g.add(K.box(R * 1.9, td * 0.45, e * 0.8), { r: [0, 0, (i * PI) / ns], c: C, ch: 's', jit: 0 });
      g.add(K.cyl(R * 0.22, R * 0.22, e * 1.6, 10), { r: [PI / 2, 0, 0], c: CL, ch: 's', jit: 0 });
      g.add(K.oct(R * 0.12), { p: [0, 0, e * 0.9], c: VIT, ch: 'g', jit: 0 });
    });

  const MAQ = [
    [-2.3, -1.95],
    [-1.45, -1.95],
    [-0.6, -1.95],
    [0.25, -1.95],
    [1.1, -1.95],
    [-2.55, -1.05],
    [-2.55, -0.3],
    [-2.55, 0.45],
    [-2.55, 1.2],
    [2.55, -1.05],
    [2.55, -0.3],
    [2.55, 0.45],
    [2.55, 1.2]
  ];
  MODELS['vil.atelier'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      or = L >= 5,
      b = K.make(733),
      fl = K.make(735),
      an = K.make(736),
      cr = K.make(737),
      parts = [];
    let ng = 0;
    const tourne = (c, R, n, axe, sp, ep, teinte) => {
      const g = K.make(760 + ng);
      engrenage(g, c, R, n, axe, ep, teinte);
      parts.push({
        name: 'eng' + ng++,
        b: g,
        parent: 'body',
        pivot: c,
        anim: [{ k: 'rot', axis: axe, spin: true, sp }]
      });
    };
    const Y0 = 0.6,
      W = 3.3,
      ZF = 1.9,
      ZB = -2.7,
      HM = 4.3,
      yT = Y0 + HM,
      col = [],
      T = 0.35, // l'épaisseur des murs
      FY = Y0 + 0.5, // le sol de la salle (dessus du socle)
      DW = 1.3, // demi-largeur de la porte
      DH = 2.35, // hauteur de la porte (puis la lunette)
      cerc = (x, z, r) => col.push([+x.toFixed(2), +z.toFixed(2), r]);
    for (let k = 0; k < 3; k++)
      b.add(K.box(2 * W + 3.6 - k * 0.7, 0.2, ZF - ZB + 5.0 - k * 0.7), {
        p: [0, 0.1 + k * 0.2, 0.55 - k * 0.1],
        c: k === 2 ? MAR : MARD,
        c2: MAR,
        jit: 0.02
      });
    b.add(K.box(2 * W + 2.3, 0.02, 0.08), { p: [0, Y0 + 0.01, ZF + 2.6], c: DOR, ch: 's', jit: 0 });
    for (let i = 0; i < 5; i++)
      b.add(K.box(0.9, 0.02, 0.9), { p: [-2.0 + i, Y0 + 0.012, ZF + 1.9], r: [0, PI / 4, 0], c: GRIS, jit: 0 });
    const mur = (w, h, d, x, y, z) => b.add(K.box(w, h, d), { p: [x, y, z], c: MAR, c2: 0xfffaf0, jit: 0.02 });
    mur(2 * W, HM, T, 0, Y0 + HM / 2, ZB + T / 2);
    for (const sx of [-1, 1]) {
      mur(T, HM, ZF - ZB, sx * (W - T / 2), Y0 + HM / 2, (ZF + ZB) / 2);
      mur(W - DW, HM, T, (sx * (W + DW)) / 2, Y0 + HM / 2, ZF - T / 2);
    }
    mur(2 * DW, yT - FY - DH, T, 0, (yT + FY + DH) / 2, ZF - T / 2);
    for (let x = -W + 0.2; x <= W; x += 0.55) cerc(x, ZB + T / 2, 0.42);
    for (let z = ZB + 0.5; z < ZF - 0.2; z += 0.55) for (const sx of [-1, 1]) cerc(sx * (W - T / 2), z, 0.42);
    for (const x of [1.72, 2.27, 2.82, 3.2]) for (const sx of [-1, 1]) cerc(sx * x, ZF - T / 2, 0.42);
    b.add(K.box(2 * W + 0.3, 0.5, ZF - ZB + 0.3), { p: [0, Y0 + 0.25, (ZF + ZB) / 2], c: MARD, jit: 0.02 });
    for (const sx of [-1, 1])
      for (const z of [ZB + 0.15, (ZF + ZB) / 2, ZF - 0.15])
        b.add(K.box(0.34, HM - 0.5, 0.34), {
          p: [sx * (W + 0.05), Y0 + 0.5 + (HM - 0.5) / 2, z],
          c: MARD,
          c2: MAR,
          jit: 0.02
        });
    b.add(K.box(2 * W + 0.4, 0.32, ZF - ZB + 0.4), { p: [0, yT - 0.16, (ZF + ZB) / 2], c: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 0.42, 0.1, ZF - ZB + 0.42), {
      p: [0, yT - 0.42, (ZF + ZB) / 2],
      c: DOR,
      c2: DORL,
      ch: 's',
      jit: 0
    });
    b.group({ p: [-W - 0.01, Y0 + 0.55, -0.45], r: [0, -PI / 2, 0] }, g => {
      plat(g, archP(1.75, 3.0, 10), -0.03, 0.16, { c: MARD, jit: 0.02 });
      plat(g, archP(1.55, 2.85, 10), 0.1, 0.04, { c: 0x2a2f5a, c2: 0x3a3f72, jit: 0 });
      g.add(K.box(3.4, 0.14, 0.4), { p: [0, 0.07, 0.2], c: DOR, ch: 's', jit: 0 });
    });
    {
      const x = -W - 0.22,
        zc = -0.45,
        yb = Y0 + 0.55;
      tourne([x, yb + 1.45, zc + 0.15], 0.95, 16, 'x', 0.35, 0.14);
      tourne([x - 0.02, yb + 2.45, zc - 1.0], 0.55, 10, 'x', -0.6, 0.12);
      tourne([x - 0.02, yb + 0.7, zc - 1.2], 0.42, 8, 'x', -0.8, 0.12);
      tourne([x - 0.04, yb + 2.85, zc + 0.95], 0.36, 8, 'x', -0.93, 0.1);
      tourne([x - 0.04, yb + 0.6, zc + 1.25], 0.4, 8, 'x', -0.83, 0.1, 0xc98a3a);
    }
    for (const sx of [1])
      for (const z of [-1.6, 0.6])
        b.group({ p: [sx * (W + 0.01), Y0 + 1.3, z], r: [0, (sx * PI) / 2, 0] }, g => {
          plat(g, archP(0.55, 1.4, 6), -0.03, 0.12, { c: MARD, jit: 0.02 });
          plat(g, archP(0.42, 1.28, 6), 0.06, 0.04, { c: VIT, c2: VITL, ch: 'g', jit: 0 });
          g.add(K.box(0.04, 1.65, 0.05), { p: [0, 0.82, 0.12], c: DOR, ch: 's', jit: 0 });
        });
    b.group({ p: [0, FY, ZF + 0.01] }, g => {
      const ext = arc(0, DH, DW + 0.2, 0, PI, 12),
        int = arc(0, DH, DW, 0, PI, 12).reverse();
      plat(g, ext.concat(int), -0.02, 0.3, { c: MARD, jit: 0.02 });
      for (const sx of [-1, 1]) g.add(K.box(0.2, DH, 0.3), { p: [sx * (DW + 0.1), DH / 2, 0.13], c: MARD, jit: 0.02 });
      plat(g, arc(0, DH, DW, 0, PI, 12), 0.04, 0.06, { c: PLAN, c2: 0x4a8ef0, ch: 'g', jit: 0 });
      for (const [x, y, w, h] of [
        [-0.5, 2.95, 0.55, 0.4],
        [-0.5, 3.17, 0.6, 0.025],
        [0.12, 2.95, 0.025, 0.45],
        [0.5, 3.1, 0.45, 0.025],
        [0.5, 2.92, 0.45, 0.025],
        [0.5, 2.75, 0.3, 0.025]
      ])
        g.add(K.box(w, h, 0.02), { p: [x, y, 0.12], c: PLANL, ch: 'g', jit: 0 });
    });
    b.add(K.box(3.2, 0.06, 0.4), { p: [0, Y0 + 0.53, ZF + 0.2], c: DOR, ch: 's', jit: 0 });
    {
      const X0 = W - T,
        Z0 = ZB + T,
        Z1 = ZF - T,
        ZM = (Z0 + Z1) / 2;
      b.add(K.box(2 * X0, 0.03, Z1 - Z0 + 0.4), { p: [0, FY + 0.015, ZM + 0.2], c: MAR, c2: 0xfffaf0, jit: 0 });
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 4; j++)
          b.add(K.box(0.7, 0.012, 0.7), {
            p: [i * 1.2, FY + 0.032, Z0 + 0.6 + j * 1.2],
            r: [0, PI / 4, 0],
            c: GRIS,
            jit: 0
          });
      b.add(K.torus(1.0, 0.03, 4, 28), {
        p: [0, FY + 0.04, 0.0],
        r: [PI / 2, 0, 0],
        c: DOR,
        c2: DORL,
        ch: 's',
        jit: 0
      });
      b.add(K.torus(0.55, 0.025, 4, 22), { p: [0, FY + 0.04, 0.0], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
      for (const [w, d, x, z] of [
        [2 * X0, 0.06, 0, Z0 + 0.03],
        [0.06, Z1 - Z0, -X0 + 0.03, ZM],
        [0.06, Z1 - Z0, X0 - 0.03, ZM]
      ]) {
        b.add(K.box(w, 0.9, d), { p: [x, FY + 0.45, z], c: MARD, jit: 0 });
        b.add(K.box(w + (w > d ? 0 : 0.04), 0.05, d + (w > d ? 0.04 : 0)), {
          p: [x, FY + 0.92, z],
          c: DOR,
          ch: 's',
          jit: 0
        });
        b.add(K.box(w + (w > d ? 0 : 0.06), 0.1, d + (w > d ? 0.06 : 0)), {
          p: [x, yT - 0.5, z],
          c: DOR,
          c2: DORL,
          ch: 's',
          jit: 0
        });
      }
      const planMur = (x, y, z, ry, w, h, k) =>
        b.group({ p: [x, y, z], r: [0, ry, 0] }, g => {
          g.add(K.box(w + 0.14, h + 0.14, 0.04), { p: [0, 0, 0], c: DOR, ch: 's', jit: 0 });
          g.add(K.box(w, h, 0.05), { p: [0, 0, 0.012], c: PLAN, c2: 0x4a8ef0, ch: 'g', jit: 0 });
          const L =
            k % 2
              ? [
                  [-0.25, 0.1, 0.4, 0.3],
                  [-0.25, 0.28, 0.5, 0.02],
                  [0.2, 0.0, 0.02, 0.4],
                  [0.3, 0.2, 0.3, 0.02],
                  [0.3, -0.1, 0.3, 0.02],
                  [0, -0.3, 0.7, 0.02]
                ]
              : [
                  [0.2, 0.05, 0.45, 0.35],
                  [-0.3, 0.25, 0.4, 0.02],
                  [-0.3, 0.1, 0.03, 0.3],
                  [-0.2, -0.2, 0.5, 0.02],
                  [0.15, -0.3, 0.6, 0.02],
                  [-0.35, -0.05, 0.25, 0.02]
                ];
          for (const [lx, ly, lw, lh] of L)
            g.add(K.box(lw * (w / 1.2), lh * (h / 0.85), 0.02), {
              p: [lx * (w / 1.2), ly * (h / 0.85), 0.042],
              c: PLANL,
              ch: 'g',
              jit: 0
            });
        });
      planMur(-1.9, FY + 2.45, Z0 + 0.04, 0, 1.2, 0.85, 0);
      planMur(0.0, FY + 2.45, Z0 + 0.04, 0, 1.2, 0.85, 1);
      planMur(1.9, FY + 2.45, Z0 + 0.04, 0, 1.2, 0.85, 2);
      for (const z of [-0.85, 0.85]) {
        planMur(-X0 + 0.04, FY + 2.45, z, PI / 2, 1.2, 0.85, z > 0 ? 0 : 1);
        planMur(X0 - 0.04, FY + 2.45, z, -PI / 2, 1.2, 0.85, z > 0 ? 1 : 2);
      }
      const table = (x, z, L, P, ry) =>
        b.group({ p: [x, FY, z], r: [0, ry, 0] }, g => {
          g.add(K.box(L, 0.09, P), { p: [0, 0.84, 0], c: MAR, c2: 0xfffaf0, jit: 0 });
          g.add(K.box(L + 0.04, 0.03, P + 0.04), { p: [0, 0.78, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
          for (const sx of [-1, 1])
            g.add(K.box(0.14, 0.76, P - 0.15), { p: [sx * (L / 2 - 0.25), 0.38, 0], c: MARD, c2: MAR, jit: 0 });
          g.add(K.box(L - 0.5, 0.1, 0.1), { p: [0, 0.3, 0], c: MARD, jit: 0 });
        });
      table(-0.6, -1.95, 4.3, 0.7, 0);
      table(-2.55, 0.02, 2.95, 0.7, PI / 2);
      table(2.55, 0.02, 2.95, 0.7, PI / 2);
      for (let i = 0; i < 5; i++)
        b.add(K.torus(0.06, 0.018, 3, 6), {
          p: [0, yT - 0.48 - i * 0.2, 0.0],
          r: [0, (i % 2) * (PI / 2), PI / 2],
          c: DOR,
          ch: 's',
          jit: 0
        });
      b.add(K.torus(0.5, 0.04, 4, 18), { p: [0, yT - 1.55, 0], r: [PI / 2, 0, 0], c: DOR, c2: DORL, ch: 's', jit: 0 });
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        b.add(K.oct(0.09), {
          p: [Math.sin(t) * 0.5, yT - 1.72, Math.cos(t) * 0.5],
          s: [1, 1.7, 1],
          c: AZ,
          c2: AZL,
          ch: 'g',
          jit: 0
        });
      }
      b.add(K.oct(0.16), { p: [0, yT - 1.62, 0], s: [1, 1.6, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      for (const [x, z] of MAQ.map(m => [m[0], m[1]]))
        b.add(K.cyl(0.32, 0.35, 0.04, 10), { p: [x, FY + 0.9, z], c: DOR, ch: 's', jit: 0 });
      for (const [x, z] of MAQ) if (Math.abs(x) > 2.4) cerc(x, z, 0.5);
      for (const x of [-2.3, -1.45, -0.6, 0.25, 1.1]) cerc(x, -1.95, 0.45);
      cerc(2.3, -1.95, 0.35); // le bâtisseur
    }
    const zp = ZF + 1.35,
      hc = HM - 0.2;
    for (const x of [-2.75, -1.15, 1.15, 2.75]) {
      colonne(b, [x, Y0, zp], hc, 0.24, true);
      cerc(x, zp, 0.32);
    }
    b.add(K.box(2 * W + 0.6, 0.5, 1.6), { p: [0, Y0 + hc + 0.25, zp - 0.55], c: MAR, jit: 0.02 });
    b.add(K.box(2 * W + 0.62, 0.12, 1.62), { p: [0, Y0 + hc + 0.08, zp - 0.55], c: DOR, c2: DORL, ch: 's', jit: 0 });
    const yf = Y0 + hc + 0.5,
      fp = [
        [-W - 0.3, 0],
        [W + 0.3, 0],
        [0, 1.35]
      ];
    b.group({ p: [0, yf, zp + 0.25] }, g => {
      plat(g, fp, -0.0, 0.5, { c: MAR, c2: 0xfffaf0, jit: 0.02 });
      for (const sd of [1, -1])
        g.add(K.box(Math.hypot(W + 0.3, 1.35) + 0.1, 0.16, 0.56), {
          p: [(sd * (W + 0.3)) / 2, 0.7, -0.25],
          r: [0, 0, -sd * Math.atan2(1.35, W + 0.3)],
          c: or ? DOR : MARD,
          ch: or ? 's' : 'm',
          jit: 0
        });
      g.add(K.cyl(0.62, 0.62, 0.05, 16), { p: [0, 0.6, 0.53], r: [PI / 2, 0, 0], c: 0x3f5fa8, jit: 0 });
    });
    tourne([0, yf + 0.6, zp + 0.84], 0.45, 12, 'z', 0.5, 0.1);
    for (const sd of [1, -1]) tourne([sd * 0.86, yf + 0.36, zp + 0.82], 0.26, 8, 'z', -0.87, 0.08);
    for (const [x, z, w, d] of [
      [0, ZF + 0.15, 2 * W + 0.3, 0.12],
      [0, ZB - 0.15, 2 * W + 0.3, 0.12],
      [W + 0.15, (ZF + ZB) / 2, 0.12, ZF - ZB + 0.3],
      [-W - 0.15, (ZF + ZB) / 2, 0.12, ZF - ZB + 0.3]
    ]) {
      b.add(K.box(w, 0.1, d), { p: [x, yT + 0.6, z], c: MAR, jit: 0.02 });
      const n = Math.round(Math.max(w, d) / 0.45);
      for (let i = 0; i <= n; i++) {
        const u = -0.5 + i / n;
        b.add(K.cyl(0.05, 0.07, 0.5, 6), {
          p: [w > d ? x + u * w : x, yT + 0.3, w > d ? z : z + u * d],
          c: MARD,
          jit: 0
        });
      }
    }
    const zd = (ZF + ZB) / 2 - 0.2,
      RD = 1.75,
      HT = 1.3;
    b.group({ p: [0, 0, zd] }, g => {
      g.add(K.cyl(RD + 0.15, RD + 0.25, 0.3, 16), { p: [0, yT + 0.15, 0], c: MARD, jit: 0.02 });
      g.add(K.cyl(RD, RD, HT, 16), { p: [0, yT + 0.3 + HT / 2, 0], c: MAR, jit: 0.02 });
      for (let j = 0; j < 8; j++) {
        const t = (j * TWO) / 8 + PI / 8;
        g.group({ p: [Math.sin(t) * (RD - 0.02), yT + 0.55, Math.cos(t) * (RD - 0.02)], r: [0, t, 0] }, h => {
          plat(h, archP(0.22, 0.6, 4), -0.02, 0.06, { c: VIT, c2: VITL, ch: 'g', jit: 0 });
        });
        g.add(K.box(0.14, HT, 0.14), {
          p: [Math.sin(t + PI / 8) * RD, yT + 0.3 + HT / 2, Math.cos(t + PI / 8) * RD],
          r: [0, t, 0],
          c: MARD,
          jit: 0
        });
      }
      g.add(K.cyl(RD + 0.12, RD + 0.12, 0.14, 16), { p: [0, yT + 0.32 + HT, 0], c: DOR, ch: 's', jit: 0 });
    });
    let ytop;
    b.group({ p: [0, 0, zd] }, g => {
      ytop = dome(g, yT + 0.4 + HT, RD + 0.1, L >= 3);
    });
    const gx = W + 2.3,
      gz = 0.4,
      GH = 6.6;
    b.add(K.cyl(0.55, 0.65, 0.4, 10), { p: [gx, 0.2, gz], c: MARD, jit: 0.02 });
    b.add(K.cyl(0.32, 0.38, GH, 10), { p: [gx, GH / 2 + 0.2, gz], c: MAR, c2: 0xfffaf0, jit: 0.02 });
    for (const y of [1.2, 3.0, 4.8]) b.add(K.cyl(0.4, 0.4, 0.12, 10), { p: [gx, y, gz], c: DOR, ch: 's', jit: 0 });
    b.add(K.oct(0.3), { p: [gx, GH + 0.45, gz], s: [1, 1.5, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.box(0.24, 0.24, 3.4), { p: [gx, GH, gz + 1.3], c: DOR, c2: DORL, ch: 's', jit: 0 });
    b.add(K.box(0.12, 0.12, 2.0), { p: [gx, GH - 0.75, gz + 0.85], r: [-0.65, 0, 0], c: DOR, ch: 's', jit: 0 });
    const chaine = (x, y0, y1, z) => {
      const n = Math.max(2, Math.round((y0 - y1) / 0.22));
      for (let i = 0; i < n; i++)
        b.add(K.torus(0.07, 0.022, 3, 6), {
          p: [x, y0 - i * ((y0 - y1) / n), z],
          r: [0, (i % 2) * (PI / 2), PI / 2],
          c: DOR,
          ch: 's',
          jit: 0
        });
    };
    tourne([gx + 0.55, 1.55, gz], 1.25, 18, 'x', 0.3, 0.16);
    tourne([gx + 0.5, 3.05, gz + 0.35], 0.45, 8, 'x', -0.83, 0.12);
    b.add(K.box(0.12, 0.12, 0.9), { p: [gx + 0.42, 1.55, gz], r: [0, 0, 0], c: MARD, jit: 0 });
    b.add(K.cyl(0.08, 0.08, 0.7, 8), { p: [gx + 0.22, 1.55, gz], r: [0, 0, PI / 2], c: DOR, ch: 's', jit: 0 });
    const cz = gz + 2.85;
    chaine(gx, GH - 0.15, GH - 2.4, cz);
    if (or) chaine(gx, GH - 0.15, GH - 2.4, cz - 1.0);
    bloc(fl, [gx, GH - 3.15, cz - (or ? 0.5 : 0)], or ? 0.95 : 0.8, 0.3);
    nuage(fl, [gx, GH - 3.4, cz - (or ? 0.5 : 0)], 1.0);
    for (const [x, y, z, s, ry] of [
      [-W - 1.0, 2.2, ZF + 0.9, 0.7, 0.2],
      [-W - 2.0, 3.1, ZF - 0.5, 0.6, -0.4],
      [-W - 1.2, 4.1, ZF - 1.9, 0.5, 0.6]
    ]) {
      bloc(fl, [x, y, z], s, ry);
      nuage(fl, [x, y - 0.18, z], s * 1.3);
    }
    parts.push({
      name: 'flotte',
      b: fl,
      parent: 'body',
      pivot: [0, 0, 0],
      anim: [{ k: 'pos', axis: 'y', amp: 0.35, sp: 0.45 }]
    });
    col.push([gx, gz, 0.8]);
    const vx = -W - 1.0,
      vz = ZF + 2.6;
    b.add(K.cyl(0.55, 0.35, 0.6, 10), { p: [vx, 0.3, vz], c: MARD, c2: MAR, jit: 0.02 });
    b.add(K.cyl(0.85, 0.6, 0.35, 12), { p: [vx, 0.78, vz], c: MAR, jit: 0.02 });
    b.add(K.torus(0.85, 0.05, 4, 16), { p: [vx, 0.96, vz], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    for (const [dx, dz, s, rx, rz] of [
      [0, 0, 1.6, 0, 0],
      [-0.35, -0.1, 1.2, 0.15, 0.35],
      [0.32, 0.12, 1.25, -0.1, -0.3],
      [0.05, 0.38, 1.0, 0.35, 0.05],
      [-0.1, -0.4, 1.0, -0.35, -0.1]
    ])
      cristal(b, [vx + dx, 0.92, vz + dz], s, rx, rz);
    col.push([vx, vz, 0.9]);
    for (const sx of [-1, 1]) cypres(b, sx * (W + 1.15), ZF + 0.5 + (sx > 0 ? 1.6 : -0.2), 1.0);
    for (const sx of [-1, 1]) lanterne(b, [sx * 1.95, Y0, ZF + 2.7], or, VIT);
    if (L >= 2) {
      const px = -1.2,
        pz = ZB - 2.0;
      for (const dx of [-0.95, 0.95]) for (const dz of [-1.0, 1.0]) colonne(b, [px + dx, 0.0, pz + dz], 3.0, 0.16, or);
      for (const dx of [-0.95, 0.95])
        b.add(K.box(0.16, 0.18, 2.5), { p: [px + dx, 3.08, pz], c: DOR, ch: 's', jit: 0 });
      for (let i = 0; i < 5; i++)
        b.add(K.box(2.3, 0.1, 0.1), { p: [px, 3.22, pz - 0.9 + i * 0.45], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.box(1.5, 0.1, 1.3), { p: [px, 0.95, pz], c: MAR, jit: 0.02 });
      for (const dx of [-0.6, 0.6]) b.add(K.box(0.12, 0.9, 1.1), { p: [px + dx, 0.45, pz], c: MARD, jit: 0 });
      b.add(K.box(1.0, 0.03, 0.7), { p: [px - 0.1, 1.01, pz + 0.1], r: [0, 0.2, 0], c: PLAN, c2: 0x4a8ef0, jit: 0 });
      b.add(K.cyl(0.14, 0.16, 0.35, 8), { p: [px + 0.45, 1.18, pz - 0.3], c: MAR, jit: 0 });
      b.add(K.cone(0.18, 0.25, 8), { p: [px + 0.45, 1.48, pz - 0.3], c: DOR, ch: 's', jit: 0 });
      col.push([px, pz, 1.5]);
    }
    if (L >= 3) {
      const R = RD + 2.4,
        yc = yT + 0.4 + HT + 1.5;
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        bloc(an, [Math.sin(t) * R, yc - 0.3, zd + Math.cos(t) * R], 0.6, t);
        nuage(an, [Math.sin(t) * R, yc - 0.42, zd + Math.cos(t) * R], 0.75);
        an.add(K.oct(0.08), {
          p: [Math.sin(t + PI / 6) * R, yc, zd + Math.cos(t + PI / 6) * R],
          c: AZL,
          ch: 'g',
          jit: 0
        });
      }
      parts.push({
        name: 'anneau',
        b: an,
        parent: 'body',
        pivot: [0, yc, zd],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.35 }]
      });
    }
    if (L >= 4) {
      for (const sx of [-1, 1]) {
        const tx = sx * (W - 0.1),
          tz = ZB + 0.1;
        b.add(K.cyl(0.55, 0.6, 1.6, 10), { p: [tx, yT + 0.8, tz], c: MAR, jit: 0.02 });
        b.add(K.cyl(0.62, 0.62, 0.1, 10), { p: [tx, yT + 1.62, tz], c: DOR, ch: 's', jit: 0 });
        b.group({ p: [tx, 0, tz] }, g => dome(g, yT + 1.65, 0.6, or));
        for (let j = 0; j < 4; j++) {
          const t = (j * TWO) / 4 + PI / 4;
          b.group({ p: [tx + Math.sin(t) * 0.58, yT + 0.6, tz + Math.cos(t) * 0.58], r: [0, t, 0] }, h =>
            plat(h, archP(0.13, 0.4, 4), -0.02, 0.05, { c: VIT, c2: VITL, ch: 'g', jit: 0 })
          );
        }
      }
      for (const sx of [-1, 1]) {
        const bx = sx * 1.95,
          bz = zp + 0.3;
        b.add(K.box(0.75, 1.5, 0.04), { p: [bx, Y0 + hc - 1.0, bz], c: VIT, c2: 0xb48cff, jit: 0.02 });
        b.add(K.box(0.8, 0.08, 0.06), { p: [bx, Y0 + hc - 0.22, bz], c: DOR, ch: 's', jit: 0 });
        b.add(K.oct(0.12), { p: [bx, Y0 + hc - 0.9, bz + 0.04], c: DORL, ch: 's', jit: 0 });
      }
    }
    if (or) {
      const yc = ytop + 1.2;
      cr.add(K.oct(0.55), { p: [0, yc, zd], s: [1, 1.7, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      for (let j = 0; j < 5; j++) {
        const t = (j * TWO) / 5;
        cr.add(K.oct(0.14), {
          p: [Math.sin(t) * 1.0, yc + (j % 2) * 0.3 - 0.15, zd + Math.cos(t) * 1.0],
          s: [1, 1.6, 1],
          c: AZ,
          c2: AZL,
          ch: 'g',
          jit: 0
        });
      }
      const ar = K.make(790);
      ar.add(K.torus(1.35, 0.05, 4, 28), {
        p: [0, yc, zd],
        r: [PI / 2 + 0.35, 0, 0],
        c: DOR,
        c2: DORL,
        ch: 's',
        jit: 0
      });
      ar.add(K.torus(1.15, 0.05, 4, 26), { p: [0, yc, zd], r: [0.4, 0, PI / 2], c: DOR, c2: DORL, ch: 's', jit: 0 });
      parts.push({
        name: 'armille',
        b: ar,
        parent: 'body',
        pivot: [0, yc, zd],
        anim: [{ k: 'rot', axis: 'y', spin: true, sp: -0.7 }]
      });
      parts.push({
        name: 'cristal',
        b: cr,
        parent: 'body',
        pivot: [0, yc, zd],
        anim: [
          { k: 'rot', axis: 'y', spin: true, sp: 0.5 },
          { k: 'pos', axis: 'y', amp: 0.15, sp: 1.1 }
        ]
      });
    }
    const marche = [
      [-4.4, 4.4, 4.45, 5.35, Y0, 0],
      [-4.4, 4.4, -3.75, 4.45, Y0, Y0],
      [-W + T, W - T, ZB + T, ZF - T, FY, FY],
      [-DW, DW, ZF - T - 0.05, ZF + 0.5, FY, FY]
    ];
    const voir = MAQ.map((m, i) => ({
      k: 'maquette',
      i,
      a: [m[0] - Math.sign(m[0]) * (Math.abs(m[0]) > 2 ? 0.55 : 0), m[1] + (Math.abs(m[0]) > 2 ? 0 : 0.55)],
      r: 1.0
    }));
    voir.push({ k: 'atelier', a: [1.7, -1.3], r: 1.5 });
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      marche,
      voir,
      maq: MAQ.map(m => [m[0], FY + 0.94, m[1]]),
      pnj: [2.25, FY, -1.9],
      porte: [0, ZF + 2.6],
      lab: [0, (ytop || yT) + 1.6, zd],
      rad: 6.0
    };
  };
}
{
  const { PAL } = K,
    PI = Math.PI,
    TWO = 2 * PI;
  const MAR = 0xf6f0e4,
    MARD = 0xddd6c9,
    GRIS = 0xb8c3d6,
    DOR = 0xe6b84a,
    DORL = 0xffd970,
    VIT = 0x9c6bff,
    VITL = 0xd6bcff,
    BLOC = 0xf6f3ec,
    BLOCD = 0xd9d3c5,
    VEINE = 0x8fcfe8,
    NOIR = 0x34324a,
    NOIRL = 0x57557a,
    NOIRD = 0x23223a,
    ECL = 0xfff3a0,
    PLUIE = 0x9fb6d8,
    BOIS = PAL.woodL,
    CORDE = 0xb89a6a;
  const poutre = (b, a, c, s, e, o) => {
    const dx = c[0] - a[0],
      dy = c[1] - a[1],
      dz = c[2] - a[2],
      l = Math.hypot(dx, dy, dz),
      h = Math.hypot(dx, dz);
    b.add(K.box(l, e, s), {
      p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2],
      r: [0, h > 1e-6 ? Math.atan2(-dz, dx) : 0, Math.atan2(dy, h)],
      c: o.c,
      c2: o.c2,
      ch: o.ch,
      jit: o.jit === undefined ? 0.03 : o.jit
    });
  };
  const bloc = (b, p, s, ry, gl) =>
    b.group({ p, r: [0, ry || 0, 0] }, b => {
      const h = s * 0.78,
        v = { c: VEINE, ch: gl ? 'g' : 'm', jit: 0 };
      b.add(K.box(s, h, s * 0.9, 1, 0.92), { p: [0, h / 2, 0], c: BLOCD, c2: BLOC, jit: 0.05 });
      b.add(K.box(s * 0.7, 0.02, 0.05), Object.assign({ p: [-s * 0.05, h + 0.005, s * 0.1], r: [0, 0.5, 0] }, v));
      b.add(K.box(s * 0.45, 0.02, 0.04), Object.assign({ p: [s * 0.15, h + 0.005, -s * 0.2], r: [0, -0.7, 0] }, v));
      b.add(K.box(s * 0.55, 0.04, 0.02), Object.assign({ p: [0, h * 0.55, s * 0.455], r: [0, 0, 0.35] }, v));
      b.add(K.box(0.02, 0.04, s * 0.5), Object.assign({ p: [s * 0.505, h * 0.4, 0], r: [-0.3, 0, 0] }, v));
    });
  const chaine = (b, a, c, mail) => {
    const l = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]),
      n = Math.max(3, Math.round(l / (mail || 0.3)));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      b.add(K.torus(0.1, 0.03, 3, 6), { p: [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * PI) * 0.25, a[2] + (c[2] - a[2]) * u], r: [(i % 2) * (PI / 2), Math.atan2(c[0] - a[0], c[2] - a[2]), 0], c: DOR, ch: 's', jit: 0 });
    }
  };
  const pylone = (b, x, z, h, cour) => {
    b.add(K.box(0.9, 0.3, 0.9), { p: [x, 0.15, z], c: MARD, jit: 0.02 });
    b.add(K.cyl(0.22, 0.34, h, 4), { p: [x, 0.3 + h / 2, z], r: [0, PI / 4, 0], c: MARD, c2: MAR, jit: 0.02 });
    for (const y of [0.9, h * 0.6]) b.add(K.cyl(0.36, 0.36, 0.1, 8), { p: [x, y, z], c: DOR, ch: 's', jit: 0 });
    b.add(K.torus(0.18, 0.05, 4, 10), { p: [x, h + 0.1, z], c: DOR, ch: 's', jit: 0 });
    b.add(K.oct(0.22), { p: [x, h + 0.55, z], s: [1, 1.7, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    if (cour) for (let j = 0; j < 5; j++) b.add(K.cone(0.05, 0.22, 4), { p: [x + Math.sin((j * TWO) / 5) * 0.28, h + 0.95, z + Math.cos((j * TWO) / 5) * 0.28], c: DORL, ch: 's', jit: 0 });
    return [x, h + 0.1, z];
  };
  const lanterne = (b, p, or) => {
    b.add(K.cyl(0.06, 0.08, 1.9, 6), { p: [p[0], p[1] + 0.95, p[2]], c: or ? DOR : MARD, ch: or ? 's' : 'm', jit: 0 });
    b.add(K.oct(0.2), { p: [p[0], p[1] + 2.15, p[2]], s: [1, 1.5, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
    b.add(K.torus(0.18, 0.03, 4, 10), { p: [p[0], p[1] + 2.15, p[2]], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.cone(0.08, 0.2, 6), { p: [p[0], p[1] + 2.55, p[2]], c: DOR, ch: 's', jit: 0 });
  };
  const pioche = (b, p, rz, masse) =>
    b.group({ p, r: [0, 0, rz] }, g => {
      g.add(K.box(0.05, 1.0, 0.05), { p: [0, 0.5, 0], c: MAR, jit: 0 });
      g.add(K.box(0.06, 0.08, 0.06), { p: [0, 0.82, 0], c: DOR, ch: 's', jit: 0 });
      if (masse) g.add(K.box(0.26, 0.14, 0.14), { p: [0, 1.0, 0], c: DOR, ch: 's', jit: 0 });
      else {
        g.add(K.box(0.5, 0.06, 0.06), { p: [0, 1.0, 0], c: DOR, ch: 's', jit: 0 });
        for (const sd of [1, -1]) g.add(K.cone(0.04, 0.14, 4), { p: [sd * 0.31, 1.0, 0], r: [0, 0, -sd * PI / 2], c: DORL, ch: 's', jit: 0 });
      }
    });

  MODELS['vil.carriere'] = ctx => {
    const L = Math.max(1, Math.min(5, Math.round(+ctx.lvl || 1))),
      or = L >= 5,
      b = K.make(911),
      nu = K.make(912),
      ec = K.make(913),
      an = K.make(914),
      parts = [],
      col = [];
    const RP = 4.3;
    for (let k = 0; k < 3; k++) b.add(K.cyl(RP + 0.6 - k * 0.3, RP + 0.7 - k * 0.3, 0.2, 24), { p: [0, 0.1 + k * 0.2, 0], c: k === 2 ? MAR : MARD, c2: MAR, jit: 0.02 });
    const Y0 = 0.6;
    b.add(K.torus(RP - 0.35, 0.05, 3, 32), { p: [0, Y0 + 0.01, 0], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    for (let j = 0; j < 8; j++) {
      const t = (j * TWO) / 8;
      b.add(K.box(0.08, 0.015, RP - 1.2), { p: [Math.sin(t) * (RP - 0.6) * 0.5, Y0 + 0.01, Math.cos(t) * (RP - 0.6) * 0.5], r: [0, t, 0], c: GRIS, jit: 0 });
    }
    b.add(K.cyl(1.1, 1.1, 0.03, 16), { p: [0, Y0 + 0.015, 0], c: GRIS, jit: 0 });
    for (let i = 0; i < 16; i++) {
      const j = b.rnd(),
        a = b.rnd() * TWO;
      b.add(K.box(0.1 + j * 0.15, 0.07, 0.1 + j * 0.12), { p: [Math.sin(a) * (0.6 + j * 2.4), Y0 + 0.035, Math.cos(a) * (0.6 + j * 2.4)], r: [0, a, 0], c: j > 0.5 ? BLOC : BLOCD, jit: 0.1 });
    }
    const NC = [0.2, 7.4 + (L - 1) * 0.25, -0.6],
      NS = 1 + (L >= 2 ? 0.25 : 0) + (L >= 4 ? 0.15 : 0);
    const boules = [[0, 0, 0, 1.7], [1.5, -0.2, 0.3, 1.35], [-1.6, -0.15, -0.2, 1.4], [0.6, 0.6, -0.8, 1.2], [-0.7, 0.55, 0.7, 1.15], [2.6, -0.5, -0.4, 0.95], [-2.6, -0.45, 0.4, 1.0], [0.2, -0.6, 1.3, 1.0], [-0.3, -0.55, -1.4, 1.05], [1.3, 0.9, 0.6, 0.85], [-1.4, 0.8, -0.7, 0.8]];
    for (const [dx, dy, dz, r] of boules)
      nu.add(K.ico(r * NS, 1), { p: [NC[0] + dx * NS, NC[1] + dy * NS, NC[2] + dz * NS], s: [1, 0.72, 1], c: NOIRL, c2: NOIR, jit: 0.05 });
    for (const [dx, dz, r] of [[0, 0, 1.9], [1.6, 0.2, 1.3], [-1.6, -0.1, 1.35], [0.3, 1.2, 1.1], [-0.2, -1.3, 1.1]])
      nu.add(K.ico(r * NS, 1), { p: [NC[0] + dx * NS, NC[1] - 0.75 * NS, NC[2] + dz * NS], s: [1, 0.35, 1], c: NOIRD, c2: NOIR, jit: 0.04 });
    if (or)
      for (let j = 0; j < 10; j++) {
        const t = (j * TWO) / 10,
          rr = (2.6 + (j % 2) * 0.4) * NS;
        nu.add(K.ico(0.22 * NS, 0), { p: [NC[0] + Math.sin(t) * rr, NC[1] - 0.2 * NS + (j % 3) * 0.2, NC[2] + Math.cos(t) * rr * 0.75], s: [1.6, 0.5, 1.6], c: DOR, c2: DORL, ch: 'g', jit: 0.05 });
      }
    for (const [dx, dz, s] of [[-0.4, 0.5, 0.9], [0.7, -0.1, 0.75]]) nu.add(K.box(s, 0.12, s * 0.8), { p: [NC[0] + dx, NC[1] - 0.95 * NS, NC[2] + dz], r: [0, dx, 0], c: BLOCD, c2: BLOC, jit: 0.03 });
    if (L >= 3)
      for (const [dx, dz, ry] of [[-0.9, 0.2, 0.3], [0.5, 0.7, -0.4], [0.9, -0.6, 0.8]]) {
        bloc(nu, [NC[0] + dx, NC[1] - 1.55 * NS, NC[2] + dz], 0.6, ry, or);
        nu.add(K.ico(0.35, 0), { p: [NC[0] + dx + 0.1, NC[1] - 1.0 * NS, NC[2] + dz], s: [1.3, 0.7, 1.3], c: NOIR, c2: NOIRL, jit: 0.05 });
      }
    parts.push({ name: 'nuage', b: nu, parent: 'body', pivot: [0, 0, 0], anim: [{ k: 'pos', axis: 'y', amp: 0.22, sp: 0.35 }] });
    if (L >= 3) {
      const zig = (x, y, z, n, s) => {
        let px = x,
          py = y;
        for (let i = 0; i < n; i++) {
          const nx = px + (i % 2 ? 0.28 : -0.28) * s,
            ny = py - 0.42 * s;
          poutre(ec, [px, py, z], [nx, ny, z], 0.05, 0.07, { c: ECL, ch: 'g', jit: 0 });
          px = nx;
          py = ny;
        }
      };
      zig(NC[0] - 0.8, NC[1] + 0.3, NC[2] + 1.6 * NS, 4, 1.1);
      zig(NC[0] + 1.4, NC[1] + 0.1, NC[2] + 1.2 * NS, 3, 0.9);
      for (let i = 0; i < 26; i++) {
        const j = (i * 0.618) % 1,
          a = i * 2.4,
          r = 0.4 + j * 2.0;
        ec.add(K.box(0.02, 0.5, 0.02), { p: [NC[0] + Math.sin(a) * r, NC[1] - 2.0 - j * 2.2, NC[2] + Math.cos(a) * r * 0.8], c: PLUIE, jit: 0 });
      }
      parts.push({ name: 'eclairs', b: ec, parent: 'body', pivot: [NC[0], NC[1], NC[2]], anim: [{ k: 'scl', axis: 'y', amp: 0.06, sp: 9 }] });
    }
    const PY = L >= 2 ? [[-3.6, -2.6], [3.6, -2.6], [-3.8, 2.0], [3.8, 2.0]] : [[-3.6, -2.4], [3.6, -2.4]];
    for (const [x, z] of PY) {
      const h = 3.6,
        top = pylone(b, x, z, h, or),
        to = [NC[0] + Math.sign(x) * 2.2 * NS, NC[1] - 0.4 * NS, NC[2] + Math.sign(z) * 0.9 * NS];
      chaine(b, top, to, 0.32);
      col.push([x, z, 0.6]);
    }
    const ex = -0.9,
      ez = -0.2,
      eh = NC[1] - 1.2 * NS - 0.2,
      ew = 2.2,
      ed = 1.6;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        b.add(K.cyl(0.08, 0.09, eh - Y0, 6), { p: [ex + (sx * ew) / 2, Y0 + (eh - Y0) / 2, ez + (sz * ed) / 2], c: MAR, jit: 0 });
        b.add(K.box(0.24, 0.2, 0.24), { p: [ex + (sx * ew) / 2, Y0 + 0.1, ez + (sz * ed) / 2], c: MARD, jit: 0 });
      }
    const etages = L >= 3 ? [eh * 0.5, eh] : [eh];
    for (const y of etages) {
      b.add(K.box(ew + 0.3, 0.1, ed + 0.3), { p: [ex, y, ez], c: BOIS, c2: 0xd8b98a, jit: 0.03 });
      b.add(K.box(ew + 0.32, 0.06, 0.06), { p: [ex, y + 0.55, ez + ed / 2 + 0.15], c: DOR, ch: 's', jit: 0 });
      b.add(K.box(0.06, 0.06, ed + 0.32), { p: [ex - ew / 2 - 0.15, y + 0.55, ez], c: DOR, ch: 's', jit: 0 });
      for (const dx of [-ew / 2 - 0.15, 0, ew / 2 + 0.15]) b.add(K.box(0.05, 0.55, 0.05), { p: [ex + dx, y + 0.28, ez + ed / 2 + 0.15], c: MARD, jit: 0 });
    }
    for (const sz of [-1, 1]) poutre(b, [ex - ew / 2, Y0 + 0.2, ez + (sz * ed) / 2], [ex + ew / 2, eh * 0.5 - 0.1, ez + (sz * ed) / 2], 0.05, 0.05, { c: DOR, ch: 's', jit: 0 });
    for (const dx of [-0.22, 0.22]) poutre(b, [ex + ew / 2 + 0.8 + dx, Y0, ez + 0.4], [ex + ew / 2 + 0.05 + dx, eh, ez + 0.4], 0.06, 0.06, { c: MAR, jit: 0 });
    for (let k = 1; k < Math.round((eh - Y0) / 0.38); k++) {
      const u = k / Math.round((eh - Y0) / 0.38);
      b.add(K.box(0.05, 0.04, 0.5), { p: [ex + ew / 2 + 0.8 - u * 0.75, Y0 + u * (eh - Y0), ez + 0.4], c: DOR, ch: 's', jit: 0 });
    }
    pioche(b, [ex - 0.5, eh + 0.05, ez - 0.3], 1.2, false);
    pioche(b, [ex + 0.4, eh + 0.05, ez + 0.4], -1.3, true);
    col.push([ex, ez, 1.6]);
    const qx = 1.6,
      qz = 0.3,
      qy = NC[1] - 1.0 * NS;
    b.add(K.cyl(0.22, 0.22, 0.12, 12), { p: [qx, qy, qz], r: [PI / 2, 0, 0], c: DOR, ch: 's', jit: 0 });
    b.add(K.torus(0.22, 0.04, 4, 12), { p: [qx, qy, qz], c: DORL, ch: 's', jit: 0 });
    chaine(b, [qx, qy + 0.2, qz], [NC[0] + 0.9, NC[1] - 0.5, NC[2] + 0.4], 0.28);
    b.add(K.cyl(0.02, 0.02, qy - 2.6, 4), { p: [qx + 0.2, (qy + 2.6) / 2, qz], c: CORDE, jit: 0 });
    bloc(b, [qx + 0.2, 1.75, qz], 0.8, 0.3, or);
    for (const sd of [1, -1]) poutre(b, [qx + 0.2, 2.62, qz], [qx + 0.2 + sd * 0.35, 2.3, qz], 0.02, 0.02, { c: CORDE, jit: 0 });
    const bx = 2.3,
      bz = 2.4;
    bloc(b, [bx, Y0, bz], 0.85, 0.1, or);
    bloc(b, [bx + 0.95, Y0, bz - 0.3], 0.8, -0.2, or);
    bloc(b, [bx + 0.45, Y0 + 0.66, bz - 0.1], 0.78, 0.35, or);
    col.push([bx + 0.5, bz, 1.0]);
    if (L >= 4) {
      bloc(b, [-2.6, Y0, 2.4], 0.82, 0.3, or);
      bloc(b, [-1.7, Y0, 2.7], 0.78, -0.1, or);
      bloc(b, [-2.2, Y0 + 0.64, 2.5], 0.74, 0.6, or);
      bloc(b, [-2.15, Y0 + 1.22, 2.5], 0.6, 0.1, or);
      col.push([-2.2, 2.5, 1.0]);
    }
    const rx = -3.0,
      rz = 0.2;
    for (const dz of [-0.6, 0.6]) b.add(K.cyl(0.07, 0.08, 1.4, 6), { p: [rx, Y0 + 0.7, rz + dz], c: MAR, jit: 0 });
    for (const y of [0.35, 1.25]) b.add(K.box(0.08, 0.08, 1.4), { p: [rx, Y0 + y, rz], c: DOR, ch: 's', jit: 0 });
    pioche(b, [rx + 0.08, Y0, rz - 0.4], -0.15, false);
    pioche(b, [rx + 0.08, Y0, rz - 0.02], -0.12, true);
    pioche(b, [rx + 0.08, Y0, rz + 0.35], -0.17, false);
    if (L >= 2) {
      b.group({ p: [0.6, Y0, 3.2], r: [0, -0.4, 0] }, g => {
        g.add(K.box(1.2, 0.12, 1.7), { p: [0, 0.6, 0], c: MAR, jit: 0.02 });
        for (const sx of [-1, 1]) g.add(K.box(0.06, 0.3, 1.7), { p: [sx * 0.6, 0.8, 0], c: DOR, ch: 's', jit: 0 });
        for (const sx of [-1, 1])
          g.group({ p: [sx * 0.7, 0.42, 0.1], r: [0, PI / 2, 0] }, w => {
            w.add(K.torus(0.4, 0.05, 4, 16), { c: DOR, ch: 's', jit: 0 });
            for (let i = 0; i < 3; i++) w.add(K.box(0.8, 0.04, 0.04), { r: [0, 0, (i * PI) / 3], c: MARD, jit: 0 });
          });
        bloc(g, [-0.25, 0.66, -0.35], 0.55, 0.1, or);
        bloc(g, [0.25, 0.66, 0.3], 0.55, -0.2, or);
      });
      col.push([0.6, 3.2, 1.0]);
    }
    if (L >= 4) {
      const px = 2.9,
        pz = -1.4,
        ph = NC[1] - 1.6;
      b.add(K.cyl(0.5, 0.6, 0.35, 8), { p: [px, Y0 + 0.17, pz], c: MARD, jit: 0.02 });
      b.add(K.cyl(0.08, 0.14, ph - Y0, 6), { p: [px, Y0 + (ph - Y0) / 2, pz], c: DOR, c2: DORL, ch: 's', jit: 0 });
      b.add(K.oct(0.35), { p: [px, ph + 0.4, pz], s: [1, 1.8, 1], c: VIT, c2: VITL, ch: 'g', jit: 0 });
      poutre(ec, [px, ph + 1.0, pz], [NC[0] + 1.8, NC[1] - 0.5, NC[2] - 0.6], 0.05, 0.07, { c: ECL, ch: 'g', jit: 0 });
      col.push([px, pz, 0.6]);
      for (const [x, z] of [[-1.6, 3.9], [1.9, 4.0]]) lanterne(b, [x, Y0, z], or);
    }
    if (or) {
      const R = 3.0,
        yc = NC[1] - 2.2;
      for (let j = 0; j < 6; j++) {
        const t = (j * TWO) / 6;
        bloc(an, [NC[0] + Math.sin(t) * R, yc, NC[2] + Math.cos(t) * R], 0.5, t, true);
        an.add(K.oct(0.1), { p: [NC[0] + Math.sin(t + PI / 6) * R, yc + 0.3, NC[2] + Math.cos(t + PI / 6) * R], c: VITL, ch: 'g', jit: 0 });
      }
      parts.push({ name: 'anneau', b: an, parent: 'body', pivot: [NC[0], yc, NC[2]], anim: [{ k: 'rot', axis: 'y', spin: true, sp: 0.3 }] });
    }
    return {
      parts: [{ name: 'body', b }].concat(parts),
      bake: { ground: 0.15, groundH: 0.9 },
      col,
      porte: [0, RP + 0.8],
      plate: [ex, L >= 3 ? eh * 0.5 + 0.05 : Y0 + 0.02, ez, ew, ed], // (ressources) où les carriers se tiennent (lobby/carrieres.js) : le 1er étage de l'échafaudage (niveau 3+), sinon le pied ; le plateau du haut est collé au nuage
      lab: [0, NC[1] + 2.4 * NS, NC[2]],
      rad: RP + 0.8
    };
  };
}
{
  const PAL = {
    vert: { c: 0x4fae5a, d: 0x2f7d45, v: 0xe9d884, m: 0xff8a3a, a: 0x6fcf72, h: 0xcfe6a0 },
    bleu: { c: 0x3f8fe0, d: 0x24569e, v: 0xd3ebff, m: 0x7fe9ff, a: 0x7fbfff, h: 0xdff2ff },
    violet: { c: 0x8a52d6, d: 0x55309a, v: 0xeed3ff, m: 0xff6ad8, a: 0xb98cf0, h: 0xf0dcff },
    dore: { c: 0xe6b030, d: 0xa8741a, v: 0xfff1b8, m: 0xff6a1a, a: 0xffd45a, h: 0xfff6d0 }
  };
  MODELS['cel.bebe'] = ctx => {
    const P = PAL[ctx && ctx.col] || PAL.vert,
      OEIL = 0xff3b2a,
      CORNE = 0x2b2a2e,
      GRIFFE = 0x2a2a2e,
      parts = [];
    const b = K.make(951);
    b.add(
      K.tube(
        K.curve(
          [
            [0, 0.04, 0.6],
            [0, 0.03, 0.3],
            [0, 0.0, 0],
            [0, -0.02, -0.3]
          ],
          6
        ),
        [0.15, 0.2, 0.2, 0.15],
        8
      ),
      { c: P.c, flat: false, jit: 0.03 }
    );
    b.add(K.sph(0.17, 8, 6), { p: [0, -0.07, 0.05], s: [0.85, 0.55, 2.4], c: P.v, flat: false, jit: 0.02 });
    for (const s of [-1, 1]) {
      b.add(K.cyl(0.04, 0.05, 0.22, 5), { p: [s * 0.15, -0.17, 0.4], r: [0, 0, s * 0.25], c: P.d, jit: 0.02 });
      b.add(K.box(0.1, 0.04, 0.12), { p: [s * 0.17, -0.29, 0.43], c: P.d, jit: 0.02 });
      for (const q of [-1, 0, 1])
        b.add(K.cone(0.016, 0.07, 4), { p: [s * 0.17 + q * 0.03, -0.3, 0.5], r: [1.4, 0, 0], c: GRIFFE, jit: 0 });
    }
    for (let i = 0; i < 5; i++)
      b.add(K.cone(0.05, 0.16 - i * 0.015, 4), { p: [0, 0.21 - i * 0.01, 0.42 - i * 0.18], c: P.m, ch: 'g', jit: 0 });
    parts.push({ name: 'corps', b, anim: [{ k: 'pos', axis: 'y', amp: 0.02, sp: 9 }] });
    const t = K.make(952);
    t.add(K.sph(0.19, 9, 7), { p: [0, 0.03, 0.1], s: [1, 0.92, 1.1], c: P.h, c2: P.c, flat: false, jit: 0.02 });
    t.add(K.box(0.2, 0.12, 0.3, 0.75, 0.7), { p: [0, 0.01, 0.31], c: P.h, jit: 0.02 });
    t.add(K.box(0.18, 0.05, 0.27, 0.75, 0.7), { p: [0, -0.08, 0.3], c: P.v, jit: 0.02 });
    for (const s of [-1, 1]) {
      t.add(K.sph(0.035, 5, 4), { p: [s * 0.13, 0.09, 0.22], c: OEIL, ch: 'g', jit: 0 });
      t.add(K.cyl(0.015, 0.045, 0.3, 5), { p: [s * 0.1, 0.17, -0.05], r: [-0.9, 0, s * 0.35], c: CORNE, jit: 0 });
      t.add(K.cone(0.02, 0.07, 4), { p: [s * 0.05, 0.015, 0.47], r: [1.57, 0, 0], c: 0xffffff, jit: 0 });
    }
    for (let i = 0; i < 3; i++)
      t.add(K.cone(0.04, 0.17 - i * 0.03, 4), {
        p: [0, 0.2, 0.17 - i * 0.1],
        r: [-0.3, 0, 0],
        c: P.m,
        ch: 'g',
        jit: 0
      });
    parts.push({
      name: 'tete',
      b: t,
      parent: 'corps',
      pivot: [0, 0.06, 0.62],
      anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 3 }]
    });
    for (const s of [-1, 1]) {
      const w = K.make(953 + s);
      w.add(
        K.tube(
          [
            [0, 0, 0],
            [s * 0.3, 0.12, -0.04],
            [s * 0.62, 0.12, -0.2]
          ],
          [0.035, 0.028, 0.012],
          5
        ),
        { c: P.d, jit: 0 }
      );
      for (const [A, B, C] of [
        [
          [0, 0, 0],
          [s * 0.3, 0.12, -0.04],
          [s * 0.1, 0, -0.45]
        ],
        [
          [s * 0.3, 0.12, -0.04],
          [s * 0.62, 0.12, -0.2],
          [s * 0.34, 0, -0.55]
        ],
        [
          [s * 0.3, 0.12, -0.04],
          [s * 0.34, 0, -0.55],
          [s * 0.1, 0, -0.45]
        ]
      ])
        w.add(K.face(s > 0 ? [A, B, C] : [A, C, B], { dbl: true }), { c: P.a, c2: P.c, jit: 0.02 });
      parts.push({
        name: s > 0 ? 'aileG' : 'aileD',
        b: w,
        parent: 'corps',
        pivot: [s * 0.1, 0.17, 0.3],
        anim: [{ k: 'rot', axis: 'z', amp: s * 0.75, sp: 10, base: s * 0.1 }]
      });
    }
    const Z = [-0.3, -0.7, -1.05, -1.4];
    for (let i = 0; i < 3; i++) {
      const q = K.make(960 + i),
        r0 = [0.15, 0.1, 0.06, 0.02];
      q.add(
        K.tube(
          [
            [0, 0, Z[i]],
            [0, 0, (Z[i] + Z[i + 1]) / 2],
            [0, 0, Z[i + 1]]
          ],
          [r0[i], (r0[i] + r0[i + 1]) / 2, r0[i + 1]],
          6
        ),
        { c: P.c, flat: false, jit: 0.03 }
      );
      if (i < 2)
        q.add(K.cone(0.04, 0.12, 4), { p: [0, r0[i + 1] + 0.05, (Z[i] + Z[i + 1]) / 2], c: P.m, ch: 'g', jit: 0 });
      parts.push({
        name: 'queue' + (i + 1),
        b: q,
        parent: i ? 'queue' + i : 'corps',
        pivot: [0, 0, Z[i]],
        anim: [{ k: 'rot', axis: 'y', amp: 0.34, sp: 4, ph: -i * 0.8 }]
      });
    }
    const f = K.make(970);
    f.add(K.cone(0.07, 0.3, 5), { p: [0, 0, Z[3] - 0.13], r: [-1.57, 0, 0], c: P.m, c2: 0xffe08a, ch: 'g', jit: 0 });
    parts.push({
      name: 'flammeQueue',
      b: f,
      parent: 'queue3',
      pivot: [0, 0, Z[3]],
      anim: [{ k: 'scl', axis: 'z', amp: 0.25, sp: 9 }]
    });
    return { parts, bake: {}, scale: 1 };
  };
}
const MODELS_JEU=Object.assign({},MODELS);const PROPOS_ERR=[];
try{(()=>{
{
  const Y0 = 1.3,
    KP = 0.0015;
  const px = (x, y) => [(x - 778) * KP, Y0 - (y - 595) * KP];
  const C = {
    poil: 0xd6a473,
    poilH: 0xe6bb8c,
    blanc: 0xf8f5ee,
    rose: 0xf1a7bc,
    dent: 0xfffbf0,
    dent2: 0xf1e6cf,
    noir: 0x1c2127,
    trait: 0x3a3346
  };
  const RX = 0.545,
    RY = 0.67,
    RZ = 0.5;
  const teteZ = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) * (x / RX) - ((y - Y0) / RY) * ((y - Y0) / RY)));
  const sous = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const grille = (NU, NV, f, dehors) => {
    const P = [],
      N = [];
    for (let i = 0; i <= NU; i++) {
      const L = [],
        M = [];
      for (let j = 0; j < NV; j++) {
        L.push(f(i / NU, (j / NV) * Math.PI * 2));
        M.push([0, 0, 0]);
      }
      P.push(L);
      N.push(M);
    }
    const T = [];
    const tri = (a, b, c) => {
      const A = P[a[0]][a[1]];
      let n = vect(sous(P[b[0]][b[1]], A), sous(P[c[0]][c[1]], A));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-12) return;
      if (scal(n, dehors) < 0) {
        [b, c] = [c, b];
        n = n.map(x => -x);
      }
      T.push([a, b, c]);
      for (const k of [a, b, c]) for (let q = 0; q < 3; q++) N[k[0]][k[1]][q] += n[q];
    };
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NV; j++) {
        const j1 = (j + 1) % NV;
        tri([i, j], [i + 1, j], [i + 1, j1]);
        tri([i, j], [i + 1, j1], [i, j1]);
      }
    const v = [],
      n = [];
    for (const t of T)
      for (const k of t) {
        const p = P[k[0]][k[1]],
          m = N[k[0]][k[1]],
          l = Math.hypot(m[0], m[1], m[2]) || 1;
        v.push(p[0], p[1], p[2]);
        n.push(m[0] / l, m[1] / l, m[2] / l);
      }
    return { v, n };
  };
  const MC = [0, Y0 - 0.16],
    MA = 0.37,
    MH = 0.32,
    MB = 0.3,
    MEP = 0.06;
  const bord = t => {
    const c = Math.cos(t);
    return [MA * Math.sin(t) * (1 - 0.5 * Math.pow(Math.max(0, c), 3)), (c >= 0 ? MH : MB) * c];
  };
  const bosse = u => Math.sqrt(Math.max(0, 1 - Math.pow(u, 4)));
  const masqueZ = (x, y, u) => teteZ(x, y) + 0.004 + MEP * bosse(u);
  const masque = grille(
    16,
    56,
    (s, t) => {
      const u = 1 - Math.pow(1 - s, 1.6),
        o = bord(t),
        x = MC[0] + u * o[0],
        y = MC[1] + u * o[1];
      return [x, y, masqueZ(x, y, u)];
    },
    [0, 0, 1]
  );
  const surMasque = (x, y) => {
    const dx = (x - MC[0]) / MA,
      dy = (y - MC[1]) / (y < MC[1] ? MB : MH);
    return [x, y, masqueZ(x, y, Math.min(1, Math.hypot(dx, dy)))];
  };
  const oreille = (b, pts, larg, o) => {
    const r0 = px(pts[0][0], pts[0][1]);
    const P = K.curve(
      pts.map(q => {
        const m = px(q[0], q[1]);
        return [m[0] - r0[0], m[1] - r0[1], 0];
      }),
      44
    );
    const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1],
      ft = (larg * 0.95) / tot;
    const R = L.map(l => {
      const f = l / tot,
        w = 0.6 + 0.4 * Math.min(1, f / 0.2),
        k = f > 1 - ft ? Math.sqrt(Math.max(0, 1 - Math.pow((f - (1 - ft)) / ft, 2))) : 1;
      return larg * (o.forme ? o.forme(f) : 1) * w * k;
    });
    R[R.length - 1] = 0;
    b.group({ p: [r0[0], r0[1], 0], r: o.r }, g => {
      g.add(K.tube(P, R, 10), { s: [1, 1, 0.28], c: C.poil, c2: C.poilH, flat: false });
      const i0 = L.findIndex(l => l / tot >= o.f0),
        i1 = L.findIndex(l => l / tot >= o.f1),
        D = P.slice(i0, i1 + 1),
        RD = D.map((_, k) => 0.56 * R[i0 + k] * Math.sqrt(Math.max(0, 1 - Math.pow((2 * k) / (D.length - 1) - 1, 6))));
      RD[0] = RD[RD.length - 1] = 0;
      g.add(K.tube(D, RD, 8), { p: [0, 0, 0.026], s: [1, 1, 0.2], c: C.rose, flat: false });
    });
    return r0;
  };
  const moustache = (b, s, a, m, z) => b.add(K.tube(K.curve([[a[0] * s, a[1], a[2]], [m[0] * s, m[1], m[2]], [z[0] * s, z[1], z[2]]], 10), 0.011, 4), { c: C.trait });
  const dent = (w, h, e, rr) => {
    const Q = [[-w / 2, 0]];
    for (let i = 0; i <= 5; i++) {
      const a = Math.PI + (i / 5) * (Math.PI / 2);
      Q.push([-w / 2 + rr + rr * Math.cos(a), -h + rr + rr * Math.sin(a)]);
    }
    for (let i = 0; i <= 5; i++) {
      const a = 1.5 * Math.PI + (i / 5) * (Math.PI / 2);
      Q.push([w / 2 - rr + rr * Math.cos(a), -h + rr + rr * Math.sin(a)]);
    }
    Q.push([w / 2, 0]);
    return K.prism(Q.map(q => [q[0], -q[1]]), e);
  };

  MODELS['creature.j'] = () => {
    const corps = K.make(71),
      oD = K.make(72),
      oG = K.make(73);
    corps.add(K.sph(1, 30, 20), { p: [0, Y0, 0], s: [RX, RY, RZ], c: C.poil, c2: C.poilH, flat: false });
    corps.add(masque, { c: C.blanc, flat: false, jit: 0 });
    const tr = [];
    for (let i = 0; i <= 10; i++) {
      const y = Y0 - 0.02 - (i / 10) * 0.38,
        q = surMasque(0, y);
      tr.push([0, y, q[2] + 0.003]);
    }
    corps.add(K.tube(tr, 0.009, 5), { c: C.trait });
    corps.sym(s => {
      const e = surMasque(0.17 * s, Y0 - 0.2);
      corps.group({ p: [e[0], e[1], e[2] - 0.012], r: [0.12, 0.3 * s, 0] }, g => {
        g.add(K.sph(1, 14, 12), { s: [0.05, 0.122, 0.032], c: C.noir, ch: 'g', flat: false, jit: 0 });
        g.add(K.sph(0.017, 8, 6), { p: [0.012 * s, 0.062, 0.026], c: 0xffffff, ch: 'g', flat: false, jit: 0 });
      });
      corps.add(K.sph(1, 22, 14), { p: [0.25 * s, Y0 - 0.5, 0.3], r: [0, 0.18 * s, 0.35 * s], s: [0.27, 0.18, 0.19], c: C.blanc, flat: false, jit: 0 });
      moustache(corps, s, [0.4, Y0 - 0.42, 0.36], [0.78, Y0 - 0.33, 0.33], [1.18, Y0 - 0.22, 0.2]);
      moustache(corps, s, [0.42, Y0 - 0.5, 0.36], [0.8, Y0 - 0.5, 0.32], [1.2, Y0 - 0.48, 0.18]);
      moustache(corps, s, [0.4, Y0 - 0.58, 0.34], [0.74, Y0 - 0.7, 0.3], [1.08, Y0 - 0.86, 0.16]);
      corps.add(dent(0.19, 0.31, 0.07, 0.06), { p: [0.099 * s, Y0 - 0.6, 0.31], r: [Math.PI / 2 - 0.2, 0, 0], c: C.dent2, c2: C.dent });
    });
    const rD = oreille(
      oD,
      [
        [985, 455],
        [1060, 330],
        [1150, 200],
        [1245, 105],
        [1345, 60],
        [1465, 72],
        [1570, 128],
        [1632, 205],
        [1622, 280],
        [1596, 325]
      ],
      0.15,
      { r: [-0.2, 0.18, 0], f0: 0.1, f1: 0.58, forme: f => 0.9 + 0.18 * Math.sin(Math.PI * f) }
    );
    const rG = oreille(
      oG,
      [
        [510, 385],
        [420, 300],
        [300, 280],
        [185, 315],
        [102, 385],
        [52, 478],
        [42, 572],
        [62, 640]
      ],
      0.125,
      { r: [-0.05, -0.2, 0.05], f0: 0.12, f1: 0.92, forme: f => 0.85 + 0.3 * f }
    );
    return {
      parts: [
        { name: 'body', b: corps, anim: [{ k: 'pos', axis: 'y', amp: 0.05, sp: 1.4 }] },
        { name: 'oreilleD', b: oD, parent: 'body', pivot: [rD[0], rD[1], 0], anim: [{ k: 'rot', axis: 'z', amp: 0.06, sp: 1.4, ph: 0.6 }] },
        { name: 'oreilleG', b: oG, parent: 'body', pivot: [rG[0], rG[1], 0], anim: [{ k: 'rot', axis: 'z', amp: 0.08, sp: 1.4, ph: 1.4 }] }
      ],
      bake: { ground: 0, jit: 0 }
    };
  };
  MODELS['creature.j'].nom = 'J';
  MODELS['creature.j'].az = 12;
  MODELS['creature.j'].el = 8;
  MODELS['creature.j'].cel = true;
  MODELS['creature.j'].fiche = 'F44RCS';
  MODELS['creature.j'].origine = { de: 'app', dessin: 'divers/fiche-F44RCS-j.png' };
  MODELS['creature.j'].categorie = 'Créatures';
}
})();}catch(e){PROPOS_ERR.push("modeles/lobby/creature-j.js"+' : '+e.message);}
try{(()=>{
{
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vSc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vN = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const moy = L => vSc(L.reduce(vAdd, [0, 0, 0]), 1 / L.length);
  const forme = (o, T, lisse) => {
    const v = [],
      F = [];
    for (const t of T) {
      let a = t[0],
        b = t[1],
        c = t[2];
      const n = vX(vSub(b, a), vSub(c, a));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-9) continue;
      if (vDot(n, t[3]) < 0) {
        const q = b;
        b = c;
        c = q;
      }
      F.push([a, b, c]);
      for (const p of [a, b, c]) v.push(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    }
    if (!lisse) return { v, n: null };
    const cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      fn = F.map(f => vX(vSub(f[1], f[0]), vSub(f[2], f[0]))),
      un = fn.map(vN),
      voisins = new Map(),
      n = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!voisins.has(k)) voisins.set(k, []);
        voisins.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of voisins.get(cle(p))) if (vDot(un[i], un[j]) > 0.5) m = vAdd(m, fn[j]);
        n.push(...vN(m));
      })
    );
    return { v, n };
  };
  const mel = (a, b, t) =>
    typeof a[0] === 'number' ? a.map((x, k) => x + (b[k] - x) * t) : a.map((p, k) => mel(p, b[k], t));
  const couper = (L, f, fermee, garde = []) => {
    const n = L.length,
      out = [];
    L.forEach((p, i) => {
      if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
      else out.push(mel(p, L[(i + n - 1) % n], f), mel(p, L[(i + 1) % n], f));
    });
    return out;
  };
  const adoucir = (R, f, tours) => {
    let A = R;
    for (let t = 0; t < tours; t++) A = A.map(r => couper(r, f, true));
    const bout = r => {
      const c = moy(r);
      return r.map(() => c);
    };
    return couper([bout(A[0]), ...A, bout(A[A.length - 1])], f, false);
  };
  const arrondir = (R, r, o = {}) => {
    const t = (p, q, d) => Math.min(0.45, d / (Math.hypot(...vSub(p, q)) || 1)),
      coupe = (L, d, fermee, garde = []) => {
        const n = L.length,
          out = [];
        L.forEach((p, i) => {
          if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
          else {
            const a = L[(i + n - 1) % n],
              b = L[(i + 1) % n];
            out.push(mel(p, a, t(p, a, d)), mel(p, b, t(p, b, d)));
          }
        });
        return out;
      },
      coupeLong = (A, d, garde) => {
        const n = A.length,
          out = [];
        A.forEach((r0, i) => {
          if (i === 0 || i === n - 1 || garde.includes(i)) return out.push(r0);
          for (const v of [A[i - 1], A[i + 1]]) {
            if (v.every(q => q === v[0])) {
              const u = Math.min(0.45, d / (r0.reduce((x, p) => x + Math.hypot(...vSub(p, v[0])), 0) / r0.length || 1));
              out.push(r0.map(p => mel(p, v[0], u)));
            } else out.push(r0.map((p, k) => mel(p, v[k], t(p, v[k], d))));
          }
        });
        return out;
      };
    let A = R.map(q => coupe(coupe(q, r, true), r / 2, true));
    const bout = q => {
        const c = moy(q);
        return q.map(() => c);
      },
      g1 = (o.garde || []).map(i => i + 1);
    A = coupeLong([bout(A[0]), ...A, bout(A[A.length - 1])], r, g1);
    const g2 = g1.map(i => 2 * i - 1);
    return coupeLong(A, r / 2, g2);
  };
  const enveloppe = (R, lisse) => {
    const C = R.map(moy),
      o = moy(C),
      T = [],
      n = R[0].length;
    for (let i = 0; i < R.length - 1; i++) {
      const m = Math.hypot(...vSub(C[i], C[i + 1])) < 1e-6 ? o : vSc(vAdd(C[i], C[i + 1]), 0.5);
      for (let k = 0; k < n; k++) {
        const a = R[i][k],
          b = R[i][(k + 1) % n],
          c = R[i + 1][(k + 1) % n],
          d = R[i + 1][k];
        T.push([a, b, c, vSub(moy([a, b, c]), m)], [a, c, d, vSub(moy([a, c, d]), m)]);
      }
    }
    for (const q of [
      [0, 1],
      [R.length - 1, R.length - 2]
    ]) {
      const A = R[q[0]],
        dir = vSub(C[q[0]], C[q[1]]);
      for (let k = 1; k < n - 1; k++) T.push([A[0], A[k], A[k + 1], dir]);
    }
    return [o, forme(o, T, lisse)];
  };
  const lame = (P, e, c, ec, N, o = {}) => {
    if (o.f) {
      const Q = couper(
        P.map((p, i) => [p[0], p[1], p[2], e[i]]),
        o.f,
        true,
        o.garde
      );
      P = Q.map(q => [q[0], q[1], q[2]]);
      e = Q.map(q => q[3]);
    }
    N = vN(N);
    const h = (p, t, s) => vAdd(p, vSc(N, (s * t) / 2)),
      T = [],
      n = P.length,
      c1 = h(c, ec, 1),
      c2 = h(c, ec, -1),
      Nm = vSc(N, -1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a1 = h(P[i], e[i], 1),
        b1 = h(P[j], e[j], 1),
        a2 = h(P[i], e[i], -1),
        b2 = h(P[j], e[j], -1),
        dh = vSub(moy([P[i], P[j]]), c);
      T.push([c1, a1, b1, N], [c2, b2, a2, Nm], [a1, b1, b2, dh], [a1, b2, a2, dh]);
    }
    return [c, forme(c, T, o.lisse)];
  };
  const plan = (A, U, V, L) => L.map(q => vAdd(A, vAdd(vSc(U, q[0]), vSc(V, q[1]))));
  const plaque = (G, N, e) => {
    const I = G.map((L, i) => L.map((p, j) => vSub(p, vSc(N[i][j], e)))),
      T = [],
      ni = G.length,
      nj = G[0].length;
    for (let i = 0; i < ni - 1; i++)
      for (let j = 0; j < nj - 1; j++) {
        const n = moy([N[i][j], N[i][j + 1], N[i + 1][j + 1], N[i + 1][j]]);
        T.push([G[i][j], G[i][j + 1], G[i + 1][j + 1], n], [G[i][j], G[i + 1][j + 1], G[i + 1][j], n]);
        T.push(
          [I[i][j], I[i][j + 1], I[i + 1][j + 1], vSc(n, -1)],
          [I[i][j], I[i + 1][j + 1], I[i + 1][j], vSc(n, -1)]
        );
      }
    const bord = (a, b, A, B, d) => T.push([a, b, B, d], [a, B, A, d]);
    for (let j = 0; j < nj - 1; j++) {
      bord(G[0][j], G[0][j + 1], I[0][j], I[0][j + 1], vSub(G[0][j], G[1][j]));
      bord(G[ni - 1][j], G[ni - 1][j + 1], I[ni - 1][j], I[ni - 1][j + 1], vSub(G[ni - 1][j], G[ni - 2][j]));
    }
    for (let i = 0; i < ni - 1; i++) {
      bord(G[i][0], G[i + 1][0], I[i][0], I[i + 1][0], vSub(G[i][0], G[i][1]));
      bord(G[i][nj - 1], G[i + 1][nj - 1], I[i][nj - 1], I[i + 1][nj - 1], vSub(G[i][nj - 1], G[i][nj - 2]));
    }
    const o = moy(G.flat());
    return [o, forme(o, T, true)];
  };
  const dents = (L, n, h, dir, dec) => {
    const S = [0];
    for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...vSub(L[i], L[i - 1])));
    const tot = S[S.length - 1],
      w = tot / (n + 0.5),
      at = s => {
        let i = 1;
        while (i < L.length - 1 && S[i] < s) i++;
        const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
        return vAdd(L[i - 1], vSc(vSub(L[i], L[i - 1]), t));
      },
      T = [];
    for (let k = 0; k < n; k++) {
      const s0 = (k + dec) * w,
        A = at(s0 + w * 0.06),
        B = at(s0 + w * 0.94),
        M = at(s0 + w / 2),
        dans = vN(vX([0, 1, 0], vSub(B, A))),
        C = vAdd(M, vSc(dans, 0.07)),
        D = vAdd(vAdd(M, vSc(dir, h)), vSc(dans, 0.015)),
        G = moy([A, B, C, D]);
      for (const f of [
        [A, B, D],
        [B, C, D],
        [C, A, D],
        [A, C, B]
      ])
        T.push([f[0], f[1], f[2], vSub(moy(f), G)]);
    }
    const o = moy(L);
    return [o, forme(o, T)];
  };
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));
  const anneauT = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [q[6], q[7], z],
    [-q[6], q[7], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  const anneauM = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];

  const COUL = {
    vert: 0x2f9a3c,
    vertF: 0x1f7a30,
    creme: 0xf3efe2,
    cremeO: 0xd9d4c4,
    flamme: 0xf0582c,
    flammeH: 0xffa04a,
    rouge: 0xd92f2f,
    rougeH: 0xff6a3c,
    oeil: 0xe3202e,
    noir: 0x1c2127,
    gueule: 0x5a1418,
    langue: 0xc8404a,
    poil: 0xd8dde6,
    poilH: 0xffffff,
    trefle: 0x37c24a
  };
  const COUL2 = {
    vert: 0x2f8a6c,
    creme: 0xf2d6bc,
    cremeO: 0xe2c3a6,
    peche: 0xf2cdab,
    bleu: 0x74c4ef,
    bord: 0xf0903a,
    jaune: 0xffe05a,
    ivoire: 0xdcbf86, // les cornes : ivoire un peu jauni au pied…
    ivoireP: 0xf3e4bb, // … plus clair à la pointe
    rayure: 0x6a5236, // les rayures et les marques de griffes
    felure: 0x3a2c1e, // la fêlure
    trou: 0x8f8f98,
    peau: 0x17493b,
    oeilJaune: 0xf2cc3a,
    oeilRouge: 0xe2453f,
    trait: 0x16302a
  };
  const doux = { flat: false, jit: 0 };

  const N = 16,
    L = 0.95,
    RAY = [0.5, 0.56, 0.62, 0.66, 0.68, 0.68, 0.66, 0.63, 0.59, 0.55, 0.5, 0.44, 0.38, 0.31, 0.25, 0.18, 0.12];
  const W = 2.4,
    DPH = (Math.PI * 2) / 10,
    AY = 0.38,
    AX = 0.1;

  const flammeDouble = (b, A, U, V, t, cCoeur, cBord, k = 1) => {
    U = vN(U);
    V = vN(vSub(V, vSc(U, vDot(V, U))));
    const F = [
        [-0.2, 0],
        [-0.32, 0.36],
        [-0.27, 0.7],
        [-0.42, 0.98],
        [-0.17, 0.9],
        [-0.12, 1.3],
        [0.02, 1.78],
        [0.13, 1.22],
        [0.34, 1.08],
        [0.21, 0.76],
        [0.32, 0.4],
        [0.2, 0]
      ],
      E = [0.12, 0.08, 0.05, 0, 0.04, 0.03, 0, 0.03, 0, 0.05, 0.08, 0.12],
      c = [0, 0.55],
      Nn = vX(U, V);
    for (const q of [
      [1, 1, cBord],
      [0.8, 1.7, cCoeur]
    ]) {
      const P = F.map(f =>
        vAdd(A, vAdd(vSc(V, (c[0] + (f[0] - c[0]) * q[0]) * t), vSc(U, (c[1] + (f[1] - c[1]) * q[0]) * t * k)))
      );
      poser(
        b,
        lame(
          P,
          E.map(e => e * t * q[1]),
          vAdd(A, vSc(U, c[1] * t * k)),
          0.12 * t * q[1],
          Nn,
          { f: 0.2, garde: [3, 6, 8], lisse: true }
        ),
        {
          c: q[2],
          ...doux
        }
      );
    }
  };

  const corneUsee = (b, B0, d, L, r, s, graine, C) => {
    const R = K.rng(graine),
      al = (a, z) => a + (z - a) * R(),
      U = vN(vSub([0, 0, 1], vSc(d, d[2]))), // angle 0 : vers l'avant
      V = vSc(vX(d, U), s), // angle π/2 : vers le dehors et le bas
      N = 14, // points autour
      NI = 8, // anneaux le long
      ri = r * 0.68, // le rayon du creux
      fond = 0.16, // la profondeur du creux
      rad = a => vAdd(vSc(U, Math.cos(a)), vSc(V, Math.sin(a))),
      P = (l, a, rr) => vAdd(vAdd(B0, vSc(d, l)), vSc(rad(a), rr)),
      ang = k => (2 * Math.PI * k) / N;
    const ech = new Array(N).fill(0),
      k1 = Math.floor(al(0, 2.99)),
      k2 = (k1 + 5 + Math.floor(R() * 5)) % N;
    ech[k1] = al(0.06, 0.08);
    ech[(k1 + 1) % N] = ech[k1] * 0.4;
    ech[k2] = al(0.03, 0.045);
    const O = [];
    for (let i = 0; i <= NI; i++) {
      const A = [];
      for (let k = 0; k < N; k++)
        A.push(P(i === NI ? L - ech[k] : (L * i) / NI, ang(k), i === 0 || i === NI ? r : r * (1 + al(-0.035, 0.035))));
      O.push(A);
    }
    const I0 = [],
      I1 = [];
    for (let k = 0; k < N; k++) {
      I0.push(P(L - ech[k], ang(k), ri));
      I1.push(P(L - fond, ang(k), ri));
    }
    const Ti = [],
      Tc = [];
    for (let k = 0; k < N; k++) {
      const j = (k + 1) % N,
        n = rad(ang(k + 0.5));
      for (let i = 0; i < NI; i++) Ti.push([O[i][k], O[i][j], O[i + 1][j], n], [O[i][k], O[i + 1][j], O[i + 1][k], n]);
      Ti.push([O[NI][k], O[NI][j], I0[j], d], [O[NI][k], I0[j], I0[k], d]); // le bord du bout, ébréché
      Tc.push([I0[k], I0[j], I1[j], vSc(n, -1)], [I0[k], I1[j], I1[k], vSc(n, -1)]); // le dedans du creux
    }
    for (let k = 1; k < N - 1; k++) {
      Ti.push([O[0][0], O[0][k], O[0][k + 1], vSc(d, -1)]);
      Tc.push([I1[0], I1[k], I1[k + 1], d]);
    }
    const o = moy(O.flat());
    poser(b, [o, forme(o, Ti, true)], { c: C.ivoire, c2: C.ivoireP, flat: false, jit: 0 });
    poser(b, [o, forme(o, Tc, false)], { c: C.trou, jit: 0 });
    const trait = (Tt, l0, a0, l1, a1, w, z, bout) => {
      const n = 8,
        Q = [];
      for (let t = 0; t <= n; t++) {
        const u = t / n,
          zz = t && t < n ? al(-z, z) : 0;
        Q.push([P(l0 + (l1 - l0) * u, a0 + (a1 - a0) * u + zz, r * 1.045), rad(a0 + (a1 - a0) * u + zz), u]);
      }
      const bords = Q.map((q, t) => {
        const tg = vSub(Q[Math.min(n, t + 1)][0], Q[Math.max(0, t - 1)][0]),
          cote = vN(vX(q[1], tg)),
          ww = (w / 2) * (bout ? Math.pow(1 - q[2], 0.7) : Math.pow(Math.sin(Math.PI * q[2]), 0.6));
        return [vAdd(q[0], vSc(cote, ww)), vSub(q[0], vSc(cote, ww))];
      });
      for (let t = 0; t < n; t++)
        Tt.push(
          [bords[t][0], bords[t + 1][0], bords[t + 1][1], Q[t][1]],
          [bords[t][0], bords[t + 1][1], bords[t][1], Q[t][1]]
        );
    };
    const Tr = [],
      Tf = [];
    trait(
      Tf,
      L - ech[k1] - 0.004,
      ang(k1) + 0.1,
      L - ech[k1] - al(0.38, 0.5),
      ang(k1) + al(-0.25, 0.25),
      0.028,
      0.09,
      true
    );
    const lg = al(0.45, 0.8),
      ag = al(-0.9, -0.5);
    for (let j = 0; j < 3; j++) trait(Tr, lg + j * 0.08, ag, lg + j * 0.08 + 0.16, ag + 1.4, 0.03, 0.015);
    for (let j = 0; j < 4; j++) {
      const l0 = al(0.2, 1.25),
        a0 = al(-1.2, 1.3);
      trait(Tr, l0, a0, l0 + al(0.08, 0.22), a0 + al(-0.7, 0.7), 0.018, 0.02);
    }
    poser(b, [o, forme(o, Tr, false)], { c: C.rayure, ch: 'g', jit: 0 });
    poser(b, [o, forme(o, Tf, false)], { c: C.felure, ch: 'g', jit: 0 });
  };
  const COUPES = [0, 6, 12, 20]; // en pas de 1/20 de la longueur
  const meche = (m, graine, cCoeur, cBord) => {
    const U = vN(m.U),
      V = vN(vSub(m.V, vSc(U, vDot(m.V, U)))),
      Nn = vX(U, V),
      larg = u => m.w * (1 + 0.5 * Math.sin(Math.PI * u)) * Math.pow(Math.max(0, 1 - u), 0.8),
      axe = u => m.L * 0.11 * (Math.sin(1.7 * Math.PI * u + m.g) - Math.sin(m.g)),
      P = (u, v) => vAdd(m.A, vAdd(vSc(U, u * m.L), vSc(V, v))),
      bord = (i, cote) => {
        const pic = i % 3 === (cote > 0 ? 1 : 2),
          f = pic ? 1.32 + 0.2 * Math.abs(Math.sin(i * 7.3 + m.g * 3.1)) : 0.84,
          u = i / 20 + (pic ? 0.035 : 0);
        return [u, axe(u) + cote * larg(u) * f];
      },
      out = [];
    for (let k = 0; k < COUPES.length - 1; k++) {
      const i0 = COUPES[k],
        i1 = COUPES[k + 1],
        G = [],
        D = [];
      for (let i = i0; i <= i1; i++) {
        G.push(bord(i, 1));
        D.push(bord(i, -1));
      }
      if (k) {
        G[0] = [G[0][0] - 0.025, G[0][1]];
        D[0] = [D[0][0] - 0.025, D[0][1]];
      }
      const um = (i0 + i1) / 40,
        cUV = [um, axe(um)],
        b = K.make(graine + k);
      for (const q of [
        [1, 0.03, 0.05, cBord],
        [0.58, 0.05, 0.07, cCoeur]
      ]) {
        const C2 = [...G, ...[...D].reverse()].map(p => P(p[0], axe(p[0]) + (p[1] - axe(p[0])) * q[0]));
        poser(
          b,
          lame(
            C2,
            C2.map(() => q[1]),
            P(cUV[0], cUV[1]),
            q[2],
            Nn,
            {}
          ),
          { c: q[3], ...doux }
        );
      }
      out.push({ b, pivot: P(i0 / 20, axe(i0 / 20)) });
    }
    return out;
  };

  const teteV2 = (T, C, TE, MA, CRIN, JO) => {
    const crane = [
      anneauT(-0.42, [0.06, 0.64, 0.46, 0.5, 0.48, 0.0, 0.3, -0.12]),
      anneauT(0.2, [0.06, 0.8, 0.6, 0.62, 0.6, 0.02, 0.36, -0.04]),
      anneauT(0.72, [0.06, 0.74, 0.6, 0.6, 0.6, 0.02, 0.36, -0.02]),
      anneauT(1.05, [0.06, 0.48, 0.42, 0.39, 0.42, 0.02, 0.34, 0.0]),
      anneauT(1.75, [0.06, 0.38, 0.37, 0.33, 0.37, 0.02, 0.32, 0.0]),
      anneauT(2.0, [0.06, 0.32, 0.33, 0.28, 0.33, 0.02, 0.28, 0.0]),
      anneauT(2.12, [0.05, 0.24, 0.25, 0.2, 0.25, 0.04, 0.2, 0.02])
    ].map(r => r.map(T));
    poser(TE, enveloppe(arrondir(crane, 0.16), true), { c: C.vert, ...doux });
    const visiere = (x, a) => [
      [x, 0.5 + a * 0.06, -0.22],
      [x, 1.0 - a * 0.06, -0.22],
      [x, 0.82 + a * 0.11, 0.88 - a * 0.38],
      [x, 0.58 + a * 0.04, 0.92 - a * 0.37]
    ];
    poser(
      TE,
      enveloppe(
        arrondir(
          [visiere(-0.7, 1), visiere(0, 0), visiere(0.7, 1)].map(r => r.map(T)),
          0.12,
          { garde: [1] }
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    TE.sym(s => {
      const Nf = vN([s * 0.2, 0.77, 0.606]),
        surFront = (x, z, h) => vAdd(T([s * x, 0.74 - 0.259 * (x - 0.06) - 0.788 * (z - 0.72), z]), vSc(Nf, h)),
        O = [0.55, 0.71], // la pointe du haut (dehors)
        Pp = [0.17, 0.9], // la pointe du bas (vers le milieu ; les deux yeux ne se touchent pas)
        lo = Math.hypot(Pp[0] - O[0], Pp[1] - O[1]),
        u = [(Pp[0] - O[0]) / lo, (Pp[1] - O[1]) / lo],
        w = [-u[1], u[0]][1] > 0 ? [-u[1], u[0]] : [u[1], -u[0]], // vers le bas de l'œil
        B = 0.16, // la profondeur du bord rond
        oe = (d, p) => [O[0] + u[0] * d + w[0] * p, O[1] + u[1] * d + w[1] * p],
        bas = t => B * Math.sin(Math.PI * Math.pow(t, 1.35)),
        contour = [oe(-0.035, -0.004), oe(lo + 0.045, -0.004)];
      for (let i = 11; i >= 1; i--) contour.push(oe((i / 12) * lo, bas(i / 12)));
      const ci = [0.6 * lo, 0.4 * B],
        rond = (r, n) => {
          const L2 = [];
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2;
            L2.push(oe(ci[0] + Math.cos(a) * r, Math.max(0, ci[1] + Math.sin(a) * r)));
          }
          return L2;
        },
        couche = (L2, h, e, c, grossir = 0) => {
          const m2 = [L2.reduce((a, q) => a + q[0], 0) / L2.length, L2.reduce((a, q) => a + q[1], 0) / L2.length],
            P3 = L2.map(q => {
              const dx = q[0] - m2[0],
                dz = q[1] - m2[1],
                l = Math.hypot(dx, dz) || 1;
              return surFront(q[0] + (dx / l) * grossir, q[1] + (dz / l) * grossir, h);
            });
          poser(
            TE,
            lame(
              P3,
              P3.map(() => e),
              surFront(m2[0], m2[1], h),
              e,
              Nf,
              {}
            ),
            { c, ch: 'g', jit: 0 }
          );
        };
      couche(contour, 0.02, 0.012, C.noir, 0.016); // le trait autour de l'œil
      couche(contour, 0.026, 0.012, C.oeilJaune);
      couche(rond(0.6 * B + 0.012, 20), 0.031, 0.01, C.noir); // le trait autour de l'iris
      couche(rond(0.6 * B, 20), 0.036, 0.01, C.oeilRouge);
      const pc = oe(ci[0], ci[1]),
        R = 0.6 * B;
      for (const q of [
        [0.012, R * 0.72],
        [R * 0.6, 0.012]
      ])
        couche(
          [
            [pc[0] - q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] - q[1]],
            [pc[0] + q[0], pc[1] + q[1]],
            [pc[0] - q[0], pc[1] + q[1]]
          ],
          0.042,
          0.01,
          C.noir
        );
      TE.add(K.cyl(0.1, 0.1, 0.16, 10), {
        p: T([s * 0.225, 0.23, 2.09]),
        r: [Math.PI / 2, 0, 0],
        c: C.vert,
        ...doux
      });
      TE.add(K.cyl(0.06, 0.06, 0.02, 10), {
        p: T([s * 0.225, 0.23, 2.175]),
        r: [Math.PI / 2, 0, 0],
        c: C.noir,
        jit: 0
      });
      const B0 = T([s * 0.44, 0.86, -0.06]),
        d = vN([s * 0.7, 0.66, -0.22]);
      corneUsee(TE, B0, d, 1.6, 0.1, s, s > 0 ? 731 : 737, C);
      TE.add(K.tube([vAdd(B0, vSc(d, 0.02)), vAdd(B0, vSc(d, 0.2))], [0.15, 0.15], 10), { c: C.vert, ...doux });
      for (const q of [
        [0.58, 0.08, 0.36, 0.3, 1.35, 0.6],
        [0.54, -0.22, 0.12, -0.05, 1.05, 0.5]
      ]) {
        const A = T([s * q[0], q[1], q[2]]),
          U = vN([s * q[5], q[3], -0.8]);
        flammeDouble(JO, A, U, vSub([0, 1, 0], vSc(U, U[1])), q[4], C.jaune, C.bord);
      }
    });
    poser(
      TE,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.47, 0.0, 0.47, -0.15, 0.4, -0.3]),
            anneauM(0.2, [0.595, 0.02, 0.595, -0.15, 0.5, -0.35]),
            anneauM(0.72, [0.595, 0.02, 0.595, -0.15, 0.55, -0.35]),
            anneauM(0.97, [0.46, 0.02, 0.46, -0.1, 0.44, -0.25]),
            anneauM(1.08, [0.43, 0.0, 0.43, -0.1, 0.42, -0.22])
          ].map(r => r.map(T)),
          0.1
        ),
        true
      ),
      { c: C.vert, ...doux }
    );
    const LB = 0.045, // l'épaisseur des lèvres (affinées à sa demande)
      HD = 0.16, // la hauteur des dents (un peu moins qu'au début : la mâchoire remontée de 4 cm, à sa demande)
      YB = -(2 * LB + HD), // le bas de la lèvre du bas (le haut de la mâchoire est caché dedans)
      ZD = 1.885, // l'avant des dents
      LG = [
        [0.9, 0.445],
        [1.05, 0.44],
        [1.75, 0.385],
        [2.0, 0.345],
        [2.135, 0.27]
      ],
      wB = z => {
        for (let i = 1; i < LG.length; i++)
          if (z <= LG[i][0])
            return (
              LG[i - 1][1] + ((LG[i][1] - LG[i - 1][1]) * Math.max(0, z - LG[i - 1][0])) / (LG[i][0] - LG[i - 1][0])
            );
        return LG[LG.length - 1][1];
      },
      rect = (z, w, y0, y1) => [
        [w, y0, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, y0, z]
      ],
      barre = (z0, z1, y0, y1, dw, rond, ra) => {
        const R = [],
          r = (y0 - y1) / 2,
          ym = (y0 + y1) / 2,
          zc = rond ? z0 + r : z0;
        if (rond)
          for (let i = 1; i < 7; i++) {
            const t = (Math.PI / 2) * (i / 7),
              z = zc - r * Math.cos(t);
            R.push(rect(z, wB(z) + dw, ym + r * Math.sin(t), ym - r * Math.sin(t)));
          }
        for (const z of [zc, ...LG.map(q => q[0]).filter(z => z > zc && z < z1), z1])
          R.push(rect(z, wB(z) + dw, y0, y1));
        return enveloppe(
          arrondir(
            R.map(q => q.map(T)),
            ra
          ),
          true
        );
      };
    poser(TE, barre(0.97, ZD - 0.012, 0.02, YB, 0.015, true, 0.03), { c: C.noir, ...doux }); // les lèvres et le fond, en U
    poser(TE, barre(1.6, 2.135, 0.02, -LB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du haut, jusqu'au bout
    poser(TE, barre(1.6, ZD + 0.025, YB + LB, YB, 0.015, false, 0.015), { c: C.noir, ...doux }); // la lèvre du bas
    poser(TE, barre(1.02, ZD, -LB, -LB - HD, 0.027, true, 0.02), { c: 0xffffff, ...doux }); // les dents
    const Pm = [];
    for (let i = 0; i <= 8; i++) {
      const u = (i / 8) * 2 - 1;
      Pm.push(T([0.17 * u, -LB - 0.04 * Math.cos((u * Math.PI) / 2), 2.09]));
    }
    Pm.push(T([0.17, -LB + 0.02, 2.09]), T([-0.17, -LB + 0.02, 2.09]));
    poser(
      TE,
      lame(
        Pm,
        Pm.map(() => 0.09),
        T([0, -LB - 0.005, 2.09]),
        0.09,
        [0, 0, 1],
        { f: 0.2, lisse: true }
      ),
      { c: C.noir, ...doux }
    );
    const Tl = [],
      seg = (A, B, n, w) => {
        const d = vN(vSub(B, A)),
          c = vSc(vN(vX(n, d)), w / 2),
          A2 = vSub(A, vSc(d, w / 2)),
          B2 = vAdd(B, vSc(d, w / 2));
        Tl.push([vAdd(A2, c), vAdd(B2, c), vSub(B2, c), n], [vAdd(A2, c), vSub(B2, c), vSub(A2, c), n]);
      },
      ligne = (L, f, n) => {
        for (let i = 0; i < L.length - 1; i++) seg(f(L[i]), f(L[i + 1]), n, 0.016);
      },
      yp = p => -LB - p * HD;
    for (const s of [-1, 1]) {
      const cote = q => T([s * (wB(q[0]) + 0.031), yp(q[1]), q[0]]);
      ligne(
        [
          [ZD, 0.5],
          [1.863, 0.54],
          [1.806, 0.25],
          [1.756, 0.5],
          [1.299, 0.58],
          [1.249, 0.87],
          [1.239, 0.33]
        ],
        cote,
        [s, 0, 0]
      );
      ligne(
        [
          [1.155, 0.57],
          [1.04, 0.57]
        ],
        cote,
        [s, 0, 0]
      );
    }
    const wT = wB(ZD) + 0.027;
    ligne(
      [
        [-wT, 0.55],
        [-wT + 0.05, 0.55],
        [-wT + 0.1, 0.27],
        [-wT + 0.15, 0.55],
        [wT - 0.15, 0.55],
        [wT - 0.1, 0.27],
        [wT - 0.05, 0.55],
        [wT, 0.55]
      ],
      q => T([q[0], yp(q[1]), ZD + 0.004]),
      [0, 0, 1]
    );
    const oL = T([0, yp(0.5), 1.5]);
    poser(TE, [oL, forme(oL, Tl, false)], { c: C.noir, ch: 'g', jit: 0 });
    TE.add(K.cone(0.17, 0.9, 4), {
      p: T([0, 0.88, 0.28]),
      r: [-0.12, Math.PI / 4, 0],
      c: C.noir,
      ch: 's',
      jit: 0
    });
    for (const q of [
      [0.87, 0.58, 0.11],
      [0.845, 0.76, 0.085]
    ])
      TE.add(K.sph(q[2], 4, 2), {
        p: T([0, q[0], q[1]]),
        r: [0.17, Math.PI / 4, 0],
        s: [1, 0.55, 1.5],
        c: C.noir,
        ch: 's',
        jit: 0
      });
    [
      [0, 0.98, 0, 0.6, 1.57, 3.5, 0.38],
      [0.12, 0.99, 0.16, 0.8, 0.35, 3.0, 0.32],
      [0.24, 0.92, 0.38, 0.7, 1.1, 3.3, 0.36],
      [0.34, 0.86, 0.5, 0.58, 1.35, 3.1, 0.34],
      [0.42, 0.74, 0.62, 0.45, 0.75, 3.5, 0.38],
      [0.52, 0.48, 0.82, 0.2, 0.45, 3.2, 0.34],
      [0.48, 0.18, 0.75, -0.05, 0.25, 2.7, 0.3]
    ].forEach((q, g) => {
      for (const s of q[0] ? [-1, 1] : [1])
        CRIN.push({
          A: T([s * q[0], q[1], -0.2]),
          U: [s * Math.sin(q[2]), q[3], -Math.cos(q[2])],
          V: [s * Math.sin(q[4]), Math.cos(q[4]), 0],
          L: q[5],
          w: q[6],
          g
        });
    });
    const CH = T([0, -0.1, 0.1]);
    poser(
      MA,
      enveloppe(
        arrondir(
          [
            anneauM(-0.42, [0.52, 0.06, 0.52, -0.12, 0.46, -0.28]),
            anneauM(0.0, [0.62, 0.06, 0.62, -0.2, 0.58, -0.4]),
            anneauM(0.34, [0.64, 0.06, 0.64, -0.3, 0.61, -0.52]),
            anneauM(0.43, [0.64, 0.0, 0.64, -0.3, 0.61, -0.55]),
            anneauM(0.55, [0.64, -0.07, 0.64, -0.36, 0.61, -0.53]),
            anneauM(0.72, [0.63, -0.15, 0.63, -0.38, 0.6, -0.5]),
            anneauM(0.86, [0.55, -0.2, 0.55, -0.38, 0.53, -0.48]),
            anneauM(0.95, [0.5, -0.215, 0.5, -0.38, 0.48, -0.47]),
            anneauM(0.99, [0.43, -0.22, 0.43, -0.39, 0.42, -0.47]),
            anneauM(1.2, [0.42, -0.22, 0.42, -0.38, 0.41, -0.46]),
            anneauM(1.74, [0.38, -0.22, 0.38, -0.38, 0.37, -0.45]),
            anneauM(1.8, [0.37, -0.22, 0.37, -0.36, 0.36, -0.42]),
            anneauM(1.885, [0.36, -0.22, 0.36, -0.26, 0.35, -0.29])
          ].map(r => r.map(T)),
          0.12
        ),
        true
      ),
      { c: C.peche, ...doux }
    );
    return CH;
  };

  const dragon = (O, vol, v2) => {
    const w = (vol && vol.w) || W,
      C = v2 ? Object.assign({}, COUL, COUL2) : COUL,
      nb = n => (v2 ? Math.round(n * 1.5) : n);
    const J = [];
    for (let k = 0; k <= N; k++) J.push([O[0], O[1], O[2] - k * L]);
    const T = q => [O[0] + q[0], O[1] + q[1], O[2] + q[2]];
    const TE = K.make(500),
      MA = K.make(501),
      MO = K.make(502),
      FQ = K.make(503),
      JO = K.make(504),
      CRIN = [],
      SEG = [],
      parts = [];
    let CH;

    if (v2) CH = teteV2(T, C, TE, MA, CRIN, JO);
    else {
      const crane = [
        anneauT(-0.38, [0.24, 0.5, 0.44, 0.32, 0.46, -0.12, 0.26, -0.3]),
        anneauT(0.1, [0.34, 0.7, 0.62, 0.46, 0.64, -0.04, 0.36, -0.2]),
        anneauT(0.68, [0.33, 0.64, 0.56, 0.44, 0.56, -0.02, 0.32, -0.1]),
        anneauT(1.2, [0.26, 0.44, 0.43, 0.32, 0.43, -0.02, 0.26, -0.08]),
        anneauT(1.72, [0.25, 0.38, 0.39, 0.27, 0.39, -0.02, 0.24, -0.06]),
        anneauT(2.04, [0.14, 0.29, 0.23, 0.2, 0.23, 0.0, 0.14, -0.04])
      ].map(r => r.map(T));
      poser(TE, enveloppe(adoucir(crane, 0.22, 2), true), Object.assign({ c: C.creme }, doux));
      TE.sym(s => {
        TE.add(K.sph(0.2, 8, 6), {
          p: T([s * 0.3, 0.56, 0.82]),
          s: [1.05, 0.6, 1.5],
          r: [0.2, s * 0.25, 0],
          c: C.creme,
          ...doux
        });
        TE.add(K.sph(0.22, 8, 6), {
          p: T([s * 0.38, 0.02, 1.48]),
          s: [0.9, 0.75, 1.35],
          c: C.creme,
          ...doux
        });
      });
      const fond = (z, w, y1) => [
        [w, -0.02, z],
        [w, y1, z],
        [-w, y1, z],
        [-w, -0.02, z]
      ];
      poser(TE, enveloppe([fond(0.3, 0.4, -0.2), fond(0.95, 0.34, -0.36), fond(1.6, 0.2, -0.54)].map(r => r.map(T))), {
        c: C.gueule,
        jit: 0
      });
      const bordHaut = [
        [-0.5, -0.03, 0.42],
        [-0.42, -0.03, 1.15],
        [-0.33, -0.03, 1.72],
        [-0.14, -0.03, 1.98],
        [0.14, -0.03, 1.98],
        [0.33, -0.03, 1.72],
        [0.42, -0.03, 1.15],
        [0.5, -0.03, 0.42]
      ].map(T);
      poser(TE, dents(bordHaut, 17, 0.17, [0, -1, 0], 0), {
        c: 0xffffff,
        jit: 0
      });
      TE.sym(s => {
        TE.add(K.cone(0.06, 0.3, 5), {
          p: T([s * 0.27, -0.16, 1.82]),
          r: [Math.PI, 0, s * 0.1],
          c: 0xffffff,
          jit: 0
        });
        TE.add(K.sph(0.12, 7, 5), {
          p: T([s * 0.15, 0.3, 1.9]),
          s: [1, 0.8, 1.1],
          c: C.creme,
          ...doux
        });
        TE.add(K.sph(0.055, 6, 4), {
          p: T([s * 0.17, 0.35, 1.99]),
          s: [1, 0.6, 0.6],
          c: C.noir,
          jit: 0
        });
        TE.group({ p: T([s * 0.47, 0.42, 0.86]), r: [0, s * 0.62, 0] }, g => {
          g.add(K.sph(0.13, 8, 6), {
            s: [0.55, 0.85, 1.3],
            c: C.oeil,
            ch: 'g',
            ...doux
          });
          g.add(K.sph(0.13, 6, 4), {
            p: [s * 0.04, 0, 0.02],
            s: [0.25, 0.75, 0.3],
            c: C.noir,
            ch: 'g',
            ...doux
          });
        });
        TE.add(K.box(0.07, 0.06, 0.4), {
          p: T([s * 0.44, 0.57, 0.86]),
          r: [0.4, s * 0.55, s * 0.5],
          c: C.noir,
          jit: 0
        });
        TE.add(
          K.tube(
            K.curve(
              [
                [s * 0.28, 0.6, 0.35],
                [s * 0.44, 1.0, 0.12],
                [s * 0.62, 1.5, -0.28],
                [s * 0.8, 1.95, -0.82]
              ].map(T),
              10
            ),
            [0.14, 0.12, 0.09, 0.05, 0]
          ),
          { c: C.noir, ch: 's', ...doux }
        );
        TE.add(K.cyl(0.17, 0.17, 0.12, 8), {
          p: T([s * 0.29, 0.62, 0.33]),
          r: [-0.75, 0, s * -0.25],
          c: C.creme,
          ...doux
        });
        MO.add(
          K.tube(
            K.curve(
              [
                [s * 0.3, 0.12, 1.86],
                [s * 0.78, 0.06, 1.98],
                [s * 1.3, -0.12, 1.66],
                [s * 1.62, -0.5, 0.98],
                [s * 1.66, -0.96, 0.25],
                [s * 1.5, -1.32, -0.38]
              ].map(T),
              12
            ),
            [0.06, 0.055, 0.045, 0.035, 0.025, 0.015]
          ),
          { c: C.creme, ...doux }
        );
        for (const q of [
          [0.0, -0.05, 0.3],
          [-0.25, -0.22, 0.22],
          [0.22, 0.12, 0.34]
        ]) {
          const A = T([s * 0.58, q[0], q[2]]),
            d = vN([s * 0.55, q[1], -0.85]),
            v = vN(vSub([0, 1, 0], vSc(d, d[1])));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [0, 0.1],
                [0.25, 0.06],
                [0.5, -0.02],
                [0.22, -0.05],
                [0, -0.1]
              ]),
              [0.06, 0.04, 0, 0.03, 0.06],
              plan(A, d, v, [[0.12, 0]])[0],
              0.06,
              vX(d, v),
              { f: 0.2, garde: [2], lisse: true }
            ),
            { c: C.creme, ...doux }
          );
        }
        for (const q of [
          [0.42, 0.25, 0.75],
          [0.5, -0.1, 0.6],
          [0.36, 0.52, 0.85]
        ]) {
          const A = T([s * q[0], q[1], -0.2]),
            d = vN([s * 0.35, q[1] * 0.6, -1]),
            v = vN(vX(vX(d, [s, 0, 0]), d));
          poser(
            TE,
            lame(
              plan(A, d, v, [
                [-0.05, 0.16],
                [0.35 * q[2], 0.1],
                [0.75 * q[2], 0.12],
                [0.55 * q[2], -0.02],
                [0.25 * q[2], -0.08],
                [-0.05, -0.14]
              ]),
              [0.12, 0.07, 0, 0.04, 0.07, 0.12],
              plan(A, d, v, [[0.18, 0]])[0],
              0.12,
              vX(d, v),
              { f: 0.22, garde: [2], lisse: true }
            ),
            { c: C.vert, ...doux }
          );
        }
      });
      poser(
        TE,
        lame(
          [
            [0, 0.5, 1.12],
            [0, 0.82, 0.86],
            [0, 0.92, 0.98],
            [0, 1.02, 0.66],
            [0, 1.42, 0.5],
            [0, 1.2, 0.36],
            [0, 1.3, 0.12],
            [0, 0.95, 0.12],
            [0, 0.62, 0.06]
          ].map(T),
          [0.12, 0.08, 0, 0.07, 0, 0.06, 0, 0.08, 0.12],
          T([0, 0.78, 0.5]),
          0.12,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4, 6], lisse: true }
        ),
        { c: C.rouge, c2: C.rougeH, ...doux }
      );
      poser(
        TE,
        lame(
          [
            [0, 0.45, 0.2],
            [0, 0.85, -0.05],
            [0, 0.98, -0.42],
            [0, 0.8, -0.3],
            [0, 0.9, -0.75],
            [0, 0.55, -0.6],
            [0, 0.4, -0.45]
          ].map(T),
          [0.14, 0.08, 0, 0.06, 0, 0.1, 0.14],
          T([0, 0.6, -0.25]),
          0.14,
          [1, 0, 0],
          { f: 0.22, garde: [2, 4], lisse: true }
        ),
        { c: C.vert, ...doux }
      );

      CH = T([0, -0.12, 0.22]);
      const OUV = 0.3;
      MA.group({ p: CH, r: [OUV, 0, 0] }, g => {
        poser(
          g,
          enveloppe(
            adoucir(
              [
                anneauM(-0.12, [0.5, 0.02, 0.48, -0.24, 0.24, -0.4]),
                anneauM(0.55, [0.45, 0.02, 0.43, -0.22, 0.2, -0.36]),
                anneauM(1.15, [0.36, 0.02, 0.33, -0.18, 0.15, -0.3]),
                anneauM(1.62, [0.24, 0.02, 0.2, -0.12, 0.08, -0.2])
              ],
              0.22,
              2
            ),
            true
          ),
          { c: C.creme, ...doux }
        );
        g.add(K.sph(0.3, 8, 5), {
          p: [0, 0.02, 0.75],
          s: [0.85, 0.22, 2.0],
          c: C.langue,
          ...doux
        });
        poser(
          g,
          dents(
            [
              [-0.4, 0.03, 0.12],
              [-0.32, 0.03, 0.95],
              [-0.17, 0.03, 1.48],
              [0.17, 0.03, 1.48],
              [0.32, 0.03, 0.95],
              [0.4, 0.03, 0.12]
            ],
            15,
            0.15,
            [0, 1, 0],
            0.5
          ),
          { c: 0xffffff, jit: 0 }
        );
        g.sym(s =>
          g.add(K.cone(0.055, 0.26, 5), {
            p: [s * 0.22, 0.14, 1.35],
            r: [0, 0, s * -0.1],
            c: 0xffffff,
            jit: 0
          })
        );
        for (const x of [-0.12, 0, 0.12])
          g.add(K.cone(0.07, 0.42, 5), {
            p: [x, -0.42, 1.1 - Math.abs(x)],
            r: [-2.5, 0, x * 2],
            c: C.cremeO,
            ...doux
          });
      });
    }

    const hautFlamme = k =>
      k < 3 ? 0 : k <= 4 ? 0.42 + (k - 3) * 0.16 : k <= 10 ? 0.78 : Math.max(0.3, 0.78 - (k - 10) * 0.08);
    for (let k = 1; k <= N; k++) {
      const b = K.make(510 + k),
        A = J[k - 1],
        r0 = RAY[k - 1],
        r1 = RAY[k],
        rz = z => r0 + (r1 - r0) * Math.min(1, Math.max(0, -z / L));
      const prof = [[0, -L - r1]];
      for (const a of [0.7, 1.15, 1.45]) prof.push([r1 * Math.sin(a), -L - r1 * Math.cos(a)]);
      prof.push([r1, -L], [r0, 0]);
      for (const a of [1.15, 0.7, 0.32]) prof.push([r0 * Math.sin(a), r0 * Math.cos(a)]);
      prof.push([0, r0]);
      b.add(K.lathe(prof, nb(10)), {
        p: A,
        r: [Math.PI / 2, 0, 0],
        c: v2 ? C.peau : C.vert,
        ...doux
      });
      for (const e of [0, 1]) {
        const z0 = -0.04 - e * L * 0.5,
          z1 = z0 - L * 0.5 + 0.05,
          G = [],
          NN = [];
        for (const t of [0, 0.55, 1]) {
          const z = z0 + (z1 - z0) * t,
            rr = rz(z) + 0.03 + t * t * 0.035,
            ligne = [],
            nl = [];
          for (let j = 0; j <= 5; j++) {
            const a = -1.2 + (j / 5) * 2.4,
              n = [Math.sin(a), -Math.cos(a), 0];
            ligne.push(vAdd(A, [n[0] * rr, n[1] * rr * 0.96, z]));
            nl.push(n);
          }
          G.push(ligne);
          NN.push(nl);
        }
        poser(b, plaque(G, NN, 0.09), { c: C.creme, ...doux });
      }
      if (v2) {
        const RANGS = 5, // rangées par anneau
          LARG = 0.19, // largeur d'une écaille (m)
          AMAX = 1.85, // de chaque côté du dos, jusqu'aux écailles claires du ventre
          S = (a, z, h) => {
            const r = rz(z) + h;
            return vAdd(A, [Math.sin(a) * r, Math.cos(a) * r, z]);
          },
          T = [],
          Tn = [];
        for (let i = 0; i < RANGS; i++) {
          const z0 = 0.04 - (i * L) / RANGS,
            zb = z0 - (L / RANGS) * 1.45,
            zc = z0 - (z0 - zb) * 0.3,
            n = Math.max(4, Math.round((2 * AMAX * rz(zc)) / LARG)),
            da = (2 * AMAX) / n,
            dec = (k * RANGS + i) % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AMAX + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = z => 0.006 + 0.032 * Math.min(1, Math.max(0, (z0 - z) / (z0 - zb))),
              Q = [
                [a - ha * 0.9, z0],
                [a + ha * 0.9, z0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), zc - (zc - zb) * Math.sin(th)]);
            }
            const H = Q.map(q => S(q[0], q[1], lev(q[1]))),
              B = Q.map(q => S(q[0], q[1], -0.01)),
              cz = (z0 + zb) / 2,
              c = S(a, cz, lev(cz) + 0.006),
              dehors = [Math.sin(a), Math.cos(a), 0],
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.02))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              T.push([c, I[q], I[q2], dehors]);
              if (q >= 2 && q2 >= 2)
                Tn.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
        poser(b, [A, forme(A, T, true)], { c: C.vert, ...doux });
        poser(b, [A, forme(A, Tn, true)], { c: C.trait, ...doux });
      }
      const h = hautFlamme(k);
      if (h > 0) {
        const y0 = r0 * 0.72,
          P = [
            [0, y0, 0.05],
            [0, r0 + h * 0.25, -0.05],
            [0, r0 + h * 0.7, -0.32],
            [0, r0 + h * 0.3, -0.3],
            [0, r0 + h, -0.66],
            [0, r0 + h * 0.36, -0.6],
            [0, rz(-0.8) + h * 0.62, -1.02],
            [0, rz(-0.8) * 0.8, -0.85]
          ].map(q => vAdd(A, q));
        poser(
          b,
          lame(P, [0.13, 0.09, 0, 0.06, 0, 0.06, 0, 0.12], vAdd(A, [0, r0 + h * 0.15, -0.45]), 0.12, [1, 0, 0], {
            f: 0.22,
            garde: [2, 4, 6],
            lisse: true
          }),
          { c: C.flamme, c2: C.flammeH, ...doux }
        );
      }
      if (k >= 6 && k <= 15)
        b.sym(s => {
          const rr = rz(-0.45),
            a = 1.05,
            n = [s * Math.sin(a), Math.cos(a), 0],
            R = v2 ? rr + 0.04 : rr * 0.8,
            base = vAdd(A, [n[0] * R, n[1] * R, -0.45]),
            hh = h * 0.6,
            v = n,
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.3, 0],
                [-0.1, hh * 0.55],
                [0.08, hh * 0.32],
                [0.3, hh],
                [0.34, hh * 0.3],
                [0.55, hh * 0.6],
                [0.4, 0]
              ]),
              [0.1, 0, 0.05, 0, 0.05, 0, 0.1],
              plan(base, d, v, [[0.15, hh * 0.15]])[0],
              0.1,
              vX(d, v),
              { f: 0.2, garde: [1, 3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        });
      if (v2 && k <= 2)
        for (const q of [
          [-0.6, 0.95],
          [0.6, 0.85]
        ]) {
          const a = q[0] * (k === 1 ? 1 : -1),
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * r0 * 0.8, n[1] * r0 * 0.8, -0.25]);
          flammeDouble(
            b,
            base,
            vN(vAdd(vSc(n, 0.35), [0, 0, -1])),
            [Math.cos(a), -Math.sin(a), 0],
            q[1],
            C.bleu,
            C.bord
          );
        }
      if (k <= 3 && !v2)
        for (const s of [-1, 0, 1]) {
          const rr = r0 * 0.85,
            a = s * 0.55,
            n = [Math.sin(a), Math.cos(a), 0],
            base = vAdd(A, [n[0] * rr, n[1] * rr, -0.15 - Math.abs(s) * 0.2]),
            d = vN([s * 0.25, 0.35, -1]),
            v = vN(vX(vX(d, n), d)),
            l = 1.1 - Math.abs(s) * 0.3 - k * 0.12;
          poser(
            b,
            lame(
              plan(base, d, v, [
                [-0.05, 0.14],
                [l * 0.45, 0.16],
                [l, 0.22],
                [l * 0.7, 0.02],
                [l * 0.85, -0.06],
                [l * 0.4, -0.08],
                [-0.05, -0.14]
              ]),
              [0.1, 0.05, 0, 0.03, 0, 0.05, 0.1],
              plan(base, d, v, [[l * 0.2, 0]])[0],
              0.1,
              vX(d, v),
              { f: 0.22, garde: [2, 4], lisse: true }
            ),
            { c: C.poil, c2: C.poilH, ...doux }
          );
        }
      if (k === N) {
        const B = J[N];
        for (const a of [0, 2.1, -2.1]) {
          const n = [Math.sin(a), Math.cos(a), 0],
            d = [0, 0, -1];
          poser(
            b,
            lame(
              plan(B, d, n, [
                [-0.35, 0],
                [0.1, 0.32],
                [0.45, 0.24],
                [1.05, 0.62],
                [0.8, 0.12],
                [1.35, 0.05],
                [0.85, -0.12],
                [0.4, -0.08],
                [-0.2, -0.06]
              ]),
              [0.1, 0.06, 0.04, 0, 0.04, 0, 0.04, 0.06, 0.1],
              plan(B, d, n, [[0.3, 0.06]])[0],
              0.1,
              vX(d, n),
              { f: 0.2, garde: [3, 5], lisse: true }
            ),
            { c: C.flamme, c2: C.flammeH, ...doux }
          );
        }
        SH.flame(FQ, {
          p: vAdd(B, [0, 0, -0.1]),
          r: [-Math.PI / 2, 0, 0],
          s: 1.5
        });
      }
      SEG.push(b);
    }

    const patte = (k, av, s, boule) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        f = av ? 1 : -1,
        G = vAdd(A, [s * 0.36, -0.3, f * 0.2]),
        P = vAdd(G, [s * 0.1, -0.3 + (boule ? 0.22 : 0), f * 0.3 + (boule ? 0.18 : 0)]);
      b.add(K.tube(K.curve([A, vAdd(A, [s * 0.18, -0.1, f * 0.08]), G], 6), [0.3, 0.26, 0.2], nb(8)), {
        c: C.vert,
        ...doux
      });
      b.add(K.tube(K.curve([G, vAdd(G, [s * 0.06, -0.16, f * 0.15]), P], 6), [0.19, 0.17, 0.15], nb(8)), {
        c: C.creme,
        ...doux
      });
      poser(
        b,
        lame(
          plan(
            G,
            [0, 0, -f],
            [0, 1, 0],
            [
              [-0.12, 0.1],
              [0.3, 0.32],
              [0.2, 0.08],
              [0.5, 0.05],
              [0.15, -0.12]
            ]
          ),
          [0.07, 0, 0.04, 0, 0.07],
          vAdd(G, [0, 0.04, -f * 0.1]),
          0.07,
          [1, 0, 0],
          { f: 0.2, garde: [1, 3], lisse: true }
        ),
        { c: C.flamme, c2: C.flammeH, ...doux }
      );
      b.add(K.sph(0.19, nb(8), nb(6)), {
        p: P,
        s: [1.1, 0.8, 1.2],
        c: C.creme,
        ...doux
      });
      for (const a of [-0.55, 0, 0.55]) {
        const d = vN([s * 0.25 + Math.sin(a) * 0.9, boule ? 0.35 : -0.55, f * Math.cos(a) * 0.9]),
          q1 = vAdd(P, vSc(d, 0.15)),
          q2 = vAdd(q1, vAdd(vSc(d, 0.17), [0, boule ? 0.12 : -0.08, 0]));
        b.add(K.tube([q1, q2], [0.08, 0.065], nb(6)), { c: C.creme, ...doux });
        const dg = vN(vSub(q2, q1)),
          cr = [0, boule ? 0.05 : -0.07, 0];
        b.add(K.tube([q2, vAdd(q2, vSc(dg, 0.12)), vAdd(vAdd(q2, vSc(dg, 0.22)), cr)], [0.065, 0.045, 0], nb(5)), {
          c: C.noir,
          jit: 0,
          flat: !v2
        });
      }
      if (boule) {
        const Bo = vAdd(P, [s * 0.05, 0.34, f * 0.18]);
        b.add(K.sph(0.22, 10, 8), { p: Bo, c: C.noir, ch: 's', ...doux });
        const vers = vN([s * 0.6, 0.1, f * 0.8]),
          U = vN(vX([0, 1, 0], vers)),
          V = vX(vers, U),
          M = vAdd(Bo, vSc(vers, 0.21));
        for (const a of [0, 2.09, 4.19])
          b.add(K.sph(0.055, 6, 4), {
            p: vAdd(M, vAdd(vSc(U, Math.sin(a) * 0.065), vSc(V, Math.cos(a) * 0.065 + 0.02))),
            s: [1, 1, 0.5],
            c: C.trefle,
            ch: 'g',
            ...doux
          });
        b.add(K.box(0.025, 0.09, 0.02), {
          p: vAdd(M, vSc(V, -0.07)),
          c: C.trefle,
          ch: 'g',
          jit: 0
        });
      }
      return { b, pivot: A };
    };

    const patteV2 = (k, av, s) => {
      const b = K.make(540 + k * 2 + (s > 0 ? 1 : 0)),
        r = RAY[k],
        f = av ? 1 : -1,
        A = vAdd(J[k - 1], [s * r * 0.62, -r * 0.42, -L * 0.5]),
        G = vAdd(A, [s * 0.22, -0.9, -f * 0.12]), // le coude
        P = vAdd(G, [s * 0.04, -0.12, f * 0.72]), // le poignet
        Tv = [],
        Tt = [],
        Tp = [];
      const membre = (P0, P1, r0, r1, cd, AM, rangs) => {
        const lg = Math.hypot(...vSub(P1, P0)),
          d = vSc(vSub(P1, P0), 1 / lg),
          c0 = vN(vSub(cd, vSc(d, vDot(cd, d)))),
          e2 = vX(d, c0),
          rad = a => vAdd(vSc(c0, Math.cos(a)), vSc(e2, Math.sin(a))),
          Sm = (a, u, h) => vAdd(vAdd(P0, vSc(d, u * lg)), vSc(rad(a), r0 + (r1 - r0) * u + h));
        b.add(K.tube([P0, P1], [r0, r1], nb(8)), { c: C.peche, ...doux });
        const na = 10,
          nu = 4;
        for (let i = 0; i < na; i++)
          for (let j = 0; j < nu; j++) {
            const a0 = -AM - 0.05 + ((2 * AM + 0.1) * i) / na,
              a1 = -AM - 0.05 + ((2 * AM + 0.1) * (i + 1)) / na,
              u0 = j / nu,
              u1 = (j + 1) / nu,
              p = [Sm(a0, u0, 0.004), Sm(a1, u0, 0.004), Sm(a1, u1, 0.004), Sm(a0, u1, 0.004)],
              n = rad((a0 + a1) / 2);
            Tp.push([p[0], p[1], p[2], n], [p[0], p[2], p[3], n]);
          }
        for (let i = 0; i < rangs; i++) {
          const u0 = (i - 0.3) / rangs,
            ub = Math.min(1.04, u0 + 1.45 / rangs),
            uc = u0 + (ub - u0) * 0.3,
            rm = r0 + (r1 - r0) * uc,
            n = Math.max(3, Math.round((2 * AM * rm) / 0.13)),
            da = (2 * AM) / n,
            dec = i % 2 ? 0.5 : 0;
          for (let j = 0; j < n - (dec ? 1 : 0); j++) {
            const a = -AM + (j + 0.5 + dec) * da,
              ha = da * 0.6,
              lev = u => 0.006 + 0.022 * Math.min(1, Math.max(0, (u - u0) / (ub - u0))),
              Q = [
                [a - ha * 0.9, u0],
                [a + ha * 0.9, u0]
              ];
            for (let t = 0; t <= 4; t++) {
              const th = (t / 4) * Math.PI;
              Q.push([a + ha * Math.cos(th), uc + (ub - uc) * Math.sin(th)]);
            }
            const H = Q.map(q => Sm(q[0], q[1], lev(q[1]))),
              B = Q.map(q => Sm(q[0], q[1], -0.005)),
              um = (u0 + ub) / 2,
              c = Sm(a, um, lev(um) + 0.005),
              dehors = rad(a),
              I = H.map((p, q) => (q < 2 ? p : vAdd(p, vSc(vN(vSub(c, p)), 0.016))));
            for (let q = 0; q < Q.length; q++) {
              const q2 = (q + 1) % Q.length;
              Tv.push([c, I[q], I[q2], dehors]);
              if (q >= 2 && q2 >= 2)
                Tt.push(
                  [H[q], H[q2], I[q2], dehors],
                  [H[q], I[q2], I[q], dehors],
                  [H[q], H[q2], B[q2], vSub(moy([H[q], H[q2]]), c)],
                  [H[q], B[q2], B[q], vSub(moy([H[q], H[q2]]), c)]
                );
            }
          }
        }
      };
      membre(A, G, 0.2, 0.16, [s * 0.7, 0, -f], 1.75, 8);
      membre(G, P, 0.15, 0.12, [s * 0.6, -1, 0], 1.75, 6);
      poser(b, [A, forme(A, Tp, true)], { c: C.peau, ...doux });
      poser(b, [A, forme(A, Tv, true)], { c: C.vert, ...doux });
      poser(b, [A, forme(A, Tt, true)], { c: C.trait, ...doux });
      b.add(K.sph(0.16, nb(8), nb(6)), { p: G, c: C.peche, ...doux });
      {
        const dp = vN([s * 0.25, -0.35, -f]),
          u = vN(vX(dp, [0, 1, 0])),
          v = vX(u, dp),
          base = vSub(G, vSc(dp, 0.02)),
          bout = vAdd(G, vSc(dp, 0.38)),
          Tc = [],
          nc = 8;
        for (let i = 0; i < nc; i++) {
          const a0 = (i / nc) * Math.PI * 2,
            a1 = ((i + 1) / nc) * Math.PI * 2,
            pa = vAdd(base, vAdd(vSc(u, Math.cos(a0) * 0.14), vSc(v, Math.sin(a0) * 0.14))),
            pb = vAdd(base, vAdd(vSc(u, Math.cos(a1) * 0.14), vSc(v, Math.sin(a1) * 0.14)));
          Tc.push([pa, pb, bout, vSub(moy([pa, pb]), base)]);
        }
        poser(b, [G, forme(G, Tc, true)], { c: C.vert, ...doux });
      }
      const dF = vN(vSub(P, G)),
        M0 = vAdd(P, vSc(dF, 0.02)),
        M1 = vAdd(P, vSc(dF, 0.2)),
        cote = vN(vX([0, 1, 0], dF)),
        bas = vN(vX(dF, cote));
      b.add(K.tube([M0, M1], [0.14, 0.13], nb(8)), { c: C.creme, ...doux });
      for (const q of [M0, M1]) b.add(K.sph(q === M0 ? 0.14 : 0.13, nb(8), nb(6)), { p: q, c: C.creme, ...doux });
      for (const a of [-1, 0, 1]) {
        const q0 = vAdd(M1, vAdd(vSc(cote, a * 0.085), vSc(bas, -0.02))),
          q1 = vAdd(q0, vAdd(vSc(dF, 0.13), vSc(bas, 0.03))),
          q2 = vAdd(q1, vAdd(vSc(dF, 0.04), vSc(bas, 0.12)));
        b.add(K.tube(K.curve([q0, q1, q2], 4), [0.06, 0.055, 0.05], nb(6)), { c: C.creme, ...doux });
        b.add(K.sph(0.055, nb(6), nb(4)), { p: q1, c: C.creme, ...doux });
        const dg = vN(vSub(q2, q1));
        b.add(
          K.tube([q2, vAdd(q2, vSc(dg, 0.09)), vAdd(vAdd(q2, vSc(dg, 0.15)), vSc(dF, -0.06))], [0.05, 0.035, 0], nb(5)),
          {
            c: C.noir,
            ...doux
          }
        );
      }
      const Fr = [
          [0, 0],
          [0.08, 0.15],
          [0.32, 0.2],
          [0.58, 0.17],
          [0.7, 0.27],
          [0.76, 0.16],
          [1.05, 0.15],
          [1.6, 0.3],
          [1.12, 0.05],
          [1.38, -0.13],
          [0.98, -0.08],
          [0.78, -0.17],
          [0.66, -0.07],
          [0.34, -0.11],
          [0.08, -0.12]
        ],
        Er = [0.1, 0.08, 0.07, 0.05, 0, 0.05, 0.05, 0, 0.04, 0, 0.04, 0, 0.05, 0.07, 0.08],
        Ur = vN([s * 0.2, -0.06, -1]),
        Vr = vN(vSub([0, 1, 0], vSc(Ur, Ur[1]))),
        Nr = vSc(vN(vX(Ur, Vr)), 1),
        pied = vAdd(J[k - 1], [s * (r + 0.12), -r * 0.3, -L * 0.5 + 0.25]),
        axeR = u => (u < 1.05 ? 0.03 : 0.03 + (u - 1.05) * 0.1);
      for (const q of [
        [1, 1, C.bord],
        [0.62, 1.6, C.bleu]
      ]) {
        const Pr = Fr.map(e => vAdd(pied, vAdd(vSc(Ur, e[0]), vSc(Vr, axeR(e[0]) + (e[1] - axeR(e[0])) * q[0]))));
        poser(
          b,
          lame(
            Pr,
            Er.map(e => e * q[1] * 0.6),
            vAdd(pied, vAdd(vSc(Ur, 0.5), vSc(Vr, 0.03))),
            0.06 * q[1],
            Nr,
            { f: 0.2, garde: [4, 7, 9, 11], lisse: true }
          ),
          { c: q[2], ...doux }
        );
      }
      return { b, pivot: A };
    };

    parts.push(
      vol
        ? {
            name: 'tete',
            b: TE,
            pivot: [0, O[1], 0],
            anim: [
              { k: 'rot', axis: 'y', spin: true, sp: vol.sp },
              { k: 'pos', axis: 'y', amp: 0.8, sp: 0.7 }
            ]
          }
        : {
            name: 'tete',
            b: TE,
            pivot: J[0],
            anim: [
              { k: 'pos', axis: 'y', amp: 0.16, sp: 1.2 },
              { k: 'rot', axis: 'y', amp: 0.06, sp: w, ph: DPH }
            ]
          },
      ...(v2
        ? [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              anim: [{ k: 'rot', axis: 'x', amp: 0.01, sp: 1.6 }]
            },
            {
              name: 'joues',
              b: JO,
              parent: 'tete',
              pivot: T([0, -0.05, 0.3]),
              anim: [
                { k: 'scl', axis: 'z', amp: 0.09, sp: 5.5 },
                { k: 'scl', axis: 'y', amp: 0.06, sp: 4.1, ph: 1 }
              ]
            }
          ]
        : [
            {
              name: 'machoire',
              b: MA,
              parent: 'tete',
              pivot: CH,
              anim: [{ k: 'rot', axis: 'x', amp: 0.07, sp: 1.6 }]
            },
            {
              name: 'moustaches',
              b: MO,
              parent: 'tete',
              pivot: T([0, 0.12, 1.86]),
              anim: [{ k: 'rot', axis: 'x', amp: 0.12, sp: 2.1 }]
            }
          ])
    );
    CRIN.forEach((m, n) => {
      const phi = n * 2.1;
      meche(m, 520 + n * 4, C.bleu, C.bord).forEach((q, j) =>
        parts.push({
          name: 'meche' + (n + 1) + '_' + (j + 1),
          b: q.b,
          parent: j ? 'meche' + (n + 1) + '_' + j : 'tete',
          pivot: q.pivot,
          anim: [
            { k: 'rot', axis: 'y', amp: [0.07, 0.1, 0.13][j], sp: 3.4 + 0.37 * (n % 3), ph: phi - 1.1 * j },
            { k: 'rot', axis: 'x', amp: [0.05, 0.07, 0.1][j], sp: 2.6 + 0.29 * (n % 4), ph: 1.3 * phi - 1.0 * j }
          ]
        })
      );
    });
    for (let k = 1; k <= N; k++) {
      const amp = AY * (0.55 + (0.45 * k) / N);
      parts.push({
        name: 'anneau' + k,
        b: SEG[k - 1],
        parent: k === 1 ? 'tete' : 'anneau' + (k - 1),
        pivot: J[k - 1],
        anim: [
          { k: 'rot', axis: 'y', amp, sp: w, ph: -k * DPH },
          { k: 'rot', axis: 'x', amp: AX, sp: w * 0.5, ph: -k * DPH * 0.5 }
        ]
      });
    }
    parts.push({
      name: 'flammeQueue',
      b: FQ,
      parent: 'anneau' + N,
      pivot: J[N],
      anim: [
        { k: 'scl', axis: 'z', amp: 0.18, sp: 9 },
        { k: 'scl', axis: 'x', amp: 0.1, sp: 7, ph: 1 }
      ]
    });
    for (const q of [
      [2, true, 1, 'patteAvG', false],
      [2, true, -1, 'patteAvD', true],
      [10, false, 1, 'patteArG', false],
      [10, false, -1, 'patteArD', false]
    ].filter(q => !v2 || q[1])) {
      const p = v2 ? patteV2(q[0], q[1], q[2]) : patte(q[0], q[1], q[2], q[4]);
      parts.push({
        name: q[3],
        b: p.b,
        parent: 'anneau' + q[0],
        pivot: p.pivot,
        anim: [
          {
            k: 'rot',
            axis: 'x',
            amp: 0.22,
            sp: 1.8,
            ph: q[2] > 0 ? 0 : Math.PI
          }
        ]
      });
    }
    return parts;
  };

  MODELS['dragon.feu'] = ctx => ({
    parts: dragon([0, 3.2, 6.6]),
    bake: { ground: 0 },
    scale: 1
  });
  MODELS['dragon.feu'].nom = 'Dragon, type feu (essai)';
  MODELS['dragon.feu'].az = 58;
  MODELS['dragon.feu'].cel = true;
  MODELS['dragon.feu'].dessins = ['divers/dragon-feu-croquis.png'];
  MODELS['dragon.feu'].court = 'Dragon tête 1';
  MODELS['dragon.feu'].origine = { de: 'main', dessin: 'divers/dragon-feu-croquis.png' };
  MODELS['dragon.feu'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)

  MODELS['dragon.feu.v2'] = () => ({
    parts: dragon([0, 3.2, 6.6], null, true),
    bake: { ground: 0 },
    scale: 1
  });
  MODELS['dragon.feu.v2'].nom = 'Dragon, type feu, tête 2 (essai)';
  MODELS['dragon.feu.v2'].az = 58;
  MODELS['dragon.feu.v2'].cel = true;
  MODELS['dragon.feu.v2'].court = 'Dragon tête 2';
  MODELS['dragon.feu.v2'].depuis = 'dragon.feu';
  MODELS['dragon.feu.v2'].origine = { de: 'main', dessin: 'divers/dragon-feu-tete2-profil.jpg' };
  MODELS['dragon.feu.v2'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
  MODELS['dragon.feu.v2'].dessins = [
    'divers/dragon-feu-tete2-profil.jpg',
    'divers/dragon-feu-tete2-face.jpg',
    'divers/dragon-feu-tete2-pattes.jpg',
    'divers/dragon-feu-croquis.png'
  ];

  const copier = (b, cle, ctx, o) => {
    if (!MODELS[cle]) return;
    const r = MODELS[cle](ctx);
    for (const q of r.items ? [{ b: r }] : r.parts) b.use(q.b, o);
  };
  MODELS['dragon.feu.vol'] = () => {
    const I = K.make(600),
      R = 48,
      H = 27;
    copier(I, 'vil.dessous', {}, {});
    I.add(K.cyl(37.4, 37.4, 0.3, 48), {
      p: [0, -0.1, 0],
      c: K.PAL.grassL,
      jit: 0.02
    });
    copier(I, 'vil.hall', { lvl: 3, el: 'feu' }, { p: [0, 0, -8] });
    copier(I, 'vil.fontaine', {}, { p: [0, 0, 13] });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.4,
        r = 24 + (i % 3) * 3.5;
      copier(I, 'pay.cel.arbre', { v: i % 3 }, { p: [Math.sin(a) * r, 0, Math.cos(a) * r], r: [0, a * 2.3, 0] });
    }
    const parts = dragon([-R, H, 6.6], { sp: 0.11, w: 3.2 }, true);
    parts[0].parent = 'ile';
    return {
      parts: [{ name: 'ile', b: I }, ...parts],
      bake: { ground: 0 },
      scale: 1
    };
  };
  MODELS['dragon.feu.vol'].nom = 'Dragon, type feu : vol autour de l’île (essai)';
  MODELS['dragon.feu.vol'].az = 300;
  MODELS['dragon.feu.vol'].el = 16;
  MODELS['dragon.feu.vol'].zoom = 0.62;
  MODELS['dragon.feu.vol'].sol = 0;
  MODELS['dragon.feu.vol'].ref = 0;
  MODELS['dragon.feu.vol'].cel = { ombre: [0.62, 0.64, 0.76] };
  MODELS['dragon.feu.vol'].dessins = ['divers/dragon-feu-tete2-profil.jpg', 'divers/dragon-feu-croquis.png'];
  MODELS['dragon.feu.vol'].origine = { de: 'main', dessin: 'divers/dragon-feu-tete2-profil.jpg' };
  MODELS['dragon.feu.vol'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
}
})();}catch(e){PROPOS_ERR.push("modeles/lobby/dragon.js"+' : '+e.message);}
try{(()=>{
{
  const H = 2.6;
  const C = {
    dos: 0x3b2a6b,
    dos2: 0x55409a,
    ventre: 0xf3e6c8,
    eclair: 0xffd93b,
    eclair2: 0xffee8c,
    oeil: 0xfff3a0,
    noir: 0x1c2127
  };
  const surface = T => {
    const v = [];
    for (const t of T) {
      let [a, b, c] = t;
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
        n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      if (Math.hypot(n[0], n[1], n[2]) < 1e-10) continue;
      if (n[0] * t[3][0] + n[1] * t[3][1] + n[2] * t[3][2] < 0) [b, c] = [c, b];
      v.push(...a, ...b, ...c);
    }
    return { v, n: null };
  };
  const X0 = 0.55,
    X1 = 2.9;
  const bordA = u => 1.0 - 1.6 * u + 0.28 * Math.sin(Math.PI * u),
    bordF = u => -1.2 + 0.6 * u - 0.2 * Math.sin(Math.PI * u),
    ep = u => 0.22 * Math.pow(1 - u, 0.8) + 0.012;
  const pt = (u, v, haut) => {
    const zA = bordA(u),
      zF = bordF(u),
      f = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.7);
    return [X0 + (X1 - X0) * u, H + (haut ? 0.62 : -0.38) * ep(u) * f, zA + (zF - zA) * v];
  };
  const aile = (u0, u1, haut) => {
    const T = [],
      N = 8,
      M = 10;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < M; j++) {
        const ua = u0 + ((u1 - u0) * i) / N,
          ub = u0 + ((u1 - u0) * (i + 1)) / N,
          va = j / M,
          vb = (j + 1) / M;
        const a = pt(ua, va, haut),
          b = pt(ub, va, haut),
          c = pt(ub, vb, haut),
          d = pt(ua, vb, haut),
          dehors = [0, haut ? 1 : -1, 0];
        T.push([a, b, c, dehors], [a, c, d, dehors]);
      }
    return surface(T);
  };
  const zigzag = (u0, u1, v0, amp) => {
    const P = [];
    for (let i = 0; i <= 6; i++) {
      const u = u0 + ((u1 - u0) * i) / 6,
        p = pt(u, v0 + (i % 2 ? amp : -amp), true);
      P.push([p[0], p[1] + 0.025, p[2]]);
    }
    return K.tube(P, 0.032, 4);
  };
  const BOLT = [
    [0.05, 0.5],
    [0.22, 0.5],
    [0.06, 0.1],
    [0.2, 0.1],
    [-0.12, -0.5],
    [-0.02, -0.08],
    [-0.16, -0.08]
  ];
  MODELS['inspi.raie'] = () => {
    const corps = K.make(31),
      queue = K.make(32);
    corps.add(K.sph(1, 18, 12), { p: [0, H, 0.05], s: [0.86, 0.36, 1.38], c: C.ventre, c2: C.dos });
    corps.add(K.sph(1, 14, 9), { p: [0, H - 0.02, 0.95], s: [0.72, 0.27, 0.5], c: C.ventre, c2: C.dos2 });
    corps.add(K.box(0.62, 0.05, 0.08), { p: [0, H - 0.13, 1.4], c: C.noir });
    corps.sym(s => {
      corps.add(K.sph(0.085, 10, 8), { p: [0.6 * s, H + 0.04, 1.06], c: C.oeil, ch: 'g' });
      corps.add(K.sph(0.035, 8, 6), { p: [0.66 * s, H + 0.045, 1.1], c: C.noir, ch: 'g' });
      corps.add(K.box(0.24, 0.05, 0.08, 0.6, 1), { p: [0.55 * s, H + 0.13, 1.05], r: [0, 0, -0.35 * s], c: C.dos });
      const cor = K.curve(
        [
          [0.36 * s, H - 0.02, 1.2],
          [0.48 * s, H - 0.02, 1.55],
          [0.44 * s, H - 0.1, 1.82],
          [0.3 * s, H - 0.22, 1.88]
        ],
        10
      );
      corps.add(K.tube(cor, [0.13, 0.11, 0.08, 0.05], 7), { c: C.dos2 });
      corps.add(K.sph(0.06, 8, 6), { p: cor[cor.length - 1], c: C.eclair, ch: 'g' });
      for (let i = 0; i < 5; i++)
        corps.add(K.box(0.22, 0.02, 0.035), {
          p: [0.34 * s, H - 0.31, 0.45 - i * 0.14],
          r: [0, 0.25 * s, 0],
          c: K.shade(C.ventre, 0.55)
        });
    });
    corps.add(K.prism(BOLT, 0.05), { p: [0, H + 0.33, -0.15], r: [0, 0, 0], s: [1.4, 1, 1.4], c: C.eclair, ch: 'g' });
    const q = K.curve(
      [
        [0, H, -1.15],
        [0, H - 0.04, -2.2],
        [0.08, H - 0.18, -3.3],
        [0.22, H - 0.1, -4.4],
        [0.28, H + 0.18, -5.3]
      ],
      16
    );
    queue.add(K.tube(q, [0.16, 0.1, 0.07, 0.045, 0.03], 6), { c: C.dos });
    queue.add(K.prism(BOLT, 0.06), {
      p: [0.3, H + 0.3, -5.55],
      r: [Math.PI / 2, 0, 0.2],
      s: [1.5, 1, 1.5],
      c: C.eclair,
      ch: 'g'
    });
    const parts = [
      {
        name: 'body',
        b: corps,
        anim: [
          { k: 'pos', axis: 'y', amp: 0.16, sp: 1.2 },
          { k: 'rot', axis: 'x', amp: 0.035, sp: 1.2, ph: 1.2 }
        ]
      }
    ];
    const U = 0.45,
      xU = X0 + (X1 - X0) * U;
    for (const s of [1, -1]) {
      const a1 = K.make(40 + s),
        a2 = K.make(50 + s),
        m = { s: [s, 1, 1] };
      a1.add(aile(0, U, true), Object.assign({ c: C.dos }, m));
      a1.add(aile(0, U, false), Object.assign({ c: C.ventre }, m));
      a1.add(zigzag(0.08, U, 0.3, 0.06), Object.assign({ c: C.eclair, ch: 'g' }, m));
      a2.add(aile(U, 1, true), Object.assign({ c: C.dos }, m));
      a2.add(aile(U, 1, false), Object.assign({ c: C.ventre }, m));
      a2.add(zigzag(U, 0.9, 0.34, 0.05), Object.assign({ c: C.eclair, ch: 'g' }, m));
      a2.add(zigzag(U + 0.05, 0.8, 0.66, 0.045), Object.assign({ c: C.eclair2, ch: 'g' }, m));
      const n = s > 0 ? 'D' : 'G';
      parts.push(
        {
          name: 'aile' + n,
          b: a1,
          parent: 'body',
          pivot: [X0 * s, H, 0],
          anim: [{ k: 'rot', axis: 'z', amp: 0.26 * s, sp: 2.2, base: 0.04 * s }]
        },
        {
          name: 'bout' + n,
          b: a2,
          parent: 'aile' + n,
          pivot: [xU * s, H, 0],
          anim: [{ k: 'rot', axis: 'z', amp: 0.34 * s, sp: 2.2, ph: -0.9 }]
        }
      );
    }
    parts.push({
      name: 'queue',
      b: queue,
      parent: 'body',
      pivot: [0, H, -1.15],
      anim: [
        { k: 'rot', axis: 'y', amp: 0.28, sp: 1.6 },
        { k: 'rot', axis: 'x', amp: 0.06, sp: 1.6, ph: 0.8 }
      ]
    });
    [
      [1.6, H + 0.9, 1.2, 0],
      [-1.9, H + 0.5, -0.6, 2],
      [0.9, H - 0.8, -2.4, 4]
    ].forEach((e, i) => {
      const b = K.make(60 + i);
      b.add(K.oct(0.12), { p: [e[0], e[1], e[2]], s: [0.7, 1.4, 0.7], c: C.eclair2, ch: 'g' });
      parts.push({
        name: 'etincelle' + i,
        b,
        pivot: [e[0], e[1], e[2]],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.22, sp: 1.9, ph: e[3] },
          { k: 'rot', axis: 'y', amp: 1, sp: 2.5, spin: true }
        ]
      });
    });
    return { parts, bake: { ground: 0 } };
  };
  MODELS['inspi.raie'].nom = 'Raie d’orage, type élec (inspiration)';
  MODELS['inspi.raie'].inspiration = true;
  MODELS['inspi.raie'].az = 38;
  MODELS['inspi.raie'].el = 22;
  MODELS['inspi.raie'].cel = true;
}
})();}catch(e){PROPOS_ERR.push("modeles/lobby/inspi-raie.js"+' : '+e.message);}
try{(()=>{
{
  const C = {
    peau: 0x93a06a,
    peauD: 0x6f7c4e,
    plaque: 0x7a5a3a,
    plaque2: 0x6a4b2f,
    joint: 0x5a4128,
    ventre: 0xe3d3a8,
    bec: 0xd4b06a,
    ongle: K.PAL.boneD,
    mousse: K.PAL.moss,
    herbe: K.PAL.grass,
    herbeL: K.PAL.grassL,
    pierre: 0xa89c86,
    pierreL: 0xcbbfa6,
    toit: 0x9a3b2f,
    cristal: 0xa8ff6a,
    noir: K.PAL.black
  };
  const A = 1.6,
    B = 0.95,
    Cz = 1.95,
    Y0 = 1.35;
  const surCarapace = (th, ph, plus) => {
    const x = A * Math.sin(th) * Math.cos(ph),
      y = B * Math.cos(th),
      z = Cz * Math.sin(th) * Math.sin(ph);
    let n = [x / (A * A), y / (B * B), z / (Cz * Cz)];
    const l = Math.hypot(n[0], n[1], n[2]);
    n = [n[0] / l, n[1] / l, n[2] / l];
    return { p: [x + n[0] * plus, Y0 + y + n[1] * plus, z + n[2] * plus], n };
  };
  const versNormale = n => [Math.atan2(n[2], n[1]), 0, -Math.asin(Math.max(-1, Math.min(1, n[0])))];
  const arbreRond = (b, h, r) => {
    const tr = K.curve(
      [
        [0, -0.05, 0],
        [0.05, h * 0.45, 0.03],
        [-0.04, h, -0.02]
      ],
      6
    );
    b.add(K.tube(tr, [0.12, 0.09, 0.06], 6), { c: K.PAL.bark });
    b.add(K.ico(r, 1), { p: [0, h + r * 0.55, 0], c: K.PAL.leaf, c2: K.PAL.leafL, jit: 0.06 });
    b.add(K.ico(r * 0.72, 1), { p: [r * 0.62, h + r * 0.2, r * 0.25], c: K.PAL.leafD, c2: K.PAL.leaf, jit: 0.06 });
    b.add(K.ico(r * 0.66, 1), { p: [-r * 0.55, h + r * 0.3, -r * 0.3], c: K.PAL.leaf, c2: K.PAL.leafL, jit: 0.06 });
  };
  MODELS['inspi.tortue'] = () => {
    const corps = K.make(71),
      tete = K.make(72);
    corps.add(K.sph(1, 20, 12, { t1: Math.PI * 0.55 }), { p: [0, Y0, 0], s: [A, B, Cz], c: C.joint });
    [
      [0.98, 9],
      [1.2, 12],
      [1.43, 14]
    ].forEach(([th, n], k) => {
      for (let i = 0; i < n; i++) {
        const ph = ((i + (k % 2) * 0.5) / n) * Math.PI * 2,
          q = surCarapace(th, ph, 0.015),
          r = 0.34 - k * 0.02;
        corps.group({ p: q.p, r: versNormale(q.n) }, g => {
          g.add(K.cyl(r * 0.86, r, 0.1, 6), {
            r: [0, corps.rnd() * 1, 0],
            c: (i + k) % 3 ? C.plaque : C.plaque2,
            c2: K.shade(C.plaque, 1.25),
            jit: 0.05
          });
          if (corps.rnd() < 0.3) g.add(K.ico(r * 0.45, 0), { p: [0.05, 0.06, 0], s: [1, 0.35, 1], c: C.mousse });
        });
      }
    });
    for (let i = 0; i < 18; i++) {
      const ph = (i / 18) * Math.PI * 2,
        psi = Math.atan2(Math.sin(ph) / Cz, Math.cos(ph) / A);
      corps.group(
        { p: [(A + 0.06) * Math.cos(ph), Y0 - 0.04, (Cz + 0.06) * Math.sin(ph)], r: [0, Math.PI / 2 - psi, 0] },
        g =>
          g.add(K.box(0.6, 0.12, 0.34, 0.9, 0.8), {
            r: [0.38, 0, 0],
            c: i % 2 ? C.plaque : C.plaque2,
            c2: K.shade(C.plaque, 1.2)
          })
      );
    }
    corps.add(K.sph(1, 14, 8), { p: [0, Y0 - 0.42, 0], s: [A * 0.84, 0.32, Cz * 0.86], c: 0xc29a52, c2: C.ventre });
    corps.add(K.sph(1, 16, 8, { t1: Math.PI / 2 }), {
      p: [0, 2.0, -0.05],
      s: [1.12, 0.37, 1.4],
      c: C.herbe,
      c2: C.herbeL,
      jit: 0.05
    });
    for (let i = 0; i < 16; i++) {
      const ph = (i / 16) * Math.PI * 2 + corps.rnd() * 0.2,
        q = surCarapace(0.86, ph, 0.02);
      corps.add(K.ico(0.13 + corps.rnd() * 0.08, 0), {
        p: q.p,
        s: [1.3, 0.55, 1.3],
        r: versNormale(q.n),
        c: i % 2 ? C.mousse : C.herbe
      });
    }
    corps.group({ p: [-0.42, 2.3, 0.6], r: [0, 0.35, 0] }, g => {
      g.add(K.box(0.62, 0.12, 0.52), { p: [0, 0.02, 0], c: C.pierre, c2: C.pierreL });
      g.add(K.box(0.44, 0.38, 0.36), { p: [0, 0.27, -0.02], c: C.pierreL, c2: 0xe0d6c0 });
      g.add(K.box(0.26, 0.26, 0.04), { p: [0, 0.26, 0.17], c: C.noir });
      g.add(K.oct(0.075), { p: [0, 0.27, 0.19], s: [1, 1.6, 1], c: C.cristal, ch: 'g' });
      g.add(K.box(0.66, 0.16, 0.58, 0.5, 0.45), { p: [0, 0.54, -0.02], c: C.toit, c2: K.shade(C.toit, 1.2) });
      g.add(K.ico(0.12, 0), { p: [0.1, 0.63, -0.05], s: [1.6, 0.5, 1.4], c: C.mousse });
      g.add(K.oct(0.05), { p: [0, 0.7, -0.02], s: [1, 1.5, 1], c: K.PAL.gold, ch: 's' });
      g.add(K.cyl(0.1, 0.11, 0.04, 7), { p: [0.05, -0.02, 0.42], c: C.pierreL });
      g.add(K.cyl(0.08, 0.09, 0.04, 7), { p: [-0.08, -0.04, 0.64], c: C.pierreL });
    });
    [
      [0.3, 2.3, 0.95, 0.07, 0xd9503f],
      [0.42, 2.27, 1.03, 0.05, 0xd9503f],
      [-0.85, 2.2, -0.2, 0.06, 0xf3e6c8],
      [0.82, 2.18, -0.35, 0.05, 0xd9503f]
    ].forEach(([x, y, z, r, c]) => {
      corps.add(K.cyl(r * 0.35, r * 0.45, r * 1.3, 6), { p: [x, y + r * 0.55, z], c: C.ventre });
      corps.add(K.dome(r, 8, 3), { p: [x, y + r * 1.15, z], s: [1, 0.75, 1], c, c2: K.shade(c, 1.15) });
    });
    [
      [0.05, 2.33, 1.15, 0xffd93b],
      [-0.1, 2.34, 0.95, 0xffffff],
      [0.68, 2.25, 0.62, 0xff9ec4],
      [-0.65, 2.27, -0.75, 0xffd93b],
      [0.2, 2.36, -0.15, 0xff9ec4],
      [-0.25, 2.35, 0.1, 0xffffff]
    ].forEach(([x, y, z, c]) => {
      corps.add(K.cyl(0.008, 0.01, 0.12, 4), { p: [x, y + 0.04, z], c: K.PAL.leafD });
      corps.add(K.oct(0.04), { p: [x, y + 0.11, z], s: [1, 0.55, 1], c });
    });
    [0.35, 1.25, 2.3, 2.95, 3.6, 4.4, 5.3, 5.85].forEach((ph, i) => {
      const P = [0.88, 1.08, 1.28, 1.48].map(th => surCarapace(th, ph, 0.06).p),
        bas = P[P.length - 1];
      P.push([bas[0] * 1.02, bas[1] - 0.25 - (i % 3) * 0.12, bas[2] * 1.02]);
      const ch = K.curve(P, 10);
      corps.add(K.tube(ch, [0.028, 0.024, 0.02, 0.012], 4), { c: K.PAL.leafD });
      for (let j = 2; j < ch.length; j += 2)
        corps.add(K.oct(0.07), {
          p: ch[j],
          s: [1, 0.35, 0.55],
          r: [0, ph + j, 0.5],
          c: j % 4 ? K.PAL.leaf : K.PAL.leafL
        });
    });
    corps.add(
      K.tube(
        K.curve(
          [
            [0, 1.05, -1.75],
            [0, 0.92, -2.15],
            [0.06, 0.7, -2.42]
          ],
          6
        ),
        [0.2, 0.12, 0.02],
        7
      ),
      { c: C.peau, c2: C.peauD }
    );
    const cou = K.curve(
      [
        [0, 1.22, 1.4],
        [0, 1.16, 1.9],
        [0, 1.06, 2.25]
      ],
      6
    );
    tete.add(K.tube(cou, [0.36, 0.31, 0.27], 9), { c: C.peauD, c2: C.peau });
    for (let i = 0; i < 2; i++)
      tete.add(K.torus(0.31 - i * 0.03, 0.03, 5, 12), {
        p: [0, 1.17 - i * 0.05, 1.86 + i * 0.2],
        r: [0.1, 0, 0],
        c: C.peauD
      });
    tete.group({ p: [0, 1.06, 2.3], r: [0.12, 0, 0] }, g => {
      g.add(K.sph(1, 14, 10), { p: [0, 0.04, 0.28], s: [0.36, 0.3, 0.44], c: C.peauD, c2: C.peau });
      g.add(K.sph(1, 10, 8), { p: [0, 0, 0.62], s: [0.25, 0.22, 0.2], c: C.peau });
      [
        [0, 0.31, 0.3, 0.12],
        [0.14, 0.27, 0.2, 0.09],
        [-0.14, 0.27, 0.2, 0.09],
        [0, 0.27, 0.48, 0.09]
      ].forEach(([x, y, z, r]) =>
        g.add(K.cyl(r * 0.85, r, 0.05, 6), {
          p: [x, y, z],
          r: [0.15, 0, -x * 1.8],
          c: C.plaque,
          c2: K.shade(C.plaque, 1.25)
        })
      );
      g.add(K.box(0.3, 0.15, 0.16, 0.85, 0.6), { p: [0, 0, 0.78], c: C.bec, c2: K.shade(C.bec, 1.15) });
      g.add(K.cone(0.075, 0.16, 6), { p: [0, -0.12, 0.84], r: [Math.PI, 0, 0], c: C.bec });
      g.add(K.box(0.26, 0.08, 0.14, 1, 0.75), { p: [0, -0.14, 0.7], c: K.shade(C.bec, 0.85) });
      for (const s of [1, -1]) {
        g.add(K.box(0.025, 0.025, 0.34), { p: [0.2 * s, -0.08, 0.58], r: [0, 0.3 * s, 0], c: C.noir });
        g.add(K.sph(0.02, 6, 4), { p: [0.06 * s, 0.1, 0.8], c: C.noir });
        g.add(K.sph(0.085, 10, 8), { p: [0.27 * s, 0.1, 0.46], c: 0x2b2012, flat: false });
        g.add(K.sph(0.022, 6, 4), { p: [0.33 * s, 0.13, 0.52], c: 0xffffff, ch: 'g' });
        g.add(K.sph(0.1, 10, 6, { t1: Math.PI / 2 }), { p: [0.27 * s, 0.1, 0.46], r: [0.5, 0, -0.35 * s], c: C.peau });
        for (let i = 0; i < 4; i++)
          g.add(K.ico(0.09 - i * 0.012, 0), {
            p: [(0.22 + i * 0.08) * s, 0.24 - i * 0.04, 0.5 - i * 0.13],
            s: [1.3, 0.7, 1.3],
            c: i % 2 ? C.mousse : C.herbeL
          });
      }
      [
        [0, -0.18, 0.62, 0.42],
        [0.09, -0.17, 0.56, 0.34],
        [-0.09, -0.17, 0.56, 0.34],
        [0.17, -0.15, 0.46, 0.26],
        [-0.17, -0.15, 0.46, 0.26],
        [0.04, -0.2, 0.42, 0.3],
        [-0.05, -0.2, 0.4, 0.28]
      ].forEach(([x, y, z, h], i) =>
        g.add(K.cone(0.06, h, 6), {
          p: [x, y - h / 2, z],
          r: [Math.PI + 0.2, 0, x * 0.9],
          c: i % 2 ? C.mousse : C.herbe,
          c2: K.PAL.leafD
        })
      );
    });
    const parts = [
      { name: 'body', b: corps, anim: [{ k: 'pos', axis: 'y', amp: 0.035, sp: 2.6, abs: true }] },
      {
        name: 'tete',
        b: tete,
        parent: 'body',
        pivot: [0, 1.2, 1.5],
        anim: [
          { k: 'rot', axis: 'x', amp: 0.07, sp: 1.3, ph: 0.6 },
          { k: 'rot', axis: 'y', amp: 0.16, sp: 0.45 }
        ]
      }
    ];
    [
      [1, 1, 0],
      [-1, 1, Math.PI],
      [1, -1, Math.PI],
      [-1, -1, 0]
    ].forEach(([sx, sz, ph], i) => {
      const b = K.make(80 + i),
        x = 1.08 * sx,
        z = 1.12 * sz;
      b.add(K.cyl(0.33, 0.4, 1.15, 9), { p: [x, 0.62, z], c: C.peauD, c2: K.shade(C.peau, 1.1) });
      b.add(K.torus(0.36, 0.05, 5, 12), { p: [x, 0.5, z], r: [Math.PI / 2, 0, 0], c: C.peauD });
      b.add(K.torus(0.34, 0.045, 5, 12), { p: [x, 0.78, z], r: [Math.PI / 2, 0, 0], c: C.peauD });
      b.add(K.cyl(0.44, 0.46, 0.1, 9), { p: [x, 0.05, z], c: C.peauD });
      for (let k = -1; k <= 1; k++) {
        const a = k * 0.5 + (sz > 0 ? 0 : Math.PI);
        b.add(K.box(0.11, 0.1, 0.16, 0.7, 0.6), {
          p: [x + Math.sin(a) * 0.42, 0.05, z + Math.cos(a) * 0.42],
          r: [0, a, 0],
          c: C.ongle,
          c2: K.PAL.bone
        });
      }
      parts.push({
        name: 'patte' + i,
        b,
        parent: 'body',
        pivot: [x, 1.15, z],
        anim: [{ k: 'rot', axis: 'x', amp: 0.13, sp: 1.3, ph }]
      });
    });
    const arbres = [
      [-0.35, 2.3, -0.5, b => arbreRond(b, 1.0, 0.5), 0.9, 0],
      [0.62, 2.22, -0.85, b => arbreRond(b, 0.75, 0.38), 1.1, 1.7],
      [
        0.55,
        2.26,
        0.28,
        b => {
          b.add(K.cyl(0.05, 0.08, 0.5, 6), { p: [0, 0.2, 0], c: K.PAL.barkD });
          [
            [0.36, 0.55, 0.62],
            [0.28, 0.5, 0.95],
            [0.18, 0.42, 1.25]
          ].forEach(([r, h, y], k) =>
            b.add(K.cone(r, h, 7), { p: [0, y, 0], r: [0, k * 0.4, 0], c: K.PAL.pineD, c2: K.PAL.pineL, jit: 0.05 })
          );
        },
        1.3,
        3.1
      ]
    ];
    arbres.forEach(([x, y, z, fn, sp, ph], i) => {
      const b = K.make(90 + i);
      b.group({ p: [x, y, z] }, fn);
      parts.push({
        name: 'arbre' + i,
        b,
        parent: 'body',
        pivot: [x, y, z],
        anim: [
          { k: 'rot', axis: 'z', amp: 0.045, sp, ph },
          { k: 'rot', axis: 'x', amp: 0.03, sp: sp * 0.7, ph: ph + 1 }
        ]
      });
    });
    [
      [1.7, 2.9, 0.9, 0],
      [-1.5, 3.3, -1.1, 2.4]
    ].forEach((e, i) => {
      const b = K.make(95 + i);
      b.add(K.ico(0.07, 0), { p: [e[0], e[1], e[2]], c: 0xd8ff9a, ch: 'g' });
      b.add(K.oct(0.06), { p: [e[0] + 0.07, e[1] + 0.04, e[2]], s: [1.6, 0.25, 0.7], c: K.PAL.leafL });
      parts.push({
        name: 'graine' + i,
        b,
        pivot: [e[0], e[1], e[2]],
        anim: [
          { k: 'pos', axis: 'y', amp: 0.2, sp: 1.4, ph: e[3] },
          { k: 'rot', axis: 'y', amp: 1, sp: 1.2, spin: true }
        ]
      });
    });
    return { parts, bake: { ground: 0.35 } };
  };
  MODELS['inspi.tortue'].nom = 'Tortue-bosquet, type bois (inspiration)';
  MODELS['inspi.tortue'].inspiration = true;
  MODELS['inspi.tortue'].az = 40;
  MODELS['inspi.tortue'].el = 20;
  MODELS['inspi.tortue'].cel = true;
}
})();}catch(e){PROPOS_ERR.push("modeles/lobby/inspi-tortue.js"+' : '+e.message);}
try{(()=>{
{
  const RMIN = 0.09,
    RMAX = 0.3,
    PART = 0.5,
    PAS = 0.02,
    BORD = 0.003,
    FONDU = 0.004,
    FUSION = 0.08,
    PORTEE = RMAX + 2 * PAS;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    nrm = a => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };

  const plusProche = (p, a, b, c) => {
    const ab = sub(b, a),
      ac = sub(c, a),
      ap = sub(p, a),
      d1 = dot(ab, ap),
      d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b),
      d3 = dot(ab, bp),
      d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) {
      const t = d1 / (d1 - d3);
      return [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t];
    }
    const cp = sub(p, c),
      d5 = dot(ab, cp),
      d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) {
      const t = d2 / (d2 - d6);
      return [a[0] + ac[0] * t, a[1] + ac[1] * t, a[2] + ac[2] * t];
    }
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
      const t = (d4 - d3) / (d4 - d3 + (d5 - d6));
      return [b[0] + (c[0] - b[0]) * t, b[1] + (c[1] - b[1]) * t, b[2] + (c[2] - b[2]) * t];
    }
    const den = 1 / (va + vb + vc),
      v = vb * den,
      w = vc * den;
    return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
  };

  const CASE = 0.06,
    CASE2 = 0.05,
    cle3 = (i, j, k) => (i + 512) * 1048576 + (j + 512) * 1024 + (k + 512),
    cle2 = (j, k) => (j + 4096) * 8192 + (k + 4096);
  const arbre = T => {
    const boite = L => {
        const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
        for (const n of L)
          for (let q = 0; q < 3; q++)
            for (let a = 0; a < 3; a++) {
              b[a] = Math.min(b[a], T[n][q][a]);
              b[a + 3] = Math.max(b[a + 3], T[n][q][a]);
            }
        return b;
      },
      centre = (n, a) => T[n][0][a] + T[n][1][a] + T[n][2][a],
      faire = L => {
        const b = boite(L);
        if (L.length <= 4) return { b, L };
        const a = [0, 1, 2].reduce((x, y) => (b[y + 3] - b[y] > b[x + 3] - b[x] ? y : x), 0);
        L.sort((x, y) => centre(x, a) - centre(y, a));
        return { b, g: faire(L.slice(0, L.length >> 1)), d: faire(L.slice(L.length >> 1)) };
      };
    return faire(T.map((t, n) => n));
  };
  const loinBoite = (b, p) => {
    let e = 0;
    for (let a = 0; a < 3; a++) {
      const x = p[a] < b[a] ? b[a] - p[a] : p[a] > b[a + 3] ? p[a] - b[a + 3] : 0;
      e += x * x;
    }
    return e;
  };
  const preparer = (part, it, rang) => {
    const v = it.shape.v,
      sn = it.shape.n,
      m = it.m,
      k = [
        m[5] * m[10] - m[6] * m[9],
        m[6] * m[8] - m[4] * m[10],
        m[4] * m[9] - m[5] * m[8],
        m[2] * m[9] - m[1] * m[10],
        m[0] * m[10] - m[2] * m[8],
        m[1] * m[8] - m[0] * m[9],
        m[1] * m[6] - m[2] * m[5],
        m[2] * m[4] - m[0] * m[6],
        m[0] * m[5] - m[1] * m[4]
      ],
      sg = m[0] * k[0] + m[1] * k[1] + m[2] * k[2] < 0 ? -1 : 1,
      T = [],
      mn = [1e9, 1e9, 1e9],
      mx = [-1e9, -1e9, -1e9];
    let y0 = 1e9,
      y1 = -1e9;
    for (let i = 0; i < v.length; i += 9) {
      const t = [],
        ns = [];
      for (let q = 0; q < 3; q++) {
        const x = v[i + q * 3],
          y = v[i + q * 3 + 1],
          z = v[i + q * 3 + 2],
          P = [
            m[0] * x + m[1] * y + m[2] * z + m[3],
            m[4] * x + m[5] * y + m[6] * z + m[7],
            m[8] * x + m[9] * y + m[10] * z + m[11]
          ];
        t.push(P);
        if (sn) {
          const [a, b, c] = [sn[i + q * 3], sn[i + q * 3 + 1], sn[i + q * 3 + 2]];
          ns.push(
            nrm([
              (k[0] * a + k[1] * b + k[2] * c) * sg,
              (k[3] * a + k[4] * b + k[5] * c) * sg,
              (k[6] * a + k[7] * b + k[8] * c) * sg
            ])
          );
        }
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
        for (let a = 0; a < 3; a++) {
          mn[a] = Math.min(mn[a], P[a]);
          mx[a] = Math.max(mx[a], P[a]);
        }
      }
      const n = vx(sub(t[1], t[0]), sub(t[2], t[0]));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-12) continue;
      t.push(nrm(n), sn ? ns : null);
      T.push(t);
    }
    const g3 = new Map(),
      g2 = new Map();
    T.forEach((t, n) => {
      const a = [0, 1, 2].map(q => Math.floor(Math.min(t[0][q], t[1][q], t[2][q]) / CASE)),
        b = [0, 1, 2].map(q => Math.floor(Math.max(t[0][q], t[1][q], t[2][q]) / CASE));
      for (let i = a[0]; i <= b[0]; i++)
        for (let j = a[1]; j <= b[1]; j++)
          for (let k = a[2]; k <= b[2]; k++) {
            const c = cle3(i, j, k);
            if (!g3.has(c)) g3.set(c, []);
            g3.get(c).push(n);
          }
      const a2 = [1, 2].map(q => Math.floor(Math.min(t[0][q], t[1][q], t[2][q]) / CASE2)),
        b2 = [1, 2].map(q => Math.floor(Math.max(t[0][q], t[1][q], t[2][q]) / CASE2));
      for (let j = a2[0]; j <= b2[0]; j++)
        for (let k = a2[1]; k <= b2[1]; k++) {
          const c = cle2(j, k);
          if (!g2.has(c)) g2.set(c, []);
          g2.get(c).push(n);
        }
    });
    const o = it.o,
      c0 = [m[0], m[4], m[8]],
      c1 = [m[1], m[5], m[9]],
      c2 = [m[2], m[6], m[10]],
      det = dot(c0, vx(c1, c2)),
      w = vx(c2, c0).map(x => x / det),
      haut = P => w[0] * (P[0] - m[3]) + w[1] * (P[1] - m[7]) + w[2] * (P[2] - m[11]),
      couleur = L =>
        o.c2 === undefined || y1 <= y0 ? o.c : K.mix(o.c, o.c2, Math.max(0, Math.min(1, (L - y0) / (y1 - y0))));
    const fraction = L => (o.c2 === undefined || y1 <= y0 ? 0 : Math.max(0, Math.min(1, (L - y0) / (y1 - y0))));
    return { part, rang, T, g3, g2, arbre: arbre(T), mn, mx, couleur, fraction, haut, w, degrade: o.c2 !== undefined };
  };
  const pres = (f, p, r) =>
    p[0] > f.mn[0] - r &&
    p[0] < f.mx[0] + r &&
    p[1] > f.mn[1] - r &&
    p[1] < f.mx[1] + r &&
    p[2] > f.mn[2] - r &&
    p[2] < f.mx[2] + r;
  const dedans = (f, p) => {
    const y = p[1] + 1.234e-7,
      z = p[2] + 2.345e-7,
      L = f.g2.get(cle2(Math.floor(y / CASE2), Math.floor(z / CASE2)));
    if (!L) return false;
    let n = 0;
    for (const i of L) {
      const [a, b, c] = f.T[i],
        d = (b[1] - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (b[2] - a[2]);
      if (Math.abs(d) < 1e-14) continue;
      const u = ((y - a[1]) * (c[2] - a[2]) - (c[1] - a[1]) * (z - a[2])) / d,
        v = ((b[1] - a[1]) * (z - a[2]) - (y - a[1]) * (b[2] - a[2])) / d;
      if (u < 0 || v < 0 || u + v > 1) continue;
      if (a[0] + u * (b[0] - a[0]) + v * (c[0] - a[0]) > p[0]) n++;
    }
    return n % 2 === 1;
  };
  const distance = (f, p) => {
    if (!pres(f, p, PORTEE)) return { d: PORTEE, g: [0, 0, 0], n: [0, 0, 0] };
    let best = PORTEE * PORTEE,
      q = null,
      tb = null;
    const pile = [f.arbre];
    while (pile.length) {
      const nd = pile.pop();
      if (loinBoite(nd.b, p) >= best) continue;
      if (nd.L) {
        for (const n of nd.L) {
          const t = f.T[n],
            c = plusProche(p, t[0], t[1], t[2]),
            e = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
          if (e < best) {
            best = e;
            q = c;
            tb = t;
          }
        }
      } else if (loinBoite(nd.g.b, p) < loinBoite(nd.d.b, p)) pile.push(nd.d, nd.g);
      else pile.push(nd.g, nd.d);
    }
    const s = dedans(f, p) ? -1 : 1;
    if (!q) return { d: s * PORTEE, g: [0, 0, 0], n: [0, 0, 0] };
    const d = Math.sqrt(best),
      g = d > 1e-6 ? [(s * (p[0] - q[0])) / d, (s * (p[1] - q[1])) / d, (s * (p[2] - q[2])) / d] : tb[3];
    return { d: s * d, g, n: lisse(tb, q, g) };
  };

  const lisse = (t, q, g) => {
    if (!t[4]) return g;
    const a = t[0],
      e0 = sub(t[1], a),
      e1 = sub(t[2], a),
      e2 = sub(q, a),
      d00 = dot(e0, e0),
      d01 = dot(e0, e1),
      d11 = dot(e1, e1),
      d20 = dot(e2, e0),
      d21 = dot(e2, e1),
      den = d00 * d11 - d01 * d01 || 1,
      b = Math.max(0, Math.min(1, (d11 * d20 - d01 * d21) / den)),
      c = Math.max(0, Math.min(1 - b, (d00 * d21 - d01 * d20) / den)),
      [na, nb, nc] = t[4],
      n = nrm([0, 1, 2].map(i => (1 - b - c) * na[i] + b * nb[i] + c * nc[i])),
      x = Math.max(0, Math.min(1, (dot(n, g) - 0.3) / 0.4));
    return nrm([0, 1, 2].map(i => g[i] + (n[i] - g[i]) * x * x * (3 - 2 * x)));
  };

  const champ = (F, paires, p) => {
    const D = new Map();
    for (let i = 0; i < F.length; i++) if (pres(F[i], p, PORTEE)) D.set(i, distance(F[i], p));
    let v = PORTEE,
      g = [0, 0, 0],
      n = [0, 0, 0];
    for (const x of D.values())
      if (x.d < v) {
        v = x.d;
        g = x.g;
        n = x.n;
      }
    let c = null;
    for (const [i, j, R] of paires) {
      const A = D.get(i),
        B = D.get(j);
      if (!A || !B) continue;
      const u = Math.max(R - A.d, 0),
        w = Math.max(R - B.d, 0);
      if (!(u > 0 && w > 0)) continue;
      const l = Math.hypot(u, w),
        x = {
          v: Math.max(R, Math.min(A.d, B.d)) - l,
          g: [0, 1, 2].map(q => (u * A.g[q] + w * B.g[q]) / l),
          n: [0, 1, 2].map(q => (u * A.n[q] + w * B.n[q]) / l),
          a: Math.min(u, w) / R
        };
      if (!c) {
        c = x;
        continue;
      }
      const k = FUSION * Math.min(c.a, x.a),
        h = k > 1e-9 ? Math.max(0, Math.min(1, 0.5 + (0.5 * (x.v - c.v)) / k)) : c.v < x.v ? 1 : 0,
        mix = (P, Q) => [0, 1, 2].map(q => Q[q] + (P[q] - Q[q]) * h);
      c = { v: x.v + (c.v - x.v) * h - k * h * (1 - h), g: mix(c.g, x.g), n: mix(c.n, x.n), a: x.a + (c.a - x.a) * h };
    }
    if (c && c.v < v) {
      v = c.v;
      g = nrm(c.g);
      n = nrm(c.n);
    }
    return { v, g, n, D };
  };

  const conges = rec => {
    const F = [];
    for (const part of rec.parts)
      part.b.items.forEach((it, i) => {
        const o = it.o;
        if (o.flat === false && !o.ch && o.c !== 0x3a4249) F.push(preparer(part, it, i));
      });
    const paires = [],
      epaisseur = f => Math.min(f.mx[0] - f.mn[0], f.mx[1] - f.mn[1], f.mx[2] - f.mn[2]),
      croisent = (A, B) => [0, 1, 2].every(q => A.mn[q] <= B.mx[q] && B.mn[q] <= A.mx[q]),
      touche = (X, Y) => X.T.some(t => t.slice(0, 3).some(p => pres(Y, p, 0) && dedans(Y, p)));
    for (let i = 0; i < F.length; i++)
      for (let j = i + 1; j < F.length; j++)
        if (croisent(F[i], F[j]) && (touche(F[i], F[j]) || touche(F[j], F[i])))
          paires.push([i, j, Math.max(RMIN, Math.min(RMAX, Math.min(epaisseur(F[i]), epaisseur(F[j])) * PART))]);
    const h = PAS,
      ck = (i, j, k) => (i + 2048) * 16777216 + (j + 2048) * 4096 + (k + 2048),
      gonflees = new Map(),
      gonfler = (f, n) => {
        const cle = F.indexOf(f) + ',' + n;
        if (gonflees.has(cle)) return gonflees.get(cle);
        const S = new Set();
        for (const c of f.g3.keys()) {
          const i0 = Math.floor(c / 1048576) - 512,
            j0 = (Math.floor(c / 1024) % 1024) - 512,
            k0 = (c % 1024) - 512;
          for (let i = i0 - n; i <= i0 + n; i++)
            for (let j = j0 - n; j <= j0 + n; j++) for (let k = k0 - n; k <= k0 + n; k++) S.add(cle3(i, j, k));
        }
        gonflees.set(cle, S);
        return S;
      },
      cases = new Map();
    for (const [a, b, R] of paires) {
      const A = F[a],
        B = F[b],
        m = R + h,
        n = Math.ceil(m / CASE),
        SB = gonfler(B, n),
        vus = new Set();
      const arrondi = (dA, dB) => Math.max(R, Math.min(dA, dB)) - Math.hypot(Math.max(R - dA, 0), Math.max(R - dB, 0)),
        demi = (CASE * Math.sqrt(3)) / 2;
      for (const c of gonfler(A, n)) {
        if (!SB.has(c)) continue;
        const bi = Math.floor(c / 1048576) - 512,
          bj = (Math.floor(c / 1024) % 1024) - 512,
          bk = (c % 1024) - 512,
          o = [(bi + 0.5) * CASE, (bj + 0.5) * CASE, (bk + 0.5) * CASE],
          oA = distance(A, o).d,
          oB = distance(B, o).d;
        if (
          oA - demi > m ||
          oB - demi > m ||
          oA + demi < -h ||
          oB + demi < -h ||
          Math.abs(arrondi(oA, oB)) > demi + 1.5 * h
        )
          continue;
        for (let i = Math.floor((bi * CASE) / h); i < Math.ceil(((bi + 1) * CASE) / h); i++)
          for (let j = Math.floor((bj * CASE) / h); j < Math.ceil(((bj + 1) * CASE) / h); j++)
            for (let k = Math.floor((bk * CASE) / h); k < Math.ceil(((bk + 1) * CASE) / h); k++) {
              const cc = ck(i, j, k);
              if (cases.has(cc) || vus.has(cc)) continue;
              vus.add(cc);
              const p = [(i + 0.5) * h, (j + 0.5) * h, (k + 0.5) * h],
                dA = distance(A, p).d;
              if (dA < -h || dA > m) continue;
              const dB = distance(B, p).d;
              if (dB >= -h && dB <= m && Math.abs(arrondi(dA, dB)) < 1.5 * h) cases.set(cc, [i, j, k]);
            }
      }
    }
    const valeurs = new Map(),
      val = (i, j, k) => {
        const c = ck(i, j, k);
        let x = valeurs.get(c);
        if (x === undefined) {
          x = champ(F, paires, [i * h, j * h, k * h]).v;
          valeurs.set(c, x);
        }
        return x;
      };
    const COINS = [
        [0, 0, 0],
        [1, 0, 0],
        [0, 1, 0],
        [1, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [0, 1, 1],
        [1, 1, 1]
      ],
      ARETES = [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7]
      ],
      sommets = [],
      ou = new Map();
    for (const [c, ijk] of cases) {
      const f = COINS.map(q => val(ijk[0] + q[0], ijk[1] + q[1], ijk[2] + q[2]));
      if (f.every(x => x < 0) || f.every(x => x >= 0)) continue;
      const s = [0, 0, 0];
      let n = 0;
      for (const [a, b] of ARETES) {
        if (f[a] < 0 === f[b] < 0) continue;
        const t = f[a] / (f[a] - f[b]);
        for (let q = 0; q < 3; q++) s[q] += (ijk[q] + COINS[a][q] + (COINS[b][q] - COINS[a][q]) * t) * h;
        n++;
      }
      ou.set(c, sommets.length);
      sommets.push([s[0] / n, s[1] / n, s[2] / n]);
    }
    const faces = [];
    for (const [i, j, k] of cases.values()) {
      const v0 = val(i, j, k);
      for (let ax = 0; ax < 3; ax++) {
        const e = [0, 0, 0],
          u = [0, 0, 0],
          w = [0, 0, 0];
        e[ax] = 1;
        u[(ax + 1) % 3] = 1;
        w[(ax + 2) % 3] = 1;
        if (v0 < 0 === val(i + e[0], j + e[1], k + e[2]) < 0) continue;
        const q = [
          [1, 1],
          [0, 1],
          [0, 0],
          [1, 0]
        ].map(([a, b]) => ou.get(ck(i - u[0] * a - w[0] * b, j - u[1] * a - w[1] * b, k - u[2] * a - w[2] * b)));
        if (!q.some(x => x === undefined)) faces.push({ q, dir: v0 < 0 ? e : [-e[0], -e[1], -e[2]] });
      }
    }
    const info = sommets.map(p0 => {
      let p = p0,
        r = champ(F, paires, p);
      for (let it = 0; it < 4 && Math.abs(r.v) > 1e-5; it++) {
        const st = Math.max(-h, Math.min(h, r.v / Math.max(1e-6, dot(r.g, r.g))));
        p = [p[0] - r.g[0] * st, p[1] - r.g[1] * st, p[2] - r.g[2] * st];
        r = champ(F, paires, p);
      }
      let mn = PORTEE,
        nb = r.n;
      for (const x of r.D.values())
        if (x.d < mn) {
          mn = x.d;
          nb = x.n;
        }
      const t = Math.max(0, Math.min(1, (mn - BORD) / FONDU)),
        u = t * t * (3 - 2 * t);
      return { p, n: nrm([0, 1, 2].map(i => nb[i] + (r.n[i] - nb[i]) * u)), D: r.D, m: mn - BORD };
    });
    const lots = new Map(),
      bat = f => rec.parts.indexOf(f.part) > 0,
      ranger = (fi, autre, poly) => {
        const part = !bat(F[fi]) && autre >= 0 && bat(F[autre]) ? F[autre].part : F[fi].part,
          cle = fi + ':' + rec.parts.indexOf(part);
        if (!lots.has(cle)) lots.set(cle, { f: F[fi], part, P: [], N: [] });
        const lot = lots.get(cle);
        for (let k = 1; k + 1 < poly.length; k++)
          for (const s of [poly[0], poly[k], poly[k + 1]]) {
            lot.P.push(s.p);
            lot.N.push(s.n);
          }
      };
    const mel = (a, b, t) => ({
        p: [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, a.p[2] + (b.p[2] - a.p[2]) * t],
        n: nrm([a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t, a.n[2] + (b.n[2] - a.n[2]) * t]),
        m: a.m + (b.m - a.m) * t,
        w: a.w.map((x, i) => x + (b.w[i] - x) * t)
      }),
      couper = (P, f) => {
        const neg = [],
          pos = [];
        P.forEach((a, i) => {
          const b = P[(i + 1) % P.length],
            fa = f(a),
            fb = f(b);
          (fa <= 0 ? neg : pos).push(a);
          if (fa <= 0 !== fb <= 0) {
            const x = mel(a, b, fa / (fa - fb));
            neg.push(x);
            pos.push(x);
          }
        });
        return [neg, pos];
      },
      proche = s => {
        let b = -1,
          bd = 1e9;
        for (const [i, x] of s.D) if (x.d < bd) ((bd = x.d), (b = i));
        return b;
      };
    for (const { q, dir } of faces)
      for (const tri of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]]
      ]) {
        let S = tri.map(x => info[x]);
        if (!S.some(s => s.m > 0)) continue;
        if (dot(vx(sub(S[1].p, S[0].p), sub(S[2].p, S[0].p)), dir) < 0) S = [S[0], S[2], S[1]];
        const own = S.map(proche);
        if (own.some(x => x < 0)) continue;
        const O = [...new Set(own)],
          T = S.map(s => ({ p: s.p, n: s.n, m: s.m, w: O.map(i => (s.D.has(i) ? s.D.get(i).d : PORTEE)) })),
          [, dehors] = couper(T, s => s.m);
        if (dehors.length < 3) continue;
        O.forEach((X, a) => {
          let P = dehors;
          for (let b = 0; b < O.length && P.length >= 3; b++) if (b !== a) P = couper(P, s => s.w[a] - s.w[b])[0];
          if (P.length >= 3) ranger(X, O.filter(Y => Y !== X && bat(F[Y])).concat(-1)[0], P);
        });
      }
    const out = [];
    for (const lot of lots.values()) {
      if (!lot.P.length) continue;
      const f = lot.f,
        o = lot.P.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(x => x / lot.P.length),
        Y = f.degrade ? nrm(f.w) : [0, 1, 0],
        X = nrm(
          Math.abs(Y[0]) < 0.9
            ? sub(
                [1, 0, 0],
                Y.map(x => x * Y[0])
              )
            : sub(
                [0, 0, 1],
                Y.map(x => x * Y[2])
              )
        ),
        Z = vx(X, Y),
        r = [Math.atan2(-Z[1], Z[2]), Math.asin(Math.max(-1, Math.min(1, Z[0]))), Math.atan2(-Y[0], X[0])],
        loc = a => [dot(X, a), dot(Y, a), dot(Z, a)],
        v = [],
        n = [];
      let L0 = 1e9,
        L1 = -1e9;
      lot.P.forEach((p, i) => {
        v.push(...loc(sub(p, o)));
        n.push(...loc(lot.N[i]));
        const L = f.haut(p);
        L0 = Math.min(L0, L);
        L1 = Math.max(L1, L);
      });
      out.push({
        partie: rec.parts.indexOf(lot.part),
        forme: { v, n },
        o: { p: o, r, c: f.couleur(L0), c2: f.couleur(L1), flat: false, jit: 0 },
        src: { partie: rec.parts.indexOf(f.part), rang: f.rang, u0: f.fraction(L0), u1: f.fraction(L1) }
      });
    }
    return out;
  };
  const gardes = new Map();
  MODELS['requin.eau.lisse'] = ctx => {
    const rec = MODELS['requin.eau'](ctx),
      sans = Object.assign({}, ctx || {});
    for (const k of ['palette', 'el', 'P']) delete sans[k];
    const cle = JSON.stringify(sans);
    if (!gardes.has(cle)) gardes.set(cle, conges(rec));
    for (const g of gardes.get(cle)) {
      const f = rec.parts[g.src.partie].b.items[g.src.rang].o,
        couleur = u => (f.c2 === undefined ? f.c : K.mix(f.c, f.c2, u));
      rec.parts[g.partie].b.add(g.forme, Object.assign({}, g.o, { c: couleur(g.src.u0), c2: couleur(g.src.u1) }));
    }
    return rec;
  };
  MODELS['requin.eau.lisse'].nom = 'Requin, type eau (essai, jonctions lissées)';
}
MODELS['requin.eau.lisse'].cel = true;
MODELS['requin.eau.lisse'].court = 'Requin lissé';
MODELS['requin.eau.lisse'].depuis = 'requin.eau';
MODELS['requin.eau.lisse'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
MODELS['requin.eau.lisse'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
})();}catch(e){PROPOS_ERR.push("modeles/lobby/requin-lisse.js"+' : '+e.message);}
try{(()=>{
MODELS['requin.six'] = ctx => {
  const n = (ctx && ctx.lvl) || 1,
    c = Object.assign({}, ctx),
    t = MODELS['requin.six'].teintes[n - 1];
  delete c.lvl;
  if (t) c.palette = typeof t === 'string' ? K.EL[t] : t;
  return MODELS['requin.eau.lisse'](c);
};
MODELS['requin.six'].nom = 'Requin, type eau (essai, 6 exemplaires lissés)';
MODELS['requin.six'].exemplaires = 6;
MODELS['requin.six'].cel = true;
MODELS['requin.six'].dessins = ['divers/requin-eau-croquis.jpg'];
MODELS['requin.six'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
MODELS['requin.six'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
MODELS['requin.six'].teintes = [
  null,
  'feu',
  'bois',
  'elec',
  { main: 0x8e5a2e, dark: 0x5b3519, deep: 0x2e1a0c, light: 0xc4925e, glow: 0xf2dcbf },
  { main: 0x8c9cab, dark: 0x4b5866, deep: 0x232b34, light: 0xc9d3dc, glow: 0xf2f5f8 }
];
})();}catch(e){PROPOS_ERR.push("modeles/lobby/requin-six.js"+' : '+e.message);}
try{(()=>{
{
  const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vSc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const vX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vN = a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const moy = L => vSc(L.reduce(vAdd, [0, 0, 0]), 1 / L.length);
  const forme = (o, T, lisse) => {
    const v = [],
      F = [];
    for (const t of T) {
      let a = t[0],
        b = t[1],
        c = t[2];
      const n = vX(vSub(b, a), vSub(c, a));
      if (Math.hypot(n[0], n[1], n[2]) < 1e-9) continue;
      if (vDot(n, t[3]) < 0) {
        const q = b;
        b = c;
        c = q;
      }
      F.push([a, b, c]);
      for (const p of [a, b, c]) v.push(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    }
    if (!lisse) return { v, n: null };
    const cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      fn = F.map(f => vX(vSub(f[1], f[0]), vSub(f[2], f[0]))),
      un = fn.map(vN),
      voisins = new Map(),
      n = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!voisins.has(k)) voisins.set(k, []);
        voisins.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of voisins.get(cle(p))) if (vDot(un[i], un[j]) > 0.5) m = vAdd(m, fn[j]);
        n.push(...vN(m));
      })
    );
    return { v, n };
  };
  const mel = (a, b, t) =>
    typeof a[0] === 'number' ? a.map((x, k) => x + (b[k] - x) * t) : a.map((p, k) => mel(p, b[k], t));
  const couper = (L, f, fermee, garde = []) => {
    const n = L.length,
      out = [];
    L.forEach((p, i) => {
      if ((!fermee && (i === 0 || i === n - 1)) || garde.includes(i)) out.push(p);
      else out.push(mel(p, L[(i + n - 1) % n], f), mel(p, L[(i + 1) % n], f));
    });
    return out;
  };
  const adoucir = (R, f, tours) => {
    let A = R;
    for (let t = 0; t < tours; t++) A = A.map(r => couper(r, f, true));
    const bout = r => {
      const c = moy(r);
      return r.map(() => c);
    };
    return couper([bout(A[0]), ...A, bout(A[A.length - 1])], f, false);
  };
  const enveloppe = (R, lisse) => {
    const C = R.map(moy),
      o = moy(C),
      T = [],
      n = R[0].length;
    for (let i = 0; i < R.length - 1; i++) {
      const m = Math.hypot(...vSub(C[i], C[i + 1])) < 1e-6 ? o : vSc(vAdd(C[i], C[i + 1]), 0.5);
      for (let k = 0; k < n; k++) {
        const a = R[i][k],
          b = R[i][(k + 1) % n],
          c = R[i + 1][(k + 1) % n],
          d = R[i + 1][k];
        T.push([a, b, c, vSub(moy([a, b, c]), m)], [a, c, d, vSub(moy([a, c, d]), m)]);
      }
    }
    for (const q of [
      [0, 1],
      [R.length - 1, R.length - 2]
    ]) {
      const A = R[q[0]],
        dir = vSub(C[q[0]], C[q[1]]);
      for (let k = 1; k < n - 1; k++) T.push([A[0], A[k], A[k + 1], dir]);
    }
    return [o, forme(o, T, lisse)];
  };
  const lame = (P, e, c, ec, N, o = {}) => {
    if (o.f) {
      const Q = couper(
        P.map((p, i) => [p[0], p[1], p[2], e[i]]),
        o.f,
        true,
        o.garde
      );
      P = Q.map(q => [q[0], q[1], q[2]]);
      e = Q.map(q => q[3]);
    }
    N = vN(N);
    const h = (p, t, s) => vAdd(p, vSc(N, (s * t) / 2)),
      T = [],
      n = P.length,
      c1 = h(c, ec, 1),
      c2 = h(c, ec, -1),
      Nm = vSc(N, -1);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a1 = h(P[i], e[i], 1),
        b1 = h(P[j], e[j], 1),
        a2 = h(P[i], e[i], -1),
        b2 = h(P[j], e[j], -1),
        dh = vSub(moy([P[i], P[j]]), c);
      T.push([c1, a1, b1, N], [c2, b2, a2, Nm], [a1, b1, b2, dh], [a1, b2, a2, dh]);
    }
    return [c, forme(c, T, o.lisse)];
  };
  const plan = (A, U, V, L) => L.map(q => vAdd(A, vAdd(vSc(U, q[0]), vSc(V, q[1]))));
  const dents = (L, n, h, dir, dec) => {
    const S = [0];
    for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(...vSub(L[i], L[i - 1])));
    const tot = S[S.length - 1],
      w = tot / (n + 0.5),
      at = s => {
        let i = 1;
        while (i < L.length - 1 && S[i] < s) i++;
        const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1);
        return vAdd(L[i - 1], vSc(vSub(L[i], L[i - 1]), t));
      },
      T = [];
    for (let k = 0; k < n; k++) {
      const s0 = (k + dec) * w,
        A = at(s0 + w * 0.06),
        B = at(s0 + w * 0.94),
        M = at(s0 + w / 2),
        dans = vN(vX([0, 1, 0], vSub(B, A))),
        C = vAdd(M, vSc(dans, 0.05)),
        D = vAdd(vAdd(M, vSc(dir, h)), vSc(dans, 0.012)),
        G = moy([A, B, C, D]);
      for (const f of [
        [A, B, D],
        [B, C, D],
        [C, A, D],
        [A, C, B]
      ])
        T.push([f[0], f[1], f[2], vSub(moy(f), G)]);
    }
    const o = moy(L);
    return [o, forme(o, T)];
  };
  const anneauY = (y, cz, rx, rz) =>
    [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
      const a = ((k + 0.5) / 8) * Math.PI * 2;
      return [rx * Math.sin(a), y, cz + rz * Math.cos(a)];
    });
  const anneauT = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [q[6], q[7], z],
    [-q[6], q[7], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  const anneauM = (z, q) => [
    [q[0], q[1], z],
    [q[2], q[3], z],
    [q[4], q[5], z],
    [-q[4], q[5], z],
    [-q[2], q[3], z],
    [-q[0], q[1], z]
  ];
  function formeOeil(verre) {
    const C0 = [
      [-0.43, 0.491, 0.02, 0.045],
      [0.439, -0.052, 0, 0.065],
      [-0.036, -0.5, 0.06, 0.07],
      [-0.148, -0.464, 0.04, 0.06],
      [-0.224, -0.397, 0.04, 0.055],
      [-0.296, -0.285, 0.04, 0.05],
      [-0.35, -0.173, 0.04, 0.05],
      [-0.395, -0.061, 0.04, 0.05],
      [-0.422, 0.074, 0.04, 0.05],
      [-0.439, 0.209, 0.04, 0.05],
      [-0.439, 0.343, 0.04, 0.05]
    ];
    const n0 = C0.length,
      sens =
        C0.reduce((t, p, i) => {
          const q = C0[(i + 1) % n0];
          return t + p[0] * q[1] - q[0] * p[1];
        }, 0) > 0
          ? 1
          : -1;
    const nIn = (a, b) => {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      return [(-dy / l) * sens, (dx / l) * sens];
    };
    const I0 = C0.map((p, i) => {
      const a = nIn(C0[(i + n0 - 1) % n0], p),
        b = nIn(p, C0[(i + 1) % n0]),
        m = [a[0] + b[0], a[1] + b[1]],
        l = Math.hypot(m[0], m[1]) || 1,
        u = [m[0] / l, m[1] / l],
        d = p[3] / Math.max(0.35, u[0] * a[0] + u[1] * a[1]);
      return [p[0] + u[0] * d, p[1] + u[1] * d, p[2]];
    });
    const mel = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t),
      coupe = L =>
        L.flatMap((p, i) => {
          if (!p[2]) return [p];
          const vers = q => {
            const m = mel(p, q, Math.min(0.4, p[2] / Math.hypot(q[0] - p[0], q[1] - p[1])));
            m[2] = p[2] / 2;
            return m;
          };
          return [vers(L[(i + L.length - 1) % L.length]), vers(L[(i + 1) % L.length])];
        });
    const O = coupe(coupe(C0)),
      I = coupe(coupe(I0)),
      n = O.length;
    const air = I.reduce(
        (t, p, i) => {
          const q = I[(i + 1) % n],
            x = p[0] * q[1] - q[0] * p[1];
          return [t[0] + x, t[1] + (p[0] + q[0]) * x, t[2] + (p[1] + q[1]) * x];
        },
        [0, 0, 0]
      ),
      c = [air[1] / (3 * air[0]), air[2] / (3 * air[0])],
      at = (L, z, t = 0) => L.map(p => [p[0] + (c[0] - p[0]) * t, p[1] + (c[1] - p[1]) * t, z]),
      pt = z => O.map(() => [c[0], c[1], z]);
    const R = verre
      ? [pt(0.028), at(I, 0.028, 0.03), at(I, 0.042, 0.03), at(I, 0.05, 0.5), pt(0.054)]
      : [
          pt(0),
          at(O, 0),
          at(O, 0.05),
          O.map((p, i) => [(p[0] + I[i][0]) / 2, (p[1] + I[i][1]) / 2, 0.09]),
          at(I, 0.065),
          at(I, 0.025),
          at(I, 0.032, 0.5),
          pt(0.036)
        ];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    let F = [];
    for (let r = 0; r + 1 < R.length; r++)
      for (let k = 0; k < n; k++) {
        const a = R[r][k],
          b = R[r][(k + 1) % n],
          d = R[r + 1][(k + 1) % n],
          e = R[r + 1][k];
        F.push([a, b, d], [a, d, e]);
      }
    F = F.filter(t => Math.hypot(...cr(sub(t[1], t[0]), sub(t[2], t[0]))) > 1e-10);
    if (F.reduce((t, f) => t + dt(f[0], cr(f[1], f[2])), 0) < 0) F = F.map(f => [f[0], f[2], f[1]]);
    const fn = F.map(f => cr(sub(f[1], f[0]), sub(f[2], f[0]))),
      un = fn.map(q => {
        const l = Math.hypot(...q) || 1;
        return [q[0] / l, q[1] / l, q[2] / l];
      }),
      cle = p => p.map(x => Math.round(x * 1e4)).join(','),
      vois = new Map(),
      v = [],
      nn = [];
    F.forEach((f, i) =>
      f.forEach(p => {
        const k = cle(p);
        if (!vois.has(k)) vois.set(k, []);
        vois.get(k).push(i);
      })
    );
    F.forEach((f, i) =>
      f.forEach(p => {
        let m = [0, 0, 0];
        for (const j of vois.get(cle(p)))
          if (dt(un[i], un[j]) > 0.5) m = [m[0] + fn[j][0], m[1] + fn[j][1], m[2] + fn[j][2]];
        const l = Math.hypot(...m) || 1;
        v.push(p[0], p[1], p[2]);
        nn.push(m[0] / l, m[1] / l, m[2] / l);
      })
    );
    return { v, n: nn };
  }
  const dansRepere = (f, X, Y, Z, s) => {
    const v = [],
      n = [],
      ordre = vDot(vX(X, Y), Z) < 0 ? [0, 2, 1] : [0, 1, 2],
      vers = (p, t) => vAdd(vAdd(vSc(X, p[0] * t), vSc(Y, p[1] * t)), vSc(Z, p[2] * t));
    for (let i = 0; i < f.v.length; i += 9)
      for (const k of ordre) {
        const j = i + k * 3;
        v.push(...vers([f.v[j], f.v[j + 1], f.v[j + 2]], s));
        n.push(...vers([f.n[j], f.n[j + 1], f.n[j + 2]], 1));
      }
    return { v, n };
  };
  const poser = (b, af, o) => b.add(af[1], Object.assign({ p: af[0] }, o));

  MODELS['requin.eau'] = ctx => {
    const P = ctx.palette || K.EL[ctx.el] || K.EL.eau,
      PAL = K.PAL,
      B = K.make(77),
      NG = K.make(78),
      ND = K.make(79);
    const peau = K.mix(P.main, P.dark, 0.22),
      dos = K.mix(P.main, P.dark, 0.55),
      ventre = K.mix(P.light, P.glow, 0.35),
      nageoire = K.mix(P.dark, P.main, 0.45);

    const corps = [
      anneauY(0.26, -0.16, 0.12, 0.11),
      anneauY(0.55, -0.14, 0.22, 0.2),
      anneauY(0.88, -0.1, 0.32, 0.29),
      anneauY(1.18, -0.06, 0.38, 0.34),
      anneauY(1.42, -0.06, 0.3, 0.28)
    ];
    const doux = { flat: false, jit: 0 };
    poser(
      B,
      enveloppe(adoucir(corps, 0.25, 1), true),
      Object.assign({ c: K.mix(P.dark, P.main, 0.5), c2: peau }, doux)
    );
    poser(
      B,
      enveloppe(
        adoucir(
          [
            [0.34, -0.15, 0.13, 0.12],
            [0.55, -0.14, 0.2, 0.2],
            [0.88, -0.1, 0.29, 0.29],
            [1.12, -0.07, 0.3, 0.32]
          ].map(q => anneauY(q[0], q[1] + q[3] * 0.34, q[2] * 0.62, q[3] * 0.72)),
          0.25,
          1
        ),
        true
      ),
      Object.assign({ c: P.light, c2: ventre }, doux)
    );

    const tete = [
      anneauT(-0.52, [0.12, 1.74, 0.26, 1.58, 0.27, 1.32, 0.16, 1.16]),
      anneauT(-0.25, [0.18, 1.92, 0.42, 1.74, 0.42, 1.36, 0.26, 1.18]),
      anneauT(0.2, [0.19, 1.98, 0.45, 1.78, 0.44, 1.48, 0.38, 1.42]),
      anneauT(0.58, [0.18, 1.93, 0.44, 1.78, 0.43, 1.47, 0.38, 1.42]),
      anneauT(0.8, [0.1, 1.84, 0.19, 1.78, 0.22, 1.46, 0.22, 1.42])
    ];
    poser(B, enveloppe(adoucir(tete, 0.22, 2), true), Object.assign({ c: peau, c2: dos }, doux));
    poser(
      B,
      enveloppe(
        adoucir(
          [
            anneauM(-0.02, [0.4, 1.3, 0.33, 1.19, 0.14, 1.1]),
            anneauM(0.55, [0.41, 1.27, 0.32, 1.12, 0.12, 1.01]),
            anneauM(0.79, [0.22, 1.27, 0.18, 1.14, 0.07, 1.07])
          ],
          0.2,
          2
        ),
        true
      ),
      Object.assign({ c: P.light, c2: ventre }, doux)
    );
    const fond = (z, w) => [
      [w, 1.45, z],
      [w, 1.26, z],
      [-w, 1.26, z],
      [-w, 1.45, z]
    ];
    poser(B, enveloppe([fond(-0.02, 0.35), fond(0.56, 0.355), fond(0.75, 0.2)]), {
      c: K.mix(PAL.clothD, P.deep, 0.45),
      jit: 0.02
    });
    const gueule = (y0, y1, xc) => [
      [-0.36, y0, 0.16],
      [-0.365, y1, 0.56],
      [-xc, y1, 0.765],
      [xc, y1, 0.765],
      [0.365, y1, 0.56],
      [0.36, y0, 0.16]
    ];
    poser(B, dents(gueule(1.4, 1.42, 0.2), 15, 0.15, [0, -1, 0], 0), {
      c: PAL.white,
      jit: 0.02
    });
    poser(B, dents(gueule(1.28, 1.26, 0.19), 15, 0.14, [0, 1, 0], 0.5), {
      c: PAL.white,
      jit: 0.02
    });

    poser(
      B,
      lame(
        [
          [0, 1.9, 0.34],
          [0, 2.12, 0.2],
          [0, 2.32, 0.02],
          [0, 2.46, -0.2],
          [0, 2.22, -0.12],
          [0, 2.04, -0.1],
          [0, 1.92, -0.2]
        ],
        [0.12, 0.07, 0.03, 0, 0.02, 0.05, 0.12],
        [0, 2.02, 0.06],
        0.13,
        [1, 0, 0],
        { f: 0.25, garde: [3], lisse: true }
      ),
      Object.assign({ c: dos, c2: K.mix(P.dark, P.light, 0.35) }, doux)
    );
    poser(
      B,
      lame(
        [
          [0, 1.76, -0.4],
          [0, 1.92, -0.62],
          [0, 2.08, -0.92],
          [0, 1.86, -0.8],
          [0, 1.66, -0.7],
          [0, 1.5, -0.62],
          [0, 1.4, -0.48]
        ],
        [0.11, 0.06, 0, 0.02, 0.04, 0.06, 0.11],
        [0, 1.66, -0.56],
        0.12,
        [1, 0, 0],
        { f: 0.25, garde: [2], lisse: true }
      ),
      Object.assign({ c: nageoire, c2: K.mix(P.dark, P.light, 0.3) }, doux)
    );

    B.sym(cote => {
      const H = tete,
        i1 = cote > 0 ? 1 : 6,
        i2 = cote > 0 ? 2 : 5,
        coin = [H[3][i1], H[3][i2], H[4][i2], H[4][i1]],
        E0 = moy(coin);
      let N = vN(vX(vSub(coin[1], coin[0]), vSub(coin[3], coin[0])));
      if (vDot(N, [E0[0], 0, E0[2] - 0.2]) < 0) N = vSc(N, -1);
      const haut = vN(vSub([0, 1, 0], vSc(N, N[1]))),
        cotes = vN(vX(haut, N)),
        museau = cotes[0] * cote > 0 ? vSc(cotes, -1) : cotes,
        taille = 0.34,
        A = vAdd(E0, vSc(N, 0.003));
      poser(B, [A, dansRepere(formeOeil(false), museau, haut, N, taille)], { c: 0x3a4249, flat: false, jit: 0 });
      poser(B, [A, dansRepere(formeOeil(true), museau, haut, N, taille)], {
        c: 0xffffff,
        ch: 'g',
        flat: false,
        jit: 0
      });

      const ry = cote * 0.028;
      B.add(K.box(0.03, 0.026, 0.52), {
        p: [cote * 0.442, 1.625, 0.17],
        r: [0.07, ry, 0],
        c: P.deep,
        jit: 0
      });
      for (let k = 0; k < 5; k++) {
        const z = -0.03 + k * 0.1;
        B.add(K.box(0.024, 0.12, 0.024), {
          p: [cote * (0.444 + z * 0.028), 1.625 - (z - 0.17) * 0.07, z],
          r: [0.07, ry, cote * 0.14],
          c: K.mix(PAL.bone, P.glow, 0.4),
          jit: 0
        });
      }

      poser(
        B,
        lame(
          [
            [cote * 0.03, 0.44, -0.15],
            [cote * 0.2, 0.36, -0.12],
            [cote * 0.42, 0.14, -0.08],
            [cote * 0.57, 0.0, -0.04],
            [cote * 0.34, 0.1, -0.08],
            [cote * 0.16, 0.16, -0.12],
            [0, 0.2, -0.15]
          ],
          [0.12, 0.1, 0.05, 0, 0.03, 0.06, 0.1],
          [cote * 0.2, 0.24, -0.12],
          0.14,
          [0, 0.12, 1],
          { f: 0.25, garde: [3], lisse: true }
        ),
        Object.assign({ c: K.mix(P.deep, P.dark, 0.6), c2: nageoire }, doux)
      );
      const dP = vN([cote * 0.7, -0.55, -0.45]),
        vP = vN(vSub([0, 1, 0], vSc(dP, dP[1]))),
        AP = [cote * 0.19, 0.56, -0.08];
      poser(
        B,
        lame(
          plan(AP, dP, vP, [
            [0, 0.07],
            [0.2, 0.04],
            [0.3, -0.01],
            [0.14, -0.05],
            [0, -0.07]
          ]),
          [0.06, 0.03, 0, 0.02, 0.06],
          plan(AP, dP, vP, [[0.1, 0]])[0],
          0.06,
          vX(dP, vP),
          { f: 0.25, garde: [2], lisse: true }
        ),
        Object.assign({ c: nageoire }, doux)
      );
    });

    const pecto = (b, cote) => {
      const d = vN([cote * 0.8, -0.16, -0.58]),
        v = vN(vSub([0, 1, 0], vSc(d, d[1]))),
        A = [cote * 0.34, 1.13, -0.04];
      poser(
        b,
        lame(
          plan(A, d, v, [
            [0, 0.17],
            [0.4, 0.13],
            [0.75, 0.08],
            [1.0, 0.02],
            [0.7, -0.04],
            [0.42, -0.1],
            [0.15, -0.15],
            [0, -0.16]
          ]),
          [0.1, 0.07, 0.04, 0, 0.02, 0.04, 0.07, 0.1],
          plan(A, d, v, [[0.3, 0]])[0],
          0.11,
          vX(d, v),
          { f: 0.25, garde: [3], lisse: true }
        ),
        { c: K.mix(P.deep, P.dark, 0.5), c2: K.mix(P.main, P.light, 0.3), flat: false, jit: 0 }
      );
    };
    pecto(NG, 1);
    pecto(ND, -1);

    const flaque = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => {
      const a = (k / 11) * Math.PI * 2,
        r = 0.62 * (1 + 0.16 * Math.sin(k * 2.7) + 0.08 * Math.cos(k * 5.1));
      return [Math.sin(a) * r * 1.15, -0.08 + Math.cos(a) * r];
    });
    B.add(K.prism(couper(flaque, 0.25, true), 0.012), { c: K.mix(K.EL.eau.main, K.EL.eau.light, 0.45), jit: 0.02 });
    for (const q of [
      [0.66, 0.3, 0.2, 0.3],
      [-0.6, 0.52, 0.28, 0.26],
      [0.98, 0.8, -0.66, 0.22]
    ])
      SH.drop(B, { p: [q[0], q[1], q[2]], s: q[3] });

    return {
      parts: [
        { name: 'corps', b: B },
        {
          name: 'nageoireG',
          b: NG,
          parent: 'corps',
          pivot: [0.34, 1.13, -0.04],
          anim: [{ k: 'rot', axis: 'z', amp: 0.12, sp: 2.4 }]
        },
        {
          name: 'nageoireD',
          b: ND,
          parent: 'corps',
          pivot: [-0.34, 1.13, -0.04],
          anim: [{ k: 'rot', axis: 'z', amp: -0.12, sp: 2.4 }]
        }
      ],
      bake: { ground: 0.18, groundH: 0.45 },
      scale: 1
    };
  };
  MODELS['requin.eau'].nom = 'Requin, type eau (essai)';
  MODELS['requin.eau'].court = 'Requin';
  MODELS['requin.eau'].origine = { de: 'main', dessin: 'divers/requin-eau-croquis.jpg' };
  MODELS['requin.eau'].categorie = 'Créatures'; // sa catégorie dans l'Atelier (LISEZMOI § 2)
}
})();}catch(e){PROPOS_ERR.push("modeles/lobby/requin.js"+' : '+e.message);}
const PROPOS=Object.keys(MODELS).filter(k=>MODELS[k]!==MODELS_JEU[k]);
(window.LOTS=window.LOTS||{})["index.html"]={MODELS,MODELS_JEU,PROPOS,PROPOS_ERR,CAT:{"jeu":"lobby","titre":"Île céleste","groupes":[{"nom":"Bâtiments du village","items":[{"k":"vil.hall","id":"vil.hall","n":"Cathédrale (Hall des héros)","t":"bat","r":10.6,"info":"Emprise 10,6 m · on y entre · plus haute que les autres"},{"k":"vil.armes","id":"vil.armes","n":"Arsenal (salle d’armes)","t":"bat","r":8.7,"info":"Emprise 8,7 m · on y entre"},{"k":"vil.musee","id":"vil.musee","n":"Musée","t":"bat","r":9.4,"info":"Emprise 9,4 m · on y entre"},{"k":"vil.maison","id":"vil.maison","n":"Maison","t":"bat","r":8.2,"info":"Emprise 8,2 m · on y entre"},{"k":"vil.taverne","id":"vil.taverne","n":"Taverne","t":"bat","r":8.5,"info":"Emprise 8,5 m · on y entre"},{"k":"vil.marchand","id":"vil.marchand","n":"Marchand","t":"bat","r":8.4,"info":"Emprise 8,4 m · on y entre"},{"k":"vil.mine","id":"vil.mine","n":"Mine d’étoiles","t":"bat","r":8.5,"info":"Emprise 8,5 m · on y entre"},{"k":"vil.elem","id":"vil.elem","n":"Hall des éléments","t":"bat","r":8.5,"info":"Emprise 8,5 m · on y entre"},{"k":"vil.fontaine","id":"vil.fontaine","n":"Fontaine","t":"std","r":2.4,"info":"Emprise 2,4 m"},{"k":"lob.astre","id":"lob.astre","n":"Astrolabe","t":"std","r":3.7,"info":"Emprise 3,7 m"},{"k":"vil.dessous","id":"vil.dessous","n":"Dessous de l’île (la roche)","t":"std","sol":0,"info":"Sous l’île flottante","ref":0}]},{"nom":"Héros","items":[{"k":"hero.braise","id":"hero.braise","n":"Braise (mage de feu)","t":"hero","el0":"feu","az":205,"info":"Regarde vers −Z · feu d’origine"},{"k":"hero.roc","id":"hero.roc","n":"Roc (tank)","t":"hero","el0":"terre","az":205,"info":"Regarde vers −Z · terre d’origine"},{"k":"hero.sylve","id":"hero.sylve","n":"Sylve","t":"hero","el0":"bois","az":205,"info":"Regarde vers −Z · bois d’origine"},{"k":"hero.volt","id":"hero.volt","n":"Volt","t":"hero","el0":"elec","az":205,"info":"Regarde vers −Z · élec d’origine"},{"k":"hero.ondine","id":"hero.ondine","n":"Ondine","t":"hero","el0":"eau","az":205,"info":"Regarde vers −Z · eau d’origine"},{"k":"hero.zephyr","id":"hero.zephyr","n":"Zéphyr","t":"hero","el0":"vent","az":205,"info":"Regarde vers −Z · vent d’origine"}]},{"nom":"Armes","items":[{"k":"vm.pistolet","id":"vm.pistolet","n":"Pistolet","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.assaut","id":"vm.assaut","n":"Fusil d’assaut","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.sniper","id":"vm.sniper","n":"Fusil de précision","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.fusil","id":"vm.fusil","n":"Fusil","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pompe","id":"vm.pompe","n":"Fusil à pompe","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.lance","id":"vm.lance","n":"Lance-flammes","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pelle","id":"vm.pelle","n":"Pelle","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.marteau","id":"vm.marteau","n":"Marteau","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.masse","id":"vm.masse","n":"Masse","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.leurre","id":"vm.leurre","n":"Leurre","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.radio","id":"vm.radio","n":"Radio (frappe aérienne)","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.grappin","id":"vm.grappin","n":"Grappin","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0}]},{"nom":"Décors et nature","items":[{"k":"nat.pin1","id":"nat.pin1","n":"Pin 1","t":"std"},{"k":"nat.pin2","id":"nat.pin2","n":"Pin 2","t":"std"},{"k":"nat.pin3","id":"nat.pin3","n":"Pin 3","t":"std"},{"k":"nat.arbre1","id":"nat.arbre1","n":"Arbre 1","t":"std"},{"k":"nat.arbre2","id":"nat.arbre2","n":"Arbre 2","t":"std"},{"k":"nat.arbre3","id":"nat.arbre3","n":"Arbre 3","t":"std"},{"k":"nat.palmier","id":"nat.palmier","n":"Palmier","t":"std"},{"k":"nat.buisson1","id":"nat.buisson1","n":"Buisson 1","t":"std"},{"k":"nat.buisson2","id":"nat.buisson2","n":"Buisson 2","t":"std"},{"k":"nat.fleur1","id":"nat.fleur1","n":"Fleur 1","t":"std"},{"k":"nat.fleur2","id":"nat.fleur2","n":"Fleur 2","t":"std"},{"k":"nat.fleur3","id":"nat.fleur3","n":"Fleur 3","t":"std"},{"k":"nat.rocher1","id":"nat.rocher1","n":"Rocher 1","t":"std"},{"k":"nat.rocher2","id":"nat.rocher2","n":"Rocher 2","t":"std"},{"k":"nat.rocher3","id":"nat.rocher3","n":"Rocher 3","t":"std"},{"k":"nat.champi","id":"nat.champi","n":"Champignons","t":"std"},{"k":"nat.nuage1","id":"nat.nuage1","n":"Nuage 1","t":"std","sol":0},{"k":"nat.nuage2","id":"nat.nuage2","n":"Nuage 2","t":"std","sol":0},{"k":"set.portail","id":"set.portail","n":"Portail","t":"std"},{"k":"set.etal","id":"set.etal","n":"Étal","t":"std"},{"k":"set.marchand","id":"set.marchand","n":"Marchand (étal avec personnage)","t":"std"},{"k":"set.lanterne","id":"set.lanterne","n":"Lanterne","t":"std"},{"k":"set.statue","id":"set.statue","n":"Statue","t":"std"},{"k":"set.colonne","id":"set.colonne","n":"Colonne","t":"std"},{"k":"set.arche","id":"set.arche","n":"Arche","t":"std"},{"k":"set.caisses","id":"set.caisses","n":"Caisses","t":"std"},{"k":"set.barriere","id":"set.barriere","n":"Barrière","t":"std"},{"k":"lob.banniere","id":"lob.banniere","n":"Bannière","t":"el"},{"k":"lob.ilot","id":"lob.ilot","n":"Îlot à la dérive","t":"std","sol":0,"ref":0,"sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}]},{"k":"lob.sceau","id":"lob.sceau","n":"Sceau du portail fermé (chaînes)","t":"std","sol":0},{"k":"pay.cel.arbre","id":"pay.cel.arbre","n":"Arbre céleste (cerisier)","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}]},{"k":"pay.cel.roc","id":"pay.cel.roc","n":"Roc céleste","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}]},{"k":"pay.cel.sol","id":"pay.cel.sol","n":"Sol céleste","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}]},{"k":"pay.cel.grotte","id":"pay.cel.grotte","n":"Grotte céleste","t":"std"},{"k":"pay.cel.monument","id":"pay.cel.monument","n":"Monument céleste","t":"std","ref":0},{"k":"pay.cel.flot","id":"pay.cel.flot","n":"Îlot flottant (décor)","t":"std","sol":0,"sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"]]}]}]},{"nom":"Habitants","items":[{"k":"pnj.villageois","id":"pnj.villageois","n":"Villageois","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}],"az":205},{"k":"pnj.animal","id":"pnj.animal","n":"Animal","t":"std","az":205},{"k":"pnj.guide","id":"pnj.guide","n":"Guide","t":"std","az":205}]},{"nom":"Expositions et accessoires","items":[{"k":"hall.voile","id":"hall.voile","n":"Cathédrale : statue sous son voile","t":"std"},{"k":"arm.housse","id":"arm.housse","n":"Arsenal : housse d’arme","t":"std"},{"k":"arm.expo","id":"arm.expo","n":"Arsenal : arme exposée","t":"el","sel":[{"id":"a","nom":"Arme","vals":[["pistolet","Pistolet"],["assaut","Fusil d’assaut"],["sniper","Fusil de précision"],["fusil","Fusil"],["pompe","Fusil à pompe"],["lance","Lance-flammes"],["pelle","Pelle"],["marteau","Marteau"]]}],"ref":0},{"k":"mus.pieces","id":"mus.pieces","n":"Musée : pièces exposées","t":"std"},{"k":"mar.articles","id":"mar.articles","n":"Marchand : marchandises","t":"std"},{"k":"tav.trophees","id":"tav.trophees","n":"Taverne : trophées du manteau","t":"std","ctx":{"t":[1,1,1,1]}},{"k":"mine.charge","id":"mine.charge","n":"Mine : wagonnet","t":"std","sel":[{"id":"n","nom":"Remplissage","vals":[["6","Plein"],["3","À moitié"],["1","Presque vide"]]}],"ref":0},{"k":"elem.autels","id":"elem.autels","n":"Hall des éléments : autels","t":"std","ctx":{"ma":5}},{"k":"lob.butin","id":"lob.butin","n":"Butin (trophée du musée)","t":"std","sel":[{"id":"kind","nom":"Trophée","vals":[["feu","Feu"],["eau","Eau"],["bois","Bois"],["terre","Terre"],["elec","Elec"],["vent","Vent"],["relique","Relique"],["couronne","Couronne"],["sceau","Sceau"]]}],"ref":0}]}]}};
})();
