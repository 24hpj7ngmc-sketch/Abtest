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
const {PAL}=K;
MODELS['enemy.b']=ctx=>{const P=ctx.P,body=K.make(11),arms=K.make(12);
  body.sym(sd=>{body.add(K.cyl(.17,.2,.5,6),{p:[sd*.3,.3,0],c:P.dark});
    body.add(K.box(.36,.2,.62,.8,.75),{p:[sd*.32,.1,.14],c:P.deep});
    for(const k of[-1,0,1])body.add(K.cone(.05,.16,4),{p:[sd*.32+k*.11,.07,.47],r:[1.45,0,0],c:PAL.bone,jit:0});});
  body.add(K.ico(.66,1),{p:[0,.98,0],s:[1,1.08,.92],c:P.dark,c2:P.main,ao:.15});
  body.add(K.sph(.46,7,5),{p:[0,.9,.3],s:[1,1.05,.6],c:P.light,flat:false,jit:0});
  body.add(K.tube(K.curve([[0,.75,-.5],[0,.6,-.9],[0,.85,-1.15],[0,1.2,-1.1]],6),[.12,.1,.08,.06,.04,.03,0],5),{c:P.dark});
  for(let i=0;i<3;i++)body.add(K.cone(.1,.26,4),{p:[0,1.05+i*.26,-.55+i*.07],r:[-1.1,0,0],c:P.deep});   // crête dorsale
  body.add(K.ico(.58,1),{p:[0,1.78,.06],s:[1.06,.92,.98],c:P.main,c2:P.light});
  body.sym(sd=>{SH.eye(body,{p:[sd*.24,1.86,.5],r:.17,rot:[-.05,sd*.22,0]});
    body.add(K.box(.3,.07,.12),{p:[sd*.25,2.07,.52],r:[.2,sd*.15,-sd*.42],c:P.deep});                               // sourcil froncé
    body.add(K.prism([[0,0],[.34,.1],[.08,.3]],.05),{p:[sd*.52,1.74,.02],r:[Math.PI/2,sd>0?0:Math.PI,sd*.5],c:P.main,c2:P.dark}); // oreille pointue
    body.add(K.tube(K.curve([[sd*.3,2.18,.02],[sd*.5,2.42,-.02],[sd*.56,2.68,.06],[sd*.44,2.86,.16]],5),[.11,.095,.075,.05,.028,0],5),{c:PAL.boneD,c2:PAL.bone});});
  body.add(K.box(.44,.16,.2,.82,1),{p:[0,1.54,.5],r:[.15,0,0],c:P.deep});                                             // bouche
  body.sym(sd=>body.add(K.cone(.05,.14,4),{p:[sd*.13,1.56,.6],r:[Math.PI,0,0],c:PAL.white,jit:0}));                    // deux crocs
  SH.motif(body,ctx.el,{p:[0,2.26,-.06],s:.8});                                                                       // la marque de son élément, sur le crâne
  arms.sym(sd=>{arms.add(K.tube([[sd*.6,1.3,.02],[sd*.86,1.0,.08],[sd*.92,.68,.2]],[.13,.11,.1],5),{c:P.main,c2:P.dark});
    arms.add(K.ico(.2,0),{p:[sd*.93,.56,.24],c:P.deep});
    for(const k of[-1,0,1])arms.add(K.cone(.045,.17,4),{p:[sd*.93+k*.09,.44,.36],r:[2.2,0,0],c:PAL.bone,jit:0});});
  return{parts:[{name:'body',b:body},{name:'arms',b:arms,parent:'body',pivot:[0,1.3,0],anim:[{k:'rot',axis:'x',amp:.45,sp:7}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:.86,barY:2.75,r:.8};};
}
{
const {PAL}=K,PI=Math.PI;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};
const mid=q=>{const c=[0,0,0];for(const p of q)for(let a=0;a<3;a++)c[a]+=p[a]/q.length;return c;};
const aim=d=>{d=unit(d);return[Math.atan2(d[2],d[1]),0,-Math.asin(d[0])];};          // rotation qui couche l'axe +Y d'une forme sur la direction d
const facet=(b,q,ref,o)=>{let n=crs(sub(q[1],q[0]),sub(q[2],q[0]));if(Math.hypot(n[0],n[1],n[2])<1e-9&&q.length>3)n=crs(sub(q[2],q[0]),sub(q[3],q[0]));
  b.add(K.face(dot(n,sub(mid(q),ref))<0?[q[0]].concat(q.slice(1).reverse()):q),o);};
const skin=(b,R,o,cl,ref)=>{for(let i=0;i<R.length-1;i++){const A=R[i],B=R[i+1],n=A.length,rf=ref||mid(A.concat(B));
  for(let k=0;k<(cl?n:n-1);k++){const k1=(k+1)%n,q=[A[k],A[k1],B[k1],B[k]],c=mid(q);facet(b,c[0]>1e-6?[q[1],q[2],q[3],q[0]]:q,rf,typeof o==='function'?o(i,k,c):o);}}};
const fan=(b,R,tip,o,cl,ref)=>{const n=R.length,rf=ref||mid(R);for(let k=0;k<(cl?n:n-1);k++){const q=[R[k],R[(k+1)%n],tip];facet(b,q,rf,typeof o==="function"?o(0,k,mid(q)):o);}};
const spike=(b,p,d,r,h,seg,o)=>{d=unit(d);b.add(K.cone(r,h,seg),Object.assign({p:[p[0]+d[0]*h/2,p[1]+d[1]*h/2,p[2]+d[2]*h/2],r:aim(d)},o));};
const at=(R,u,v)=>{const m=R.length-1,n=R[0].length-1,fu=Math.min(m-1e-6,Math.max(0,u)*m),fv=Math.min(n-1e-6,Math.max(0,(v+1)/2)*n),i=Math.floor(fu),k=Math.floor(fv);
  return lerp(lerp(R[i][k],R[i][k+1],fv-k),lerp(R[i+1][k],R[i+1][k+1],fv-k),fu-i);};
const ma=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];                              // a + k·b
const nrm=(R,u,v)=>{const e=.03,p=at(R,u,v);let n=crs(sub(at(R,u+e,v),at(R,u-e,v)),sub(at(R,u,v+e),at(R,u,v-e)));if(dot(n,[p[0],p[1]-.5,0])<0)n=[-n[0],-n[1],-n[2]];return unit(n);};

const ribbon=(b,p,q,w,up,o,dia)=>{const s=unit(crs(sub(q,p),up)),m=mid([p,q]),L=x=>ma(x,up,.015);
  facet(b,dia?[L(p),L(ma(m,s,w/2)),L(q),L(ma(m,s,-w/2))]:[L(ma(p,s,-w/2)),L(ma(q,s,-w/2)),L(ma(q,s,w/2)),L(ma(p,s,w/2))],ma(m,up,-1),o);};
const seam=(b,R,i0,k0,i1,k1,w,o,dia)=>ribbon(b,R[i0][k0],R[i1][k1],w,nrm(R,(i0+i1)/2/(R.length-1),(k0+k1)/(R[0].length-1)-1),o,dia);
const leafAt=(b,p,d,up,L,W,o)=>{d=unit(d);const s=unit(crs(d,up)),m=ma(ma(p,d,L*.42),up,L*.14);b.add(K.face([p,ma(m,s,W),ma(p,d,L),ma(m,s,-W)],{dbl:true}),o);};
const flamelet=(b,p,s,P)=>b.group({p,s},b=>{b.add(K.cone(.1,.44,4),{p:[0,.2,0],c:P.main,c2:P.glow,ch:'g',jit:0}).add(K.cone(.07,.27,4),{p:[.09,.11,.03],r:[.1,.6,-.3],c:P.dark,c2:P.light,ch:'g',jit:0});});
const shard=(b,p,d,r,h,o)=>b.add(K.lathe([[r*.8,0],[r,h*.6],[0,h]],5),Object.assign({p,r:aim(d)},o));

const arch=(z,w,y0,h)=>{const r=[];for(let i=0;i<7;i++){const a=-PI/2+i*PI/6,s=Math.sin(a),c=Math.max(0,Math.cos(a));r.push([w*Math.sign(s)*Math.pow(Math.abs(s),.8),y0+h*Math.pow(c,.8),z]);}return r;};
const tankDeco={
  feu:(b,P,S)=>{const g={c:K.mix(PAL.lava,P.glow,.7),ch:'g',jit:0};                                                        // croûte de lave : fissures lumineuses, flammes
    [[S.B,1,1,1,2],[S.B,1,2,1,3],[S.B,1,3,1,4],[S.B,1,4,1,5],[S.B,0,2,1,2],[S.B,1,4,2,4],[S.B,1,1,2,1],[S.B,0,5,1,5],[S.B,1,2,2,3],[S.A,1,2,1,3],[S.A,1,3,1,4],[S.A,1,3,2,3],[S.A,0,1,1,2],[S.C,1,2,1,3],[S.C,1,3,1,4],[S.C,0,2,1,2],[S.C,0,4,1,4],[S.C,1,5,2,5]]
      .forEach(q=>seam(b,q[0],q[1],q[2],q[3],q[4],.075,g,true));
    SH.flame(b,{p:ma(at(S.B,.5,0),[0,1,0],-.03),s:1.05});flamelet(b,at(S.A,.6,0),.8,P);flamelet(b,at(S.C,.45,0),.85,P);},
  eau:(b,P,S)=>{const rib={c:P.light,jit:.03};                                                                             // coquille côtelée, voile dorsale, nageoires
    for(const k of[1,2,4,5]){seam(b,S.B,0,k,1,k,.05,rib);seam(b,S.B,1,k,2,k,.05,rib);}
    for(const k of[2,3,4]){seam(b,S.A,1,k,2,k,.045,rib);seam(b,S.C,0,k,1,k,.045,rib);}
    const R=[0,.34,.68,1].map(u=>ma(at(S.B,u,0),[0,1,0],-.05)),T=[.3,.58,.5,.28].map((h,j)=>ma(R[j],[0,h,-.2],1));
    for(let j=0;j<3;j++)b.add(K.face([R[j],R[j+1],T[j+1],ma(mid([T[j],T[j+1]]),[0,1,0],-.12),T[j]],{dbl:true}),{c:j%2?P.glow:P.light,jit:.03});
    b.sym(sd=>{const r=[.45,.72,1].map(u=>at(S.B,u,sd*.72)),t=[[sd*.4,.22,-.25],[sd*.62,.14,-.38],[sd*.3,0,-.32]].map((d,j)=>ma(r[j],d,1));
      for(let j=0;j<2;j++)b.add(K.face([r[j],r[j+1],t[j+1],t[j]],{dbl:true}),{c:j?P.light:P.glow,jit:.03});});
    b.add(K.face([[0,.52,-1.2],[0,.92,-1.5],[0,.47,-1.38],[0,.14,-1.47]],{dbl:true}),{c:P.light});                         // nageoire de queue
    SH.drop(b,{p:at(S.A,.62,0),s:.8});},
  bois:(b,P,S)=>{const bk={c:PAL.bark,jit:.06};                                                                            // écorce, crête de feuilles, ronce
    for(const k of[1,2,4,5]){seam(b,S.B,0,k,1,k,.07,bk);seam(b,S.B,1,k,2,k,.07,bk);}
    SH.leaf(b,{p:at(S.A,.6,0),s:.9});
    [[S.B,.08,.5],[S.B,.4,.62],[S.B,.72,.56],[S.B,1,.44],[S.C,.5,.34]].forEach((q,j)=>{const sd=j%2?1:-1;leafAt(b,ma(at(q[0],q[1],0),[0,1,0],-.06),[sd*.22,1,-.35],[sd,0,0],q[2],q[2]*.36,{c:j%2?P.light:P.glow,jit:.03});});
    const V=K.curve([at(S.A,.55,-.75),at(S.B,.15,-.5),at(S.B,.55,.3),at(S.B,.95,.55),at(S.C,.6,.75)].map(p=>ma(p,[0,1,0],.03)),6);
    b.add(K.tube(V,.045,3),{c:PAL.bark});[1,2,4,5].forEach(j=>spike(b,V[j],[V[j][0]*.5,1,j%2?.4:-.4],.04,.17,3,{c:PAL.bone,jit:0}));},
  terre:(b,P,S)=>{const cr={c:P.main,c2:P.glow,jit:.08};                                                                   // dalles de roche, cristaux d'ambre
    SH.crystal(b,{p:ma(at(S.B,.5,0),[0,1,0],-.03),s:1.2});
    [[S.A,.6,-.35,.5],[S.B,.2,.5,.42],[S.B,.85,-.45,.46],[S.C,.5,.2,.4]].forEach(q=>{const n=nrm(q[0],q[1],q[2]);shard(b,at(q[0],q[1],q[2]),[n[0],n[1]+.5,n[2]],.09,q[3],cr);});
    [[S.A,.75,.55,.2,3],[S.B,.5,-.78,.22,5],[S.B,.75,.8,.19,7],[S.C,.35,-.6,.2,9]].forEach(q=>b.add(K.rock(q[3],q[4],0,.3),{p:at(q[0],q[1],q[2]),s:[1.2,.7,1.2],c:q[4]%4===1?PAL.stone:PAL.stoneL,jit:.08}));},
  elec:(b,P,S)=>{                                                                                                          // plaques rivetées, bobines de cuivre, éclair
    for(const q of[[S.A,.6,-.5],[S.A,.6,.5],[S.B,.12,-.72],[S.B,.12,-.25],[S.B,.12,.25],[S.B,.12,.72],[S.B,.88,-.72],[S.B,.88,-.25],[S.B,.88,.25],[S.B,.88,.72]])b.add(K.tet(.06),{p:at(q[0],q[1],q[2]),c:PAL.steel,jit:0});
    SH.bolt(b,{p:at(S.B,.5,0),s:1.15});
    b.sym(sd=>{const p=at(S.B,.5,sd*.55),n=nrm(S.B,.5,sd*.55);b.group({p,r:aim([n[0]*.6,1,0])},b=>{for(let j=0;j<3;j++)b.add(K.cyl(.07,.12,.09,5,{open:true}),{p:[0,.05+j*.09,0],c:j%2?PAL.bronzeL:PAL.bronze});
        b.add(K.cyl(.035,.035,.2,4,{open:true}),{p:[0,.38,0],c:PAL.iron}).add(K.oct(.075),{p:[0,.5,0],c:P.glow,ch:'g',jit:0});});});
    b.add(K.lathe([[.13,-.035],[.215,0],[.13,.035]],5),{p:S.HP[1],r:aim(sub(S.HP[2],S.HP[0])),c:PAL.bronze});}};
MODELS['enemy.tank']=ctx=>{const P=ctx.P,el=ctx.el,body=K.make(31),LA=K.make(32),LB=K.make(33);
  const ST={feu:{lo:K.mix(P.deep,P.dark,.3),hi:K.mix(P.dark,P.main,.12),edge:{c:PAL.lava,c2:P.glow,ch:'g',jit:0},horn:[K.mix(P.deep,PAL.black,.5),K.mix(P.dark,PAL.lava,.6)]},
    eau:{lo:P.dark,hi:P.main,edge:{c:P.glow},horn:[P.light,PAL.white]},bois:{lo:P.dark,hi:P.main,edge:{c:PAL.barkD},horn:[PAL.barkD,PAL.plank]},
    terre:{lo:P.dark,hi:P.main,edge:{c:PAL.stoneD},horn:[PAL.stoneD,PAL.stoneL]},elec:{lo:P.dark,hi:P.main,edge:{c:PAL.iron},horn:[PAL.iron,PAL.steel]}},st=ST[el]||ST.feu;
  const A=[arch(.76,.42,.56,.38),arch(.52,.74,.42,.78),arch(.2,.83,.36,.93)],B=[arch(.23,.91,.3,1.08),arch(-.2,.94,.28,1.17),arch(-.62,.9,.3,1.1)],C=[arch(-.59,.81,.36,.95),arch(-.92,.66,.42,.66),arch(-1.14,.38,.5,.32)];
  const plate=(i,k,c)=>({c:K.mix(st.lo,st.hi,Math.max(0,Math.min(1,(c[1]-.4)/.95))),jit:.09});
  skin(body,A,plate);skin(body,B,plate);skin(body,C,plate);
  skin(body,[B[0],A[2]],st.edge,false,[0,.3,-1.5]);skin(body,[B[2],C[0]],st.edge,false,[0,.3,1.5]);
  fan(body,A[0],[0,.72,.8],plate);fan(body,C[2],[0,.56,-1.24],plate);
  for(const R of[A,B,C])for(const k of[0,6])for(let i=0;i<2;i++){const d=[k?.07:-.07,-.08,0];facet(body,[R[i][k],R[i+1][k],ma(R[i+1][k],d,1),ma(R[i][k],d,1)],[0,.6,R[i][k][2]],{c:P.deep});}   // ourlet du bord
  body.add(K.box(1.5,.34,1.8,.8,.85),{p:[0,.36,-.2],r:[PI,0,0],c:K.mix(P.dark,P.light,.5)});                             // ventre
  body.sym(sd=>{for(const u of[.12,.5,.88]){const p=at(B,u,sd);spike(body,[p[0]-sd*.04,p[1]+.1,p[2]],[sd,-.15,0],.08,.2,3,{c:PAL.bone,jit:0});}   // pointes du bord
    spike(body,at(A,.55,sd*.6),[sd*.8,.6,.35],.09,.36,4,{c:PAL.boneD,c2:PAL.bone});});                                    // cornes d'épaule
  const hl=(z,w,yT,yB,wT,wB,yM)=>[[-wT,yT,z],[wT,yT,z],[w,yM,z],[wB,yB,z],[-wB,yB,z],[-w,yM,z]];
  const H=[hl(.5,.5,.92,.32,.34,.36,.64),hl(.9,.45,.84,.36,.3,.3,.6),hl(1.12,.3,.66,.38,.19,.2,.52)];
  skin(body,H,(i,k,c)=>({c:K.mix(P.dark,P.main,k===0?.9:k===3?.1:.55),jit:.07}),true);fan(body,H[2],[0,.5,1.25],{c:P.main},true);
  body.add(K.box(.5,.13,.56,.85,.8),{p:[0,.25,.94],r:[.2,0,0],c:P.deep});                                                // mâchoire
  for(const x of[-.2,-.07,.07,.2])spike(body,[x,.28,1.15],[0,1,.15],.05,.17,3,{c:PAL.bone,jit:0});                        // dents du bas
  body.sym(sd=>{spike(body,[sd*.15,.4,1.1],[0,-1,.1],.055,.18,3,{c:PAL.white,jit:0});                                     // crocs
    body.add(K.tube([[sd*.42,.44,.9],[sd*.53,.36,1.18],[sd*.36,.32,1.4],[sd*.15,.35,1.46]],[.09,.08,.055,0],4),{c:PAL.boneD,c2:PAL.bone});   // mandibules
    SH.eye(body,{p:[sd*.34,.69,.98],r:.09,rot:[0,sd*.9,0]});
    body.add(K.box(.28,.08,.2),{p:[sd*.32,.8,1.0],r:[.25,sd*.5,sd*.45],c:P.deep});});                                     // arcade
  const HP=K.curve([[0,.7,.95],[0,.78,1.2],[0,.94,1.4],[0,1.2,1.47]],5);
  body.add(K.tube(HP,[.2,.19,.16,.12,.07,0],5),{c:st.horn[0],c2:st.horn[1]});                                             // corne-bélier
  body.add(K.tube([[0,.56,-1.1],[0,.44,-1.27],[0,.32,-1.36]],[.14,.09,0],4),{c:P.dark});                                 // queue
  (tankDeco[el]||tankDeco.feu)(body,P,{A,B,C,HP});
  const leg=(b,sd,zh,f)=>{const zk=zh+f*.1,zf=zh+f*.2;b.add(K.tube([[sd*.5,.46,zh],[sd*.93,.62,zk],[sd*.98,.13,zf]],[.17,.2,.13],5),{c:P.dark,c2:P.main});
    spike(b,[sd*.95,.7,zk],[sd*.6,.8,0],.1,.26,3,{c:P.deep});
    spike(b,[sd*.98,.14,zf],[sd*.1,-.35,.9],.09,.3,3,{c:PAL.bone,jit:0});spike(b,[sd*.98,.14,zf],[sd*.6,-.35,.7],.09,.3,3,{c:PAL.bone,jit:0});};
  [.42,-.12,-.66].forEach((z,j)=>{leg(j%2?LB:LA,1,z,1-j);leg(j%2?LA:LB,-1,z,1-j);});
  return{parts:[{name:'body',b:body},{name:'legsA',b:LA,parent:'body',pivot:[0,.46,-.12],anim:[{k:'rot',axis:'x',amp:.3,sp:5,ph:0}]},
      {name:'legsB',b:LB,parent:'body',pivot:[0,.46,-.12],anim:[{k:'rot',axis:'x',amp:.3,sp:5,ph:PI}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:.93,barY:2.1,r:1.2};};

const memb=(b,q,cT,cB,o)=>{const n=crs(sub(q[1],q[0]),sub(q[2],q[0])),up=n[1]>=0?q:[q[0]].concat(q.slice(1).reverse());
  b.add(K.face(up),Object.assign({c:cT},o));b.add(K.face([up[0]].concat(up.slice(1).reverse())),Object.assign({c:cB},o));};
const rayEdge={feu:[[1.9,-.38],[1.42,-.26],[1.5,-.95],[1.05,-.46],[.92,-1.02],[.58,-.46]],eau:[[1.9,-.42],[1.6,-.5],[1.42,-.8],[1.15,-.76],[.88,-.9],[.6,-.66]],
  bois:[[1.9,-.25],[1.55,-.42],[1.4,-.85],[1.12,-.64],[.86,-.92],[.6,-.58]],terre:[[1.85,-.15],[1.7,-.5],[1.4,-.78],[1.16,-.7],[.9,-.85],[.62,-.62]],
  elec:[[1.9,-.36],[1.38,-.2],[1.52,-.9],[1.0,-.4],[.95,-1.0],[.56,-.38]]};
const rayGlyph={feu:[[0,.34],[.07,.12],[.15,.2],[.14,-.02],[.08,-.2],[-.08,-.2],[-.15,-.02],[-.1,.14],[-.04,.06]],eau:[[0,.32],[.1,.08],[.14,-.08],[.1,-.2],[0,-.26],[-.1,-.2],[-.14,-.08],[-.1,.08]],
  bois:[[0,-.26],[.13,-.06],[.1,.12],[0,.32],[-.1,.12],[-.13,-.06]],terre:[[0,.32],[.13,.08],[.07,-.24],[-.07,-.24],[-.13,.08]],elec:[[-.02,-.3],[.16,-.04],[.05,-.03],[.2,.32],[-.1,0],[.03,-.01],[-.14,-.3]]};
MODELS['enemy.air']=ctx=>{const P=ctx.P,el=rayEdge[ctx.el]?ctx.el:'feu',body=K.make(41),WL=K.make(42),WR=K.make(43);
  const bone={feu:P.deep,eau:P.dark,bois:PAL.barkD,terre:PAL.stoneD,elec:PAL.iron}[el];
  const rl=(z,w,y,hT,hB)=>[[0,y+hT,z],[w*.62,y+hT*.72,z],[w,y,z],[w*.6,y-hB*.92,z],[0,y-hB,z],[-w*.6,y-hB*.92,z],[-w,y,z],[-w*.62,y+hT*.72,z]];
  const R=[rl(.98,.2,.72,.08,.07),rl(.72,.36,.73,.17,.13),rl(.4,.42,.74,.25,.2),rl(0,.42,.74,.27,.22),rl(-.38,.38,.74,.2,.18),rl(-.6,.16,.74,.1,.09)];
  skin(body,R,(i,k,c)=>k===3||k===4?{c:i===0?P.deep:K.mix(P.light,P.glow,i%2?.8:.3),jit:.03}:k===2||k===5?{c:K.mix(P.main,P.light,.6),jit:.05}:{c:K.mix(P.dark,P.main,k===0||k===7?.85:.45),jit:.07},true);
  fan(body,R[0],[0,.71,1.08],(i,k)=>({c:k>1&&k<6?P.light:P.main}),true);fan(body,R[5],[0,.74,-.7],{c:P.dark},true);
  body.add(K.prism(rayGlyph[el],.03),{p:[0,.5,.1],c:K.mix(P.light,P.glow,.6),ch:'g',jit:0});                            // emblème lumineux sous le ventre
  body.add(K.box(.34,.06,.46,.75,.6),{p:[0,.565,.8],r:[.2,0,0],c:P.light});                                             // mâchoire
  body.sym(sd=>{spike(body,[sd*.11,.66,.99],[0,-1,.1],.035,.15,3,{c:PAL.white,jit:0});spike(body,[sd*.2,.64,.84],[0,-1,0],.03,.11,3,{c:PAL.white,jit:0});   // crocs
    spike(body,[sd*.09,.56,.98],[0,1,.2],.028,.1,3,{c:PAL.bone,jit:0});
    body.add(K.tube([[sd*.3,.7,.78],[sd*.37,.66,1.0],[sd*.27,.6,1.15]],[.07,.055,0],4),{c:P.dark,c2:P.main});            // lobes céphaliques
    body.add(K.tube([[sd*.2,.9,.52],[sd*.3,1.0,.3],[sd*.34,1.04,.08]],[.065,.05,0],4),{c:PAL.boneD,c2:PAL.bone});        // cornes couchées
    SH.eye(body,{p:[sd*.36,.72,.7],r:.1,rot:[.4,sd*1.05,0]});
    body.add(K.box(.2,.06,.22),{p:[sd*.34,.83,.72],r:[.1,sd*.2,sd*-.35],c:P.deep});});                                   // arcade
  body.add(K.tube(K.curve([[0,.74,-.5],[0,.7,-.72],[0,.72,-.9],[0,.8,-1.02]],4),[.1,.08,.065,.05,.04],4),{c:P.dark,c2:P.main});
  SH.motif(body,el,{p:[0,.8,-1.0],r:[-1.2,0,0],s:.75});
  const wing=(b,sd)=>{const E=rayEdge[el],pt=(q,y)=>[sd*q[0],y,q[1]],A=[sd*.36,.74,.5],Bq=[sd*.36,.74,-.38],W=[sd*1.05,.85,.42],T=pt(E[0],.7),F2=pt(E[2],.68),F3=pt(E[4],.68);
    [[W,T,pt(E[1],.72)],[W,pt(E[1],.72),F2],[W,F2,pt(E[3],.7)],[W,pt(E[3],.7),F3],[W,F3,pt(E[5],.7)],[W,pt(E[5],.7),Bq],[W,Bq,A]].forEach((q,j)=>memb(b,q,K.mix(P.dark,P.main,[.95,.7,.85,.55,.7,.45,.6][j]),K.mix(P.light,P.glow,[.6,.3,.5,.2,.4,.15,.3][j]),{jit:.04}));
    b.add(K.tube([[sd*.34,.76,.44],[sd*.72,.83,.5],W],[.085,.075,.06],4),{c:bone});                                      // bras
    for(const F of[T,F2,F3])b.add(K.tube([W,ma(mid([W,F]),[0,1,0],.05),F],[.05,.04,0],3),{c:bone});                      // doigts
    spike(b,W,[sd*.3,.25,1],.05,.2,3,{c:PAL.bone,jit:0});};                                                              // griffe du poignet
  wing(WL,1);wing(WR,-1);
  return{parts:[{name:'body',b:body},{name:'wingL',b:WL,parent:'body',pivot:[.36,.74,0],anim:[{k:'rot',axis:'z',amp:.5,sp:11}]},
      {name:'wingR',b:WR,parent:'body',pivot:[-.36,.74,0],anim:[{k:'rot',axis:'z',amp:-.5,sp:11}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:1,barY:1.4,r:1.2};};

const drillBit=(b,y,z0,r0,L,turns,core,thr)=>{b.add(K.cone(r0,L,8),{p:[0,y,z0+L/2],r:[PI/2,0,0],c:core[0],c2:core[1],jit:.06});
  const n=Math.round(turns*8),pt=(j,dr,dz)=>{const t=j/n,a=t*turns*2*PI,rc=r0*(1-t*.96)+dr*(1-t*.55);return[Math.cos(a)*rc,y+Math.sin(a)*rc,z0+t*L*.96+dz];};
  for(let j=0;j<n;j++){const ax=[0,y,z0+(j+.5)/n*L];facet(b,[pt(j,.13,0),pt(j+1,.13,0),pt(j+1,-.02,.08),pt(j,-.02,.08)],ax,{c:thr[1],jit:.04});
    facet(b,[pt(j,.13,0),pt(j+1,.13,0),pt(j+1,-.02,-.08),pt(j,-.02,-.08)],ax,{c:thr[0],jit:.04});}};
const claw=(b,p,d,w,h,t,o)=>{d=unit(d);b.add(K.box(w,h,t,0,0),Object.assign({p:ma(p,d,h/2),r:aim(d)},o));};
const digDeco={
  feu:(b,P,G)=>{const g={c:K.mix(PAL.lava,P.glow,.7),ch:'g',jit:0};                                                        // croûte de lave fissurée, flammes sur l'échine
    [[G.S,1,2,1,3],[G.S,1,3,1,4],[G.S,0,2,1,2],[G.S,1,4,2,4],[G.T,0,2,1,2],[G.T,0,4,1,4],[G.U,0,1,1,1],[G.U,0,3,1,3],[G.U,0,5,1,5],[G.V,1,2,1,3],[G.V,1,3,1,4],[G.V,0,3,1,3]].forEach(q=>seam(b,q[0],q[1],q[2],q[3],q[4],.07,g,true));
    SH.flame(b,{p:ma(at(G.S,.6,0),[0,1,0],-.03),s:.85});flamelet(b,at(G.T,.6,0),.8,P);flamelet(b,at(G.U,.6,0),.75,P);flamelet(b,at(G.V,.4,0),.7,P);},
  eau:(b,P,G)=>{const rib={c:P.light,jit:.03};                                                                             // coquille côtelée, crête de nageoire, palmes
    for(const R of[G.T,G.U])for(const k of[1,2,4,5])seam(b,R,0,k,1,k,.05,rib);
    for(const k of[2,4]){seam(b,G.S,1,k,2,k,.045,rib);seam(b,G.V,0,k,1,k,.045,rib);}
    const Rr=[at(G.T,.1,0),at(G.T,.9,0),at(G.U,.6,0),at(G.V,.3,0)].map(p=>ma(p,[0,1,0],-.05)),Tp=[.2,.36,.34,.2].map((h,j)=>ma(Rr[j],[0,h,-.16],1));
    for(let j=0;j<3;j++)b.add(K.face([Rr[j],Rr[j+1],Tp[j+1],ma(mid([Tp[j],Tp[j+1]]),[0,1,0],-.08),Tp[j]],{dbl:true}),{c:j%2?P.glow:P.light,jit:.03});
    SH.drop(b,{p:at(G.S,.6,0),s:.75});
    b.add(K.face([[0,.5,-1.3],[0,.86,-1.62],[0,.46,-1.5],[0,.14,-1.6]],{dbl:true}),{c:P.light});                           // nageoire de queue
    b.sym(sd=>{const r0=at(G.V,.1,sd*.72),r1=at(G.V,.6,sd*.72);b.add(K.face([r0,r1,ma(r1,[sd*.26,.04,-.3],1),ma(r0,[sd*.34,.12,-.22],1)],{dbl:true}),{c:P.glow,jit:.03});});},
  bois:(b,P,G)=>{const bk={c:PAL.bark,jit:.06};                                                                            // écorce, crête de feuilles, épines
    for(const R of[G.T,G.U])for(const k of[1,2,4,5])seam(b,R,0,k,1,k,.07,bk);
    SH.leaf(b,{p:at(G.S,.6,0),s:.85});
    [[G.T,.3,.4],[G.T,.9,.46],[G.U,.6,.42],[G.V,.3,.36],[G.V,.7,.28]].forEach((q,j)=>{const sd=j%2?1:-1;leafAt(b,ma(at(q[0],q[1],0),[0,1,0],-.05),[sd*.22,1,-.4],[sd,0,0],q[2],q[2]*.36,{c:j%2?P.light:P.glow,jit:.03});});
    b.sym(sd=>{for(const q of[[G.S,.75,.75],[G.T,.6,.8],[G.U,.6,.8]])spike(b,at(q[0],q[1],sd*q[2]),[sd,.6,-.1],.045,.18,3,{c:PAL.bone,jit:0});});},
  terre:(b,P,G)=>{const cr={c:P.main,c2:P.glow,jit:.08};                                                                   // dalles de roche, cristaux d'ambre
    SH.crystal(b,{p:ma(at(G.S,.6,0),[0,1,0],-.03),s:.95});
    [[G.T,.6,0,.36],[G.U,.5,.12,.4],[G.V,.3,-.1,.34],[G.U,.4,-.6,.3],[G.T,.5,.62,.3]].forEach(q=>{const n=nrm(q[0],q[1],q[2]);shard(b,at(q[0],q[1],q[2]),[n[0],n[1]+.6,n[2]-.2],.08,q[3],cr);});
    [[G.S,.8,.62,.17,3],[G.V,.3,-.6,.18,5],[G.U,.6,.72,.16,7]].forEach(q=>b.add(K.rock(q[3],q[4],0,.3),{p:at(q[0],q[1],q[2]),s:[1.2,.7,1.2],c:q[4]%4===1?PAL.stone:PAL.stoneL,jit:.08}));},
  elec:(b,P,G)=>{                                                                                                          // bandes rivetées, bobines de cuivre, éclair
    for(const R of[G.T,G.U])for(const v of[-.7,-.25,.25,.7])b.add(K.tet(.055),{p:at(R,.75,v),c:PAL.steel,jit:0});
    SH.bolt(b,{p:at(G.S,.6,0),s:.85});
    b.sym(sd=>{const p=at(G.U,.4,sd*.5),n=nrm(G.U,.4,sd*.5);b.group({p,r:aim([n[0]*.6,1,0])},b=>{for(let j=0;j<3;j++)b.add(K.cyl(.06,.1,.08,5,{open:true}),{p:[0,.04+j*.08,0],c:j%2?PAL.bronzeL:PAL.bronze});
        b.add(K.cyl(.03,.03,.14,4,{open:true}),{p:[0,.31,0],c:PAL.iron}).add(K.oct(.065),{p:[0,.4,0],c:P.glow,ch:'g',jit:0});});});}};
MODELS['enemy.dig']=ctx=>{const P=ctx.P,el=digDeco[ctx.el]?ctx.el:'feu',body=K.make(51),drill=K.make(52),claws=K.make(53),AY=.62;
  const ST={feu:{lo:K.mix(P.deep,P.dark,.3),hi:K.mix(P.dark,P.main,.12),edge:{c:PAL.lava,c2:P.glow,ch:'g',jit:0},core:[P.deep,K.mix(P.dark,P.main,.5)],thr:[PAL.lava,P.glow],ring:P.deep},
    eau:{lo:P.dark,hi:P.main,edge:{c:P.glow},core:[P.light,PAL.white],thr:[P.dark,P.main],ring:P.light},bois:{lo:P.dark,hi:P.main,edge:{c:PAL.barkD},core:[PAL.wood,PAL.woodL],thr:[PAL.leafD,P.main],ring:PAL.bark},
    terre:{lo:P.dark,hi:P.main,edge:{c:PAL.stoneD},core:[PAL.stoneD,PAL.stoneL],thr:[P.main,P.glow],ring:PAL.stoneD},elec:{lo:P.dark,hi:P.main,edge:{c:PAL.iron},core:[PAL.iron,PAL.steel],thr:[PAL.bronze,PAL.bronzeL],ring:PAL.bronze}},st=ST[el];
  const S=[arch(.42,.5,.62,.5),arch(.2,.66,.42,.84),arch(-.08,.72,.36,.98)],T=[arch(-.06,.66,.4,.9),arch(-.4,.74,.34,1.04)],U=[arch(-.38,.68,.38,.94),arch(-.72,.72,.36,.98)],V=[arch(-.7,.65,.4,.86),arch(-.98,.52,.44,.6),arch(-1.16,.3,.5,.28)];
  [S,T,U,V].forEach((R,j)=>skin(body,R,(i,k,c)=>({c:K.shade(K.mix(st.lo,st.hi,Math.max(0,Math.min(1,(c[1]-.4)/.85))),j%2?1.1:.94),jit:.09})));
  [[S[2],T[0]],[T[1],U[0]],[U[1],V[0]]].forEach(q=>skin(body,q,st.edge,false,[0,.3,q[0][0][2]+1.5]));
  fan(body,S[0],[0,.9,.46],{c:st.lo});fan(body,V[2],[0,.56,-1.24],{c:st.lo});
  body.add(K.box(1.1,.4,1.7,.8,.85),{p:[0,.42,-.4],r:[PI,0,0],c:K.mix(P.dark,P.light,.5)});                              // ventre
  const dl=(z,w,yT,yB,wT,wB,yM)=>[[-wT,yT,z],[wT,yT,z],[w,yM,z],[wB,yB,z],[-wB,yB,z],[-w,yM,z]];
  const H=[dl(.3,.52,1.12,.3,.32,.34,.72),dl(.6,.46,1.06,.34,.3,.28,AY),dl(.8,.36,.98,.4,.24,.2,AY)];
  skin(body,H,(i,k,c)=>({c:K.mix(P.dark,P.main,k===0?.95:k===3?.15:.6),jit:.07}),true);fan(body,H[2],[0,AY,.86],{c:P.dark},true);
  body.add(K.cyl(.34,.4,.18,7),{p:[0,AY,.86],r:[PI/2,0,0],c:st.ring,jit:.08});                                          // bague où s'emmanche la vrille
  body.add(K.box(.4,.12,.36,.85,.75),{p:[0,.28,.58],r:[.1,0,0],c:P.deep});                                              // mâchoire
  body.sym(sd=>{spike(body,[sd*.37,.34,.74],[sd*.45,.55,.7],.055,.28,4,{c:PAL.boneD,c2:PAL.bone});                            // défenses
    SH.eye(body,{p:[sd*.29,1.06,.64],r:.085,rot:[-.15,sd*.5,0]});
    body.add(K.box(.22,.06,.17),{p:[sd*.27,1.15,.68],r:[.25,sd*.4,sd*.45],c:P.deep});                                     // arcade
    spike(body,[sd*.42,1.0,.48],[sd*.6,1,-.3],.07,.16,3,{c:P.deep});});                                                    // oreilles
  body.sym(sd=>{body.add(K.tube([[sd*.45,.5,-.62],[sd*.64,.44,-.52],[sd*.66,.13,-.42]],[.18,.19,.13],5),{c:P.dark,c2:P.main});
    spike(body,[sd*.66,.13,-.42],[sd*.1,-.3,.9],.07,.24,3,{c:PAL.bone,jit:0});spike(body,[sd*.66,.13,-.42],[sd*.6,-.3,.7],.07,.24,3,{c:PAL.bone,jit:0});});
  body.add(K.tube([[0,.52,-1.16],[0,.4,-1.36],[0,.46,-1.5]],[.12,.085,0],4),{c:P.dark,c2:P.main});
  body.sym(sd=>{for(const R of[T,U])spike(body,ma(R[1][sd>0?6:0],[-sd*.03,.05,.03],1),[sd,-.5,-.2],.06,.16,3,{c:PAL.bone,jit:0});});          // pointes au bord des bandes
  digDeco[el](body,P,{S,T,U,V});
  drillBit(drill,AY,.94,.33,1.0,2.5,st.core,st.thr);
  claws.sym(sd=>{claws.add(K.tube([[sd*.52,.8,.3],[sd*.72,.62,.6],[sd*.7,.46,.9]],[.17,.17,.14],5),{c:P.dark,c2:P.main});
    claws.add(K.box(.36,.14,.32,.85,.8),{p:[sd*.7,.4,1.0],r:[.5,0,0],c:P.dark});spike(claws,[sd*.74,.68,.58],[sd*.6,.7,-.35],.06,.2,3,{c:PAL.bone,jit:0});   // paume en pelle, éperon du coude
    for(const k of[-1.5,-.5,.5,1.5])claw(claws,[sd*.7+k*.085,.36,1.1],[k*.06,-.5,.85],.085,.42,.06,{c:PAL.bone,c2:PAL.white,jit:.03});});
  return{parts:[{name:'body',b:body},{name:'drill',b:drill,parent:'body',pivot:[0,AY,.94],anim:[{k:'rot',axis:'z',spin:true,sp:14}]},
      {name:'claws',b:claws,parent:'body',pivot:[0,.8,.3],anim:[{k:'rot',axis:'x',amp:.4,sp:9}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:1,barY:2.1,r:1};};
}
{
const {PAL,EL,TAU}=K,PI=Math.PI,S=Math.sin,C=Math.cos;
const ring=(n,fn)=>{const o=[];for(let i=0;i<n;i++)o.push(fn(i/n*TAU,i));return o;};
const loft=(b,R,o={})=>{const n=R[0].length,col=typeof o.c==='function'?o.c:()=>o.c;
  for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,A=R[k+1][i],B=R[k][i],D=R[k][j],E=R[k+1][j],up=A[1]+E[1]>=B[1]+D[1];
    b.add(K.face(o.inv?[E,D,B,A]:[A,B,D,E]),{c:col(up?k:k+1,i),c2:col(up?k+1:k,i),ch:o.ch,jit:o.jit});}
  if(o.cap0)b.add(K.face(o.inv?R[0]:R[0].slice().reverse()),{c:col(0,0),ch:o.ch,jit:o.jit});
  if(o.cap1){const q=R[R.length-1];b.add(K.face(o.inv?q.slice().reverse():q),{c:col(R.length-1,0),ch:o.ch,jit:o.jit});}return b;};
const sweep=(path,n,rad,up)=>{const L=path.length,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nz=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  let N=up||[0,1,0];const out=[];
  for(let k=0;k<L;k++){const T=nz(k===0?sub(path[1],path[0]):k===L-1?sub(path[k],path[k-1]):sub(path[k+1],path[k-1]));N=nz(sub(N,T.map(x=>x*dt(N,T))));const B=[T[1]*N[2]-T[2]*N[1],T[2]*N[0]-T[0]*N[2],T[0]*N[1]-T[1]*N[0]],c=path[k];
    out.push(ring(n,(a,i)=>{const r=rad(k,a,i);return[c[0]+(N[0]*C(a)+B[0]*S(a))*r,c[1]+(N[1]*C(a)+B[1]*S(a))*r,c[2]+(N[2]*C(a)+B[2]*S(a))*r];}));}
  return out;};
const zap=(b,p,q,n,amp,w,c)=>{const pts=[];for(let i=0;i<=n;i++){const t=i/n,j=i&&i<n?amp:0;pts.push([p[0]+(q[0]-p[0])*t+(b.rnd()-.5)*j,p[1]+(q[1]-p[1])*t+(b.rnd()-.5)*j,p[2]+(q[2]-p[2])*t+(b.rnd()-.5)*j]);}
  b.add(K.tube(pts,pts.map((_,i)=>i&&i<n?w:0),3),{c,ch:'g',jit:0});};
const leaf=(b,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{b.add(K.face([[0,0,0],[.3,.42,.1],[0,1,0]],{dbl:true}),{c:o.c,c2:o.c2}).add(K.face([[0,0,0],[0,1,0],[-.3,.42,.1]],{dbl:true}),{c:K.shade(o.c,.82),c2:o.c2});});

const fan=(b,o,pts,c,c2,ch)=>{for(let i=0;i<pts.length-1;i++)b.add(K.face([o,pts[i],pts[i+1]],{dbl:true}),{c:i%2?K.shade(c,.8):c,c2,ch:ch||'s'});};

MODELS['enemy.ste']=ctx=>{const P=ctx.P,el=ctx.el,body=K.make(21),arms=K.make(22),lan=K.make(23),dk=K.mix(P.deep,PAL.black,.6),dk2=K.mix(P.deep,PAL.black,.25);
  const N=18,tl=[.5,.26,.42,.2,.56,.3,.46,.22,.36],ov=(y,rx,rz,cz)=>ring(N,a=>[S(a)*rx,y,cz+C(a)*rz]);
  const hem=ring(N,(a,i)=>{const t=i%2?tl[(i-1)/2]:0,f=1+t*.3;return[S(a)*.52*f,.72-t,-.16+C(a)*.47*f-t*.35];});
  const R=[hem,ov(.82,.5,.45,-.14),ov(1.15,.36,.3,-.05),ov(1.5,.4,.3,0),ov(1.76,.3,.24,.02)];
  loft(body,R,{c:k=>[P.light,P.main,P.dark,P.dark,P.deep][k]});
  if(el==='feu')loft(body,R.slice(0,2),{inv:true,c:k=>k?P.dark:PAL.lava,ch:'g'});else loft(body,R.slice(0,2),{inv:true,c:()=>dk});   // feu : l'intérieur de la robe rougeoie
  const M=12,me=ring(M,(a,i)=>{const t=i%2?.2:0;return[S(a)*(.57+t*.4),1.5-t,.02+C(a)*(.4+t*.4)];}),ms=ring(M,a=>[S(a)*.5,1.74,.02+C(a)*.33]);
  loft(body,[me,ms,ring(M,a=>[S(a)*.2,1.9,.04+C(a)*.2])],{c:k=>[P.main,P.dark,P.deep][k]});loft(body,[me,ms],{inv:true,c:()=>dk});
  body.add(K.oct(.055),{p:[0,1.6,.44],s:[1,1.3,.6],c:P.main,c2:P.glow,ch:'g',jit:0});                                                    // agrafe du camail
  body.add(K.cyl(.375,.375,.05,9,{open:true}),{p:[0,1.15,-.05],s:[1,1,.84],c:PAL.rope}).add(K.oct(.05),{p:[.16,1.15,.23],c:PAL.rope});   // corde nouée à la taille
  body.add(K.cyl(.016,.016,.24,3),{p:[.15,1.02,.25],r:[.1,0,.1],c:PAL.rope}).add(K.cyl(.016,.016,.18,3),{p:[.2,1.05,.24],r:[.1,0,-.2],c:PAL.rope});
  const HP=[0,2.02,.05],HR=[.2,0,0];
  body.group({p:HP,r:HR},b=>{const H=10,hr=(z,w,h,dy,pk)=>ring(H,a=>[S(a)*w,(dy||0)+C(a)*h,z+(pk||0)*Math.max(0,C(a))]),lip=hr(.3,.24,.29,-.01,.1);
    loft(b,[lip,hr(.34,.31,.37,0,.13),hr(.1,.38,.41,0,.03),hr(-.16,.33,.35,.03),hr(-.38,.2,.2,.08),hr(-.56,.09,.09,.0),ring(H,()=>[0,-.26,-.7])],{c:k=>[P.light,P.main,P.dark,P.dark,P.dark,P.deep,P.deep][k]});
    loft(b,[lip,hr(.1,.27,.3),ring(H,()=>[0,0,-.12])],{inv:true,c:()=>dk});
    b.sym(sd=>b.group({p:[sd*.105,.01,.14],r:[0,0,sd*.32],s:[1.3,.62,.7]},b=>SH.eye(b,{r:.075,glow:P.glow})));});
  const arm=pa=>{const sw=sweep(pa,6,(k,a,i)=>i===3?[.1,.13,.26,.42][k]:[.1,.11,.13,.18][k]);
    loft(arms,sw,{c:k=>[P.deep,P.dark,P.dark,P.main][k]});loft(arms,sw.slice(2),{inv:true,c:()=>dk2,cap0:true});};
  arm([[.38,1.64,0],[.56,1.46,.22],[.6,1.4,.48],[.6,1.42,.68]]);arm([[-.38,1.64,0],[-.6,1.44,.16],[-.64,1.52,.4],[-.58,1.74,.54]]);
  const claw=(b,p,r,l)=>b.group({p,r},b=>b.add(K.cone(.028,l,4),{p:[0,l/2,0],c:PAL.boneD,c2:PAL.bone,jit:0}));
  arms.group({p:[-.56,1.78,.58],r:[-1.05,-.25,0]},b=>{b.add(K.ico(.085,0),{p:[0,0,.05],s:[1,.6,1.2],c:P.deep,c2:P.main});          // main dressée, doigts en éventail
    for(let k=0;k<4;k++){const u=k-1.5;claw(b,[u*.04,0,.12],[PI/2+.45+Math.abs(u)*.1,0,-u*.34],.27);}claw(b,[.08,-.01,.02],[PI/2+.5,0,-1.3],.16);});
  arms.group({p:[.6,1.43,.74]},b=>{b.add(K.ico(.09,0),{s:[1,.85,1.15],c:P.deep,c2:P.main});                                        // poing fermé sur l'anse
    for(let k=0;k<3;k++)claw(b,[(k-1)*.05,-.03,.08],[PI-.5,0,0],.1);});
  const LP=[.6,1.38,.76],fr={feu:PAL.iron,eau:PAL.steel,bois:PAL.woodD,terre:PAL.stoneD,elec:PAL.bronze}[el]||PAL.iron;
  lan.group({p:[LP[0],LP[1]-.56,LP[2]]},b=>{b.add(K.cyl(.012,.012,.14,3),{p:[0,.5,0],c:fr}).add(K.oct(.035),{p:[0,.45,0],c:PAL.bronzeL});
    b.add(K.cone(.17,.12,6),{p:[0,.39,0],c:fr,c2:K.shade(fr,1.6)}).add(K.cyl(.13,.1,.05,6),{p:[0,.025,0],c:fr});
    for(let k=0;k<4;k++){const a=k/4*TAU+.78;b.add(K.cyl(.011,.011,.3,3,{open:true}),{p:[S(a)*.115,.19,C(a)*.115],c:fr});}
    SH.motif(b,el,{p:[0,.05,0],s:.44});});
  const tips=hem.filter((_,i)=>i%2),hood=fn=>body.group({p:HP,r:HR},fn),X={
    feu:()=>{hood(b=>[[0,.2,-.5,.34,-.5],[.05,.14,-.64,.24,-.9],[-.05,.3,-.36,.22,-.2]].forEach(q=>b.add(K.cone(.075,q[3],5),{p:[q[0],q[1],q[2]],r:[q[4],0,0],c:EL.feu.main,c2:EL.feu.glow,ch:'g',jit:0})));   // la pointe de la capuche brûle
      for(let i=0;i<7;i++){const a=body.rnd()*TAU,h=body.rnd();body.add(K.tet(.03+.02*body.rnd()),{p:[S(a)*(.7-h*.2),.3+h*1.1,-.2+C(a)*(.65-h*.2)],r:[a,h*3,0],c:i%2?PAL.lava:EL.feu.glow,ch:'g',jit:0});}},   // braises
    eau:()=>{hood(b=>{fan(b,[0,.3,-.1],[[0,.4,.3],[0,.6,.12],[0,.48,0],[0,.68,-.22],[0,.48,-.34],[0,.3,-.52]],P.main,P.glow);                                  // crête dorsale
        b.sym(sd=>fan(b,[sd*.33,-.04,.02],[[sd*.5,.24,-.1],[sd*.68,.06,-.24],[sd*.6,-.16,-.34],[sd*.4,-.26,-.2]],P.main,P.glow));});                               // nageoires de la capuche
      [1,4,6].forEach(i=>body.add(K.lathe([[0,0],[.045,.035],[.03,.09],[0,.16]],5),{p:[tips[i][0],tips[i][1]-.14,tips[i][2]],c:P.light,c2:P.glow,ch:'s',flat:false,jit:0}));   // gouttes qui tombent des lambeaux
      [[-.5,1.0,.36,.05],[-.62,1.22,.2,.035],[.34,.62,.5,.04]].forEach(q=>body.add(K.ico(q[3],0),{p:[q[0],q[1],q[2]],c:P.light,c2:P.glow,ch:'s',jit:0}));},       // bulles
    bois:()=>{body.sym(sd=>{body.add(K.tube([[sd*.2,2.3,.12],[sd*.36,2.46,.06],[sd*.38,2.66,.14]],[.04,.03,.012],4),{c:PAL.barkD,c2:PAL.bark});                    // ramure de brindilles
        body.add(K.tube([[sd*.35,2.44,.07],[sd*.54,2.52,.0],[sd*.6,2.64,-.04]],[.026,.02,.008],4),{c:PAL.bark});
        leaf(body,{p:[sd*.38,2.64,.14],r:[.5,0,-sd*.5],s:.2,c:P.main,c2:P.glow});leaf(body,{p:[sd*.6,2.62,-.04],r:[-.3,0,-sd*1.1],s:.18,c:P.main,c2:P.light});});
      me.forEach((q,i)=>{if(i%2)leaf(body,{p:[q[0]*.96,q[1]+.1,q[2]*.96],r:[0,Math.atan2(q[0],q[2]),PI-.5],s:.24,c:P.dark,c2:P.light});});                        // feuilles au bord du camail
      const vi=ring(9,(a,i)=>[S(a*1.5+.6)*(.5-i*.012),.86+i*.085,-.1+i*.012+C(a*1.5+.6)*(.44-i*.014)]);body.add(K.tube(K.curve(vi,9),.026,4),{c:PAL.bark,c2:PAL.moss});       // liane enroulée
      [2,4,6].forEach(i=>leaf(body,{p:vi[i],r:[0,Math.atan2(vi[i][0],vi[i][2]+.1),-1.2],s:.2,c:P.main,c2:P.glow}));},
    terre:()=>{body.sym(sd=>{body.add(K.rock(.15,sd+3,0,.3),{p:[sd*.44,1.76,.0],c:PAL.stoneD,c2:P.main});                                                          // roche et cristaux sur les épaules
        [[.5,1.9,.02,.2,.5],[.4,1.93,-.1,.15,.2],[.56,1.8,.1,.13,.9]].forEach(q=>body.add(K.oct(.055),{p:[sd*q[0],q[1],q[2]],r:[0,q[4],-sd*q[4]],s:[1,q[3]/.055,1],c:P.main,c2:P.glow,ch:'s'}));});
      hood(b=>[[0,.4,.0,.2],[0,.36,-.2,.16],[0,.26,-.38,.12]].forEach((q,i)=>b.add(K.oct(.05),{p:[q[0],q[1],q[2]],r:[-.3-i*.25,0,0],s:[1,q[3]/.05,1],c:P.dark,c2:P.light,ch:'s'})));},
    elec:()=>{hood(b=>{b.add(K.cyl(.012,.022,.36,4),{p:[0,.55,.02],c:PAL.ironL,ch:'s'});for(let k=0;k<3;k++)b.add(K.cyl(.05,.05,.03,5),{p:[0,.44+k*.065,.02],c:PAL.bronze,ch:'s'});   // paratonnerre et bobine
        b.add(K.oct(.045),{p:[0,.75,.02],c:EL.elec.glow,ch:'g',jit:0});});
      body.sym(sd=>{body.add(K.cone(.05,.26,5),{p:[sd*.47,1.86,.02],r:[0,0,-sd*.5],c:PAL.iron,c2:PAL.steel,ch:'s'});
        zap(body,[sd*.53,1.97,.02],[sd*.02,2.74,.2],5,.26,.016,EL.elec.light);});
      [0,3,5,7].forEach(i=>body.add(K.tet(.04),{p:[tips[i][0],tips[i][1]-.03,tips[i][2]],c:EL.elec.glow,ch:'g',jit:0}));}};
  (X[el]||X.feu)();
  return{parts:[{name:'body',b:body},{name:'arms',b:arms,parent:'body',pivot:[0,1.66,0],anim:[{k:'rot',axis:'x',amp:.25,sp:3}]},
      {name:'lantern',b:lan,parent:'arms',pivot:LP,anim:[{k:'rot',axis:'x',amp:.3,sp:3,ph:2.6}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:1,barY:2.85,r:.75};};

MODELS['enemy.rng']=ctx=>{const P=ctx.P,el=ctx.el,body=K.make(31),staff=K.make(32),orb=K.make(33),br=K.mix(PAL.white,P.glow,.5),brD=K.mix(br,P.main,.35);
  const N=10,rb=(y,r,w)=>ring(N,(a,i)=>{const f=r*(1+(i%2?-w:w));return[S(a)*f,y,C(a)*f*.9];}),R=[rb(.03,.57,.09),rb(.14,.54,.08),rb(.5,.44,.04),rb(.84,.35,0),rb(1.1,.37,0),rb(1.3,.22,0)];
  loft(body,R.slice(0,2),{c:PAL.goldD});loft(body,R.slice(1),{c:k=>[P.deep,P.dark,P.dark,P.main,P.main][k]});
  const st=k=>[1,9].map(i=>[R[k][0][0]*.52+R[k][i][0]*.5,R[k][0][1],R[k][0][2]*.52+R[k][i][2]*.5]);
  for(let k=1;k<3;k++){const A=st(k),B=st(k+1);body.add(K.face([B[0],A[0],A[1],B[1]].reverse()),{c:P.main,c2:P.light});}
  body.add(K.oct(.07),{p:[0,.36,.5],r:[-.25,0,0],s:[1,1.3,.3],c:P.glow,ch:'g',jit:0});
  body.sym(sd=>body.group({p:[sd*.2,.085,.42],r:[0,sd*.3,0]},b=>b.add(K.cone(.11,.36,4),{p:[0,0,.16],r:[PI/2,0,PI/4],s:[1,1,.75],c:P.deep,c2:K.shade(P.deep,1.7)})));
  body.add(K.cyl(.37,.37,.08,N,{open:true}),{p:[0,.84,0],s:[1,1,.9],c:PAL.woodD}).add(K.box(.12,.12,.04),{p:[0,.84,.335],c:PAL.gold,ch:'s'});
  [-1.05,-.5,.62].forEach((a,i)=>body.group({p:[S(a)*.41,.63,C(a)*.37],r:[0,a,0]},b=>{b.add(K.lathe([[.058,0],[.018,.12],[.018,.17]],4,{capB:true,capT:true}),{c:i%2?P.main:P.light,c2:P.glow,ch:'g',jit:.1});
    b.add(K.tet(.028),{p:[0,.19,0],c:PAL.wood});}));
  body.add(K.cyl(.05,.05,.42,5),{p:[.02,.9,-.38],r:[0,0,1.2],c:PAL.cream,c2:PAL.sand});
  body.add(K.dod(.35),{p:[0,1.5,.04],r:[.3,0,0],s:[1.06,.94,1],c:P.main,c2:P.light});
  body.sym(sd=>{SH.eye(body,{p:[sd*.15,1.56,.31],r:.1,rot:[-.05,sd*.2,0]});
    body.add(K.cone(.055,.3,4),{p:[sd*.2,1.7,.33],r:[.15,0,-sd*1.25],s:[1,1,.7],c:brD,c2:br});
    body.add(K.prism([[0,0],[.36,.12],[.08,.26]],.05),{p:[sd*.3,1.5,.02],r:[PI/2,sd>0?0:PI,sd*.35],c:P.main,c2:P.dark});
    body.add(K.cone(.03,.1,4),{p:[sd*.09,1.335,.4],r:[PI,0,0],c:PAL.white,jit:0});
    body.add(K.tube([[sd*.02,1.42,.41],[sd*.17,1.4,.38],[sd*.3,1.28,.32]],[.055,.05,0],4),{c:brD,c2:br});});
  body.add(K.cone(.075,.28,5),{p:[0,1.47,.45],r:[1.8,0,0],c:P.light,c2:P.main});
  [[0,1.42,.34,.15,.66,0],[.12,1.42,.32,.12,.5,.22],[-.12,1.42,.32,.12,.5,-.22],[.23,1.44,.26,.1,.36,.5],[-.23,1.44,.26,.1,.36,-.5]].forEach(q=>body.group({p:[q[0],q[1],q[2]],r:[PI-.14,0,q[5]]},b=>b.add(K.cone(q[3],q[4],4),{p:[0,q[4]/2-.06,0],s:[1,1,.6],c:br,c2:brD})));
  const HP=[0,1.75,-.02],HR=[-.2,0,.07],hat=fn=>body.group({p:HP,r:HR},fn),TP=[.3,.74,-.46];
  hat(b=>{b.add(K.lathe([[0,0],[.63,-.08],[.67,-.04],[.3,.05]],8),{c:P.deep,c2:P.dark});
    b.add(K.tube([[0,.02,0],[0,.24,-.02],[.02,.44,-.08],[.07,.62,-.2],[.16,.74,-.34],TP],[.3,.25,.19,.13,.07,0],6),{c:P.dark,c2:P.main});
    b.add(K.cyl(.285,.305,.09,6,{open:true}),{p:[0,.1,-.008],c:PAL.goldD,ch:'s'}).add(K.box(.11,.12,.04),{p:[0,.1,.285],c:PAL.gold,ch:'s'});});
  const sl=(b,pa)=>{const sw=sweep(pa,5,(k,a,i)=>[.1,.11,.15][k]);loft(b,sw,{c:k=>[P.main,P.dark,P.deep][k],cap1:true});};
  sl(body,[[-.3,1.18,.02],[-.52,1.0,.14],[-.6,1.02,.36]]);body.add(K.ico(.09,0),{p:[-.62,1.04,.44],c:P.light});
  body.group({p:[-.62,1.12,.5],r:[-.5,.3,0]},b=>b.sym(sd=>{b.add(K.box(.2,.03,.28),{p:[sd*.1,.02,0],r:[0,0,sd*.3],c:P.deep});b.add(K.box(.17,.03,.24),{p:[sd*.095,.045,0],r:[0,0,sd*.3],c:PAL.cream});}));
  const SX=.64,SZ=.5;sl(staff,[[.3,1.18,.02],[.54,1.0,.16],[.62,1.06,.38]]);staff.add(K.ico(.1,0),{p:[SX-.01,1.08,SZ-.03],c:P.light});
  staff.add(K.tube(K.curve([[SX,.16,SZ+.02],[SX+.02,.7,SZ],[SX-.02,1.3,SZ+.01],[SX+.01,1.84,SZ]],4),[.03,.036,.04,.042,.05],4),{c:PAL.woodD,c2:PAL.wood});
  const pc={feu:PAL.iron,eau:P.light,bois:PAL.bark,terre:PAL.stoneD,elec:PAL.bronze}[el]||PAL.iron,pr={feu:[.2,.2,.3],eau:[.22,.1,.36],bois:[.16,.2,.24],terre:[.2,.24,.2],elec:[.22,.22,.34]}[el]||[.2,.2,.3];
  staff.group({p:[SX+.01,1.84,SZ]},b=>{for(let k=0;k<3;k++){const a=k/3*TAU+.5;b.add(K.tube([[0,-.04,0],[S(a)*pr[0],.06,C(a)*pr[0]],[S(a)*pr[1],pr[2],C(a)*pr[1]]],[.04,.035,0],4),{c:pc,c2:K.shade(pc,1.4)});}
    SH.motif(b,el,{p:[0,.04,0],s:.62});});
  const OP=[.8,1.56,.8];orb.add(K.dod(.1),{p:OP,c:P.main,c2:P.glow,ch:'g',jit:.14});
  for(let k=0;k<3;k++){const a=k/3*TAU+.4;orb.add(K.tet(.035),{p:[OP[0]+S(a)*.17,OP[1]+C(a*2)*.07,OP[2]+C(a)*.17],r:[a,a*2,0],c:P.glow,ch:'g',jit:0});}
  const X={feu:()=>hat(b=>{[[0,.1,0,.24],[.05,.06,.04,.15],[-.04,.05,-.04,.13]].forEach(q=>b.add(K.cone(.055,q[3],5),{p:[TP[0]+q[0],TP[1]+q[1],TP[2]+q[2]],c:EL.feu.main,c2:EL.feu.glow,ch:'g',jit:0}));   // la pointe du chapeau brûle
      for(let i=0;i<4;i++){const a=1+i*1.5;b.add(K.tet(.03),{p:[S(a)*.5,.02,C(a)*.5],r:[a,a,0],c:PAL.lava,ch:'g',jit:0});}}),                                                    // braises sur le bord
    eau:()=>hat(b=>{b.add(K.lathe([[0,0],[.05,.04],[.035,.1],[0,.18]],5),{p:[TP[0],TP[1]-.2,TP[2]],c:P.light,c2:P.glow,ch:'s',flat:false,jit:0});                               // goutte qui perle à la pointe
      fan(b,[.02,.4,-.2],[[0,.12,-.3],[0,.3,-.58],[.01,.36,-.42],[.02,.52,-.64],[.04,.52,-.46],[.08,.7,-.62],[.1,.68,-.4]],P.main,P.glow);}),                                                                              // nageoire dorsale du chapeau
    bois:()=>hat(b=>{leaf(b,{p:TP,r:[0,0,-.9],s:.24,c:P.main,c2:P.glow});leaf(b,{p:TP,r:[-.6,0,.2],s:.2,c:P.main,c2:P.light});                                                    // feuilles à la pointe, champignon sur le bord
      b.add(K.cyl(.025,.03,.1,4),{p:[-.44,.04,.14],c:PAL.cream}).add(K.cone(.08,.07,5),{p:[-.44,.12,.14],c:PAL.cloth,c2:PAL.cream});}),
    terre:()=>hat(b=>{b.add(K.oct(.05),{p:[TP[0]+.03,TP[1]+.02,TP[2]-.03],r:[0,0,-1.1],s:[1,3,1],c:P.main,c2:P.glow,ch:'s'});                                                    // cristal à la pointe, éclats sur le bord
      [[-.46,.06,.1,.5],[.4,.08,-.3,-.4],[-.3,.1,-.42,.2]].forEach(q=>b.add(K.oct(.05),{p:[q[0],q[1],q[2]],r:[q[3],0,q[3]],s:[1,2.2,1],c:PAL.stoneD,c2:P.light,ch:'s'}));}),
    elec:()=>hat(b=>{b.add(K.oct(.045),{p:TP,c:PAL.steel,ch:'s'});zap(b,TP,[.36,.2,-.3],3,.16,.014,EL.elec.light);                                                                // pointe de métal, arc, bobine autour du chapeau
      b.add(K.cyl(.2,.215,.045,6,{open:true}),{p:[.02,.44,-.08],r:[-.44,0,-.1],c:PAL.bronze,ch:'s'}).add(K.cyl(.14,.155,.045,6,{open:true}),{p:[.07,.62,-.2],r:[-.71,0,-.44],c:PAL.bronze,ch:'s'});})};
  (X[el]||X.feu)();
  return{parts:[{name:'body',b:body},{name:'staff',b:staff,parent:'body',pivot:[.32,1.18,0],anim:[{k:'rot',axis:'x',amp:.2,sp:3}]},
      {name:'orb',b:orb,parent:'staff',pivot:OP,anim:[{k:'pos',axis:'y',amp:.12,sp:3}]}],
    bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:1,barY:2.7,r:.75,muzzle:OP};};

const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const cen=q=>{const c=[0,0,0];for(const p of q)for(let a=0;a<3;a++)c[a]+=p[a]/q.length;return c;};
const onL=(R,kf,u,off)=>{kf=Math.max(0,Math.min(R.length-1,kf));const k=Math.min(R.length-2,Math.floor(kf)),t=kf-k,n=R[0].length,fu=Math.floor(u),f=u-fu,i=((fu%n)+n)%n,j=(i+1)%n,
    pt=q=>[0,1,2].map(a=>q[i][a]+(q[j][a]-q[i][a])*f),A=pt(R[k]),B=pt(R[k+1]),cA=cen(R[k]),cB=cen(R[k+1]),p=[0,1,2].map(a=>A[a]+(B[a]-A[a])*t),nn=nrm([0,1,2].map(a=>p[a]-cA[a]-(cB[a]-cA[a])*t)),d=off||0;
  return{p:[p[0]+nn[0]*d,p[1]+nn[1]*d,p[2]+nn[2]*d],n:nn,r:[Math.atan2(nn[2],nn[1]),0,-Math.asin(nn[0])]};};
const band=(b,R,k0,u0,k1,u1,w,o={})=>{let ts=[0,1];const cut=(a,z)=>{if(z!==a)for(let q=Math.ceil(Math.min(a,z));q<=Math.max(a,z);q++)ts.push((q-a)/(z-a));};cut(k0,k1);cut(u0,u1);
  ts=ts.filter(x=>x>=0&&x<=1).sort((x,y)=>x-y).filter((x,i,a)=>!i||x-a[i-1]>.002);const off=o.off===undefined?.012:o.off,Q=(s,g)=>onL(R,k0+(k1-k0)*s+g*w[0],u0+(u1-u0)*s+g*w[1],off);
  for(let i=0;i<ts.length-1;i++){const A=Q(ts[i],-1).p,B=Q(ts[i],1).p,D=Q(ts[i+1],1).p,E=Q(ts[i+1],-1).p,m=Q((ts[i]+ts[i+1])/2,0).n,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=E[0]-A[0],vy=E[1]-A[1],vz=E[2]-A[2];
    b.add(K.face((uy*vz-uz*vy)*m[0]+(uz*vx-ux*vz)*m[1]+(ux*vy-uy*vx)*m[2]<0?[E,D,B,A]:[A,B,D,E]),{c:o.c,c2:o.c2,ch:o.ch,jit:o.jit});}};
const limb=(b,pa,rd,n,c,up)=>{const R=sweep(pa,n,k=>rd[k],up);loft(b,R,{c:k=>c[Math.min(c.length-1,k)],cap0:true,cap1:true});return R;};
const trunk=(b,n,sp,col,ch)=>{const R=sp.map(q=>ring(n,a=>[S(a)*q[1],q[0],q[4]+C(a)*(C(a)>0?q[2]:q[3])]));loft(b,R,{c:col,cap0:true,cap1:true,ch});return R;};
const sheet=(b,rows,c,ch)=>{for(let k=0;k<rows.length-1;k++)for(let j=0;j<rows[k].length-1;j++){const A=rows[k][j],B=rows[k+1][j],D=rows[k+1][j+1],E=rows[k][j+1],up=A[1]+E[1]>=B[1]+D[1];
    b.add(K.face([A,B,D,E],{dbl:true}),{c:c(up?k+1:k),c2:c(up?k:k+1),ch});}};
const MET={feu:[PAL.iron,PAL.ironL],eau:[PAL.steel,PAL.ice],bois:[PAL.bark,PAL.woodL],terre:[PAL.stoneD,PAL.stoneL],elec:[PAL.bronze,PAL.bronzeL]};
const HORN={feu:[PAL.black,PAL.boneD],eau:[EL.eau.dark,EL.eau.glow],bois:[PAL.barkD,PAL.woodL],terre:[PAL.stoneDD,PAL.stoneL],elec:[PAL.iron,PAL.steel]};
const spire=(b,el,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{const E=EL[el]||EL.feu;
  if(el==='eau'){fan(b,[0,0,0],[[0,.5,.26],[0,1,-.12],[0,.62,-.3],[0,.78,-.5],[0,.3,-.56],[0,0,-.4]],E.main,E.glow);b.add(K.cone(.05,1,3),{p:[0,.5,-.06],r:[-.12,0,0],c:E.dark,c2:E.light});}
  else if(el==='bois'){b.add(K.tube([[0,0,0],[.04,.4,.02],[-.05,.72,.06],[0,.95,0]],[.09,.07,.05,.02],4),{c:PAL.barkD,c2:PAL.bark}).add(K.tube([[.03,.4,.02],[.24,.58,.04],[.3,.78,0]],[.045,.035,.012],3),{c:PAL.bark});
    leaf(b,{p:[0,.93,0],r:[.4,0,.3],s:.36,c:E.main,c2:E.glow});leaf(b,{p:[.3,.76,0],r:[-.3,0,-.8],s:.3,c:E.dark,c2:E.light});}
  else if(el==='terre'){b.add(K.cyl(.12,.17,.6,5),{p:[0,.3,0],c:PAL.stoneD,c2:E.main,ch:'s'}).add(K.cone(.12,.4,5),{p:[0,.8,0],c:E.main,c2:E.glow,ch:'s'}).add(K.oct(.09),{p:[.16,.2,.05],r:[0,0,-.5],s:[1,2.6,1],c:E.dark,c2:E.light,ch:'s'});}
  else if(el==='elec'){b.add(K.cyl(.035,.06,.86,4,{open:true}),{p:[0,.43,0],c:PAL.iron,c2:PAL.steel,ch:'s'});for(let k=0;k<2;k++)b.add(K.cyl(.13,.13,.08,5),{p:[0,.32+k*.2,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.oct(.1),{p:[0,.93,0],c:E.light,c2:E.glow,ch:'g',jit:.1});}
  else{b.add(K.cyl(.13,.2,.3,5),{p:[0,.15,0],c:PAL.black,c2:E.deep});[[0,0,.7,0],[.07,.03,.42,.6],[-.06,-.04,.36,-.7]].forEach(q=>b.add(K.cone(.13,q[2],5),{p:[q[0],.26+q[2]/2,q[1]],r:[0,q[3],q[3]*.15],c:E.main,c2:E.glow,ch:'g',jit:0}));}});
const stud=(b,el,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{const E=EL[el]||EL.feu;
  if(el==='eau')b.add(K.cone(.07,.1,5),{p:[0,.04,0],c:E.light,c2:E.glow,ch:'s'});
  else if(el==='bois'){b.add(K.cyl(.02,.028,.09,4),{p:[0,.045,0],c:PAL.cream}).add(K.cone(.075,.06,5),{p:[0,.11,0],c:PAL.cloth,c2:PAL.cream});}
  else if(el==='terre')b.add(K.oct(.05),{p:[0,.05,0],s:[1,2.2,1],c:E.main,c2:E.glow,ch:'s'});
  else if(el==='elec')b.add(K.cyl(.04,.055,.05,5),{p:[0,.02,0],c:PAL.steel,ch:'s'});
  else b.add(K.oct(.06),{p:[0,.01,0],c:PAL.lava,c2:E.glow,ch:'g',jit:.12});});
const vein=(b,el,R,pts,w)=>{const E=EL[el]||EL.feu,o={feu:{c:PAL.lava,c2:E.glow,ch:'g'},eau:{c:E.light,c2:E.glow,ch:'s'},bois:{c:PAL.moss,c2:PAL.leafL},terre:{c:0xffb347,c2:E.glow,ch:'s'},elec:{c:E.light,c2:E.glow,ch:'g'}}[el]||{c:PAL.lava,ch:'g'};
  for(let i=0;i<pts.length-1;i++)band(b,R,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],w,o);};
const pauldron=(b,el,M,p,s)=>b.group({p,r:[0,0,-.42],s},b=>{const pl=[[0,.06],[.36,-.04],[.43,.01],[.3,.24],[0,.35]];
  b.add(K.lathe(pl,8),{c:M[0],c2:M[1],ch:'s',ao:.2}).add(K.lathe(pl,8),{p:[.25,-.2,0],r:[0,0,-.55],s:.8,c:M[0],c2:M[1],ch:'s',ao:.2});
  for(let i=0;i<6;i++){const a=i/6*TAU+.5;b.add(K.tet(.04),{p:[S(a)*.39,.07,C(a)*.39],c:PAL.bronzeL,ch:'s'});}
  for(const z of[-.2,.2])b.add(K.cone(.06,.26,5),{p:[.12,.3,z],r:[z*2,0,-.5],c:M[1],c2:PAL.steel,ch:'s'});
  spire(b,el,{p:[-.04,.3,0],r:[0,0,.25],s:.6});});
const fist=(b,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{b.add(K.dod(.28),{s:[1,.92,1.08],c:o.c,c2:o.c2});
  for(let k=0;k<4;k++){const x=(k-1.5)*.125;b.add(K.box(.115,.2,.16,.85,.85),{p:[x,-.15,.2],r:[.5,0,0],c:o.c,c2:o.c2}).add(K.cone(.05,.14,4),{p:[x,.03,.34],r:[PI/2,0,0],c:o.m[1],ch:'s'});}
  b.add(K.box(.54,.1,.1),{p:[0,.02,.27],c:o.m[0],ch:'s'}).add(K.box(.13,.13,.26,.8,.8),{p:[-.27,-.06,.1],r:[0,-.5,0],c:o.c,c2:o.c2});});
const horn=(b,pts,r0,o)=>{const q=K.curve(pts,7);b.add(K.tube(q,q.map((_,i)=>i===7?0:r0*(1-i/7.7)*(i%2?1.1:1)),5),o);};

MODELS['boss.1']=ctx=>{const P=ctx.P,el=ctx.el,M=MET[el]||MET.feu,hc=HORN[el]||HORN.feu,body=K.make(41),jaw=K.make(42),aL=K.make(43),aR=K.make(44);
  body.sym(sd=>body.group({s:[sd,1,1]},b=>{const L=limb(b,[[.3,1.04,0],[.39,.82,.08],[.46,.6,.14],[.46,.4,.05],[.44,.2,.03]],[.3,.29,.22,.24,.18],8,[P.dark,P.main,P.dark,P.dark,P.deep],[0,0,1]);
    b.add(K.box(.42,.22,.5,.8,.75),{p:[.45,.11,.06],c:P.deep,c2:P.dark});
    for(const j of[-1,0,1])b.group({p:[.45+j*.135,0,.26],r:[0,j*.22+.08,0]},b=>b.add(K.box(.13,.16,.26,.85,.7),{p:[0,.08,.1],c:P.deep,c2:P.dark}).add(K.cone(.058,.22,4),{p:[0,.075,.3],r:[1.78,0,0],c:PAL.boneD,c2:PAL.bone,jit:0}));
    b.add(K.cone(.07,.18,4),{p:[.45,.1,-.24],r:[-1.9,0,0],c:PAL.boneD,jit:0});
    b.add(K.cyl(.215,.23,.1,8,{open:true}),{p:[.44,.25,.03],c:M[0],c2:M[1],ch:'s'}).add(K.cyl(.255,.265,.07,8,{open:true}),{p:[.46,.47,.06],c:PAL.woodD});
    b.add(K.box(.3,.3,.12,.55,.6),{p:[.46,.62,.32],r:[.2,0,0],c:M[0],c2:M[1],ch:'s'}).add(K.cone(.07,.26,5),{p:[.46,.68,.46],r:[1.2,0,0],c:M[1],ch:'s'});
    b.add(K.box(.24,.26,.07,.8,1),{p:[.46,.4,.27],r:[.28,0,0],c:M[0],c2:M[1],ch:'s'});
    vein(b,el,L,[[.3,6.6],[1.2,5.8],[2,6.5]],[0,.12]);const s=onL(L,1,.6,0);stud(b,el,{p:s.p,r:s.r,s:1.5});}));
  const TR=trunk(body,12,[[.86,.36,.3,.3,0],[1,.5,.4,.38,0],[1.14,.53,.44,.4,.02],[1.36,.58,.54,.44,.06],[1.62,.72,.5,.5,.1],[1.84,.74,.42,.52,.13],[1.98,.42,.34,.4,.18]],
    (k,i)=>K.mix([P.dark,P.dark,P.dark,P.main,P.main,P.main,P.dark][k],P.light,k>1&&k<6?(i===0||i===11?.6:i===1||i===10?.25:0):0));
  band(body,TR,2.1,10.7,5.3,13.5,[0,.3],{c:PAL.woodD,c2:PAL.wood,off:.02});band(body,TR,2.1,1.3,5.3,-1.5,[0,.3],{c:PAL.woodD,c2:PAL.wood,off:.025});
  {const s=onL(TR,3.72,0,.03);body.add(K.cyl(.1,.1,.05,6),{p:s.p,r:s.r,c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});}
  band(body,TR,2.7,.3,3.1,1.5,[.07,0],{c:P.deep});
  body.add(K.cyl(.55,.57,.17,12,{open:true}),{p:[0,1.12,.03],s:[1,1,.8],c:PAL.woodD,c2:PAL.wood});
  for(let i=1;i<12;i++){const s=onL(TR,1.9,i,.045);body.add(K.tet(.045),{p:s.p,r:[i,i,0],c:PAL.bronzeL,ch:'s'});}
  body.group({p:[0,1.1,.5]},b=>{b.add(K.dod(.16),{s:[1,.95,.8],c:PAL.boneD,c2:PAL.bone}).add(K.box(.17,.09,.1,.8,.9),{p:[0,-.15,.02],c:PAL.boneD});
    b.sym(sd=>b.add(K.oct(.05),{p:[sd*.065,.02,.115],c:P.main,c2:P.glow,ch:'g',jit:0}).add(K.cone(.045,.2,4),{p:[sd*.17,.1,0],r:[0,0,-sd*.9],c:PAL.boneD,c2:PAL.bone}));
    for(const x of[-.05,0,.05])b.add(K.tet(.03),{p:[x,-.1,.07],c:PAL.white,jit:0});});
  const hide=K.mix(PAL.dirtD,P.deep,.35);
  body.add(K.prism([[-.22,0],[.22,0],[.26,.42],[0,.62],[-.26,.42]],.035),{p:[0,1.04,.4],r:[PI/2-.1,0,0],c:hide,c2:PAL.dirt});SH.gem(body,{p:[0,.78,.5],s:.15,c:P.main});
  body.add(K.prism([[-.24,0],[.24,0],[.28,.4],[0,.56],[-.28,.4]],.035),{p:[0,1.04,-.4],r:[PI/2+.1,0,0],c:hide,c2:PAL.dirt});
  body.sym(sd=>{body.add(K.box(.34,.38,.06,.7,1),{p:[sd*.53,.9,.04],r:[0,sd*PI/2,-sd*.12],c:M[0],c2:M[1],ch:'s'});
    for(const z of[-.1,.1])body.add(K.tet(.035),{p:[sd*.565,1,z],c:PAL.bronzeL,ch:'s'});
    body.group({s:[sd,1,1]},b=>pauldron(b,el,M,[.86,1.84,.1],1));});
  body.add(K.ico(.31,1),{p:[0,2.02,.44],s:[1.1,.96,1],c:P.main,c2:P.light}).add(K.box(.3,.2,.24,.8,.75),{p:[0,1.93,.72],r:[.1,0,0],c:P.main,c2:P.light}).add(K.box(.5,.12,.3,.9,.9),{p:[0,1.84,.6],c:P.dark});
  body.sym(sd=>{SH.eye(body,{p:[sd*.15,2.06,.69],r:.07,rot:[0,sd*.25,0]});
    body.add(K.box(.3,.13,.22,.85,.7),{p:[sd*.16,2.16,.64],r:[.3,sd*.2,-sd*.36],c:P.dark,c2:P.main}).add(K.oct(.035),{p:[sd*.07,1.93,.84],c:P.deep,jit:0});
    body.add(K.prism([[0,0],[.34,.12],[.3,.2],[.2,.2],[.08,.3]],.05),{p:[sd*.3,2.04,.4],r:[PI/2,sd>0?0:PI,sd*.4],c:P.main,c2:P.dark});
    for(const x of[.08,.19])body.add(K.cone(.04,.12,4),{p:[sd*x,1.75,.7],r:[PI,0,0],c:PAL.white,jit:0});
    horn(body,[[sd*.24,2.2,.4],[sd*.52,2.3,.34],[sd*.74,2.42,.46],[sd*.72,2.58,.68]],.125,{c:hc[0],c2:hc[1]});
    body.add(K.cyl(.125,.135,.06,6,{open:true}),{p:[sd*.36,2.245,.375],r:[0,0,-sd*1.2],c:M[1],ch:'s'});});
  body.add(K.torus(.07,.016,4,7),{p:[0,1.85,.86],r:[.2,0,0],c:PAL.gold,ch:'s'});SH.motif(body,el,{p:[0,2.28,.4],s:.6});
  jaw.add(K.box(.52,.2,.42,.9,.88),{p:[0,1.66,.6],c:P.dark,c2:P.main}).add(K.box(.3,.12,.22,.8,.8),{p:[0,1.52,.72],r:[PI,0,0],c:P.dark});
  jaw.sym(sd=>{jaw.add(K.tube(K.curve([[sd*.2,1.7,.74],[sd*.28,1.86,.85],[sd*.31,2,.87],[sd*.27,2.1,.8]],5),[.075,.07,.06,.045,.03,0],5),{c:PAL.boneD,c2:PAL.bone});
    for(const x of[.05,.13])jaw.add(K.cone(.035,.1,4),{p:[sd*x,1.8,.77],c:PAL.white,jit:0});});
  const arm=b=>{const U=limb(b,[[.86,1.82,.1],[.98,1.52,.04],[1.04,1.24,0]],[.25,.27,.2],8,[P.main,P.main,P.dark],[0,0,1]),F=limb(b,[[1.04,1.26,0],[1.05,1.02,.1],[1.02,.8,.2]],[.2,.28,.24],8,[P.dark,P.main,P.dark],[0,0,1]);
    b.add(K.dod(.2),{p:[1.05,1.25,-.03],c:P.dark}).add(K.cone(.08,.26,5),{p:[1.08,1.22,-.24],r:[-1.9,0,0],c:PAL.boneD,c2:PAL.bone});
    b.add(K.cyl(.265,.285,.2,8),{p:[1.025,.84,.18],r:[.4,0,0],c:M[0],c2:M[1],ch:'s'});
    for(let i=0;i<4;i++)b.group({p:[1.025,.84,.18],r:[.4,i/4*TAU+.4,0]},b=>b.add(K.cone(.05,.14,4),{p:[0,0,.31],r:[PI/2,0,0],c:M[1],ch:'s'}));
    fist(b,{p:[1,.56,.3],r:[.35,0,0],c:P.dark,c2:P.main,m:M});
    vein(b,el,U,[[.3,6.3],[1,5.6],[1.8,6.3]],[0,.13]);vein(b,el,F,[[.2,6],[1,6.6],[1.7,5.9]],[0,.13]);
    const s=onL(F,1,4.6,0);stud(b,el,{p:s.p,r:s.r,s:1.5});
    if(el==='eau')fan(b,[1.1,1.2,-.1],[[1.22,1.32,-.5],[1.32,1.02,-.58],[1.22,.82,-.38],[1.1,.8,-.12]],P.main,P.glow);};
  arm(aL);aR.group({s:[-1,1,1]},arm);
  [[0,1.92,-.3,.85],[0,1.64,-.42,.7],[0,1.38,-.4,.5]].forEach(q=>spire(body,el,{p:[q[0],q[1],q[2]],r:[-.95,0,0],s:q[3]}));
  body.sym(sd=>{const u=x=>sd>0?x:12-x;spire(body,el,{p:[sd*.4,1.84,-.34],r:[-.8,0,-sd*.5],s:.5});
    vein(body,el,TR,[[5.6,u(1.5)],[4.8,u(1.2)],[4.2,u(1.9)],[3.4,u(1.4)],[2.6,u(1.8)]],[0,.09]);vein(body,el,TR,[[5.5,u(5.2)],[4.5,u(4.6)],[3.5,u(5)],[2.4,u(4.5)]],[0,.09]);
    for(const q of[[4.5,4],[4.6,2.6]]){const s=onL(TR,q[0],u(q[1]),0);stud(body,el,{p:s.p,r:s.r,s:1.6});}});
  return{parts:[{name:'body',b:body},{name:'jaw',b:jaw,parent:'body',pivot:[0,1.84,.42],anim:[{k:'rot',axis:'x',amp:.09,sp:2.5,base:.07}]},
      {name:'armL',b:aL,parent:'body',pivot:[.86,1.8,.1],anim:[{k:'rot',axis:'x',amp:.3,sp:2.5}]},{name:'armR',b:aR,parent:'body',pivot:[-.86,1.8,.1],anim:[{k:'rot',axis:'x',amp:.3,sp:2.5,ph:PI}]}],
    bake:{ground:.2,groundH:.7},scale:.92,barY:2.75,r:1.25};};

MODELS['boss.2']=ctx=>{const P=ctx.P,el=ctx.el,M=MET[el]||MET.feu,hc=HORN[el]||HORN.feu,body=K.make(51),aL=K.make(52),aR=K.make(53),rg=K.make(54),br=K.mix(PAL.white,P.glow,.5),gold={c:PAL.goldD,c2:PAL.gold,ch:'s',off:.03};
  const N=16,rr=(y,rx,rz,w)=>ring(N,(a,i)=>{const f=1+(i%2?-w:w);return[S(a)*rx*f,y,C(a)*rz*f];});
  const RB=[rr(.02,.62,.58,.09),rr(.16,.58,.54,.08),rr(.6,.47,.43,.04),rr(1,.38,.33,0),rr(1.3,.42,.33,0),rr(1.56,.46,.31,0),rr(1.72,.2,.2,0)];
  loft(body,RB.slice(0,2),{c:PAL.goldD,ch:'s',cap0:true});loft(body,RB.slice(1),{c:k=>[P.deep,P.dark,P.dark,P.main,P.main,P.dark][k],cap1:true});
  loft(body,[ring(N,(a,i)=>{const t=i%2?.2:0;return[S(a)*(.55+t*.25),.64-t,C(a)*(.51+t*.25)];}),rr(1.02,.4,.35,0)],{c:k=>[P.light,P.main][k]});
  body.group({p:[0,1.01,.375],r:[PI/2-.44,0,0]},b=>{b.add(K.prism([[-.2,0],[.2,0],[.24,.5],[0,.68],[-.24,.5]],.03),{c:P.deep,c2:P.dark}).add(K.box(.46,.04,.06),{p:[0,.02,.03],c:PAL.goldD,c2:PAL.gold,ch:'s'});
    [.17,.34,.5].forEach((z,k)=>b.add(K.oct(.065-k*.01),{p:[0,.036,z],s:[1,.25,1.5],c:P.main,c2:P.glow,ch:'g',jit:0}));});
  for(let i=0;i<N;i+=2){const s=onL(RB,.5,i,.02);body.add(K.oct(.05),{p:s.p,r:s.r,s:[1,.3,1.3],c:P.main,c2:P.glow,ch:'g',jit:0});}                                   // runes serties dans le galon
  body.add(K.cyl(.41,.4,.1,N,{open:true}),{p:[0,1.03,0],s:[1,1,.88],c:PAL.goldD,c2:PAL.gold,ch:'s'});SH.gem(body,{p:[0,1.03,.38],s:.2,c:P.main});
  body.sym(sd=>body.group({p:[sd*.34,.86,.27]},b=>{b.add(K.cyl(.012,.012,.2,3),{p:[0,.1,0],c:PAL.ironL}).add(K.dod(.085),{s:[1,1,.9],c:PAL.boneD,c2:PAL.bone});
    for(const x of[-.035,.035])b.add(K.oct(.026),{p:[x,.01,.07],c:P.glow,ch:'g',jit:0});}));
  const CU=trunk(body,10,[[1.08,.4,.36,.34,0],[1.3,.48,.39,.36,.01],[1.56,.53,.36,.35,.01],[1.7,.26,.24,.24,.01]],k=>K.mix(M[0],M[1],[.15,.5,.9,.5][k]),'s');
  body.sym(sd=>{band(body,CU,2.5,sd*1.7,1.25,0,[0,.16],gold);body.group({s:[sd,1,1]},b=>pauldron(b,el,M,[.52,1.64,0],.72));});
  {const s=onL(CU,1.25,0,.02);SH.gem(body,{p:s.p,s:.15,c:P.glow});}
  for(let i=0;i<10;i++){const s=onL(CU,.25,i+.5,.012);body.add(K.tet(.03),{p:s.p,r:[i,i,0],c:PAL.bronzeL,ch:'s'});}
  const cp=(y,R,sp,w,zz)=>{const o=[];for(let j=0;j<9;j++){const th=PI+(j/8-.5)*sp,f=1+(j%2?w:-w);o.push([S(th)*R*f,y+(zz&&j%2?zz:0),C(th)*R*f*.92-.04]);}return o;};
  sheet(body,[cp(2.16,.46,1.9,0,.14),cp(1.72,.33,2.3,0),cp(1.4,.52,2.7,.03),cp(.9,.66,2.8,.06),cp(.36,.8,2.7,.09),cp(.1,.9,2.6,.1,.2)],k=>[P.light,P.dark,P.dark,P.dark,P.main,P.light][k]);
  [[1.25,-.55,.1],[.98,-.6,.13],[.72,-.655,.1]].forEach(q=>body.add(K.oct(q[2]),{p:[0,q[0],q[1]],r:[.21,0,0],s:[1,1.5,.22],c:P.main,c2:P.glow,ch:'g',jit:0}));
  body.add(K.ico(.24,1),{p:[0,1.98,.05],s:[.95,1.12,1],c:P.dark,c2:P.main}).add(K.box(.38,.22,.16,.8,.9),{p:[0,2.06,.2],r:[-.12,0,0],c:PAL.boneD,c2:PAL.bone});
  body.add(K.box(.2,.2,.24,.75,.7),{p:[0,1.93,.3],r:[.35,0,0],c:PAL.boneD,c2:PAL.bone}).add(K.oct(.03),{p:[0,1.9,.43],s:[1.4,1,.6],c:P.deep,jit:0}).add(K.box(.26,.1,.22,.85,.85),{p:[0,1.79,.2],r:[PI,0,0],c:P.dark,c2:P.main});
  body.sym(sd=>{body.add(K.oct(.075),{p:[sd*.1,2.05,.265],s:[1.1,.9,.5],c:PAL.black,jit:0});body.group({p:[sd*.1,2.05,.29],r:[0,0,sd*.3],s:[1.2,.7,.7]},b=>SH.eye(b,{r:.05,glow:P.glow}));
    body.add(K.oct(.018),{p:[sd*.1,2.05,.327],s:[.5,1.5,.4],c:P.deep,ch:'g',jit:0});
    for(const x of[.04,.1,.16])body.add(K.cone(.022,.09,4),{p:[sd*x,1.845,.3-x*.5],r:[PI,0,0],c:PAL.white,jit:0});
    body.add(K.cone(.024,.09,4),{p:[sd*.11,1.83,.27],c:PAL.white,jit:0}).add(K.cone(.04,.2,4),{p:[sd*.2,1.92,.2],r:[PI-.5,0,sd*.3],c:PAL.boneD,c2:PAL.bone});
    body.group({s:[sd,1,1]},b=>b.add(K.prism([[0,0],[.4,.16],[.08,.2]],.04),{p:[.2,1.98,.04],r:[-PI/2,0,0],c:P.dark,c2:P.main}));});
  body.add(K.tube([[0,1.74,.26],[0,1.52,.4],[0,1.3,.44],[0,1.12,.41]],[.075,.065,.045,0],5),{c:K.shade(br,.8),c2:br});
  for(const q of[[1.5,.405,.075],[1.3,.44,.055]])body.add(K.cyl(q[2],q[2],.04,5,{open:true}),{p:[0,q[0],q[1]],r:[.4,0,0],c:PAL.gold,ch:'s'});
  body.add(K.cyl(.255,.27,.09,10,{open:true}),{p:[0,2.16,.05],c:PAL.goldD,c2:PAL.gold,ch:'s'});SH.gem(body,{p:[0,2.18,.31],s:.13,c:P.glow});
  body.sym(sd=>[[.55,.4,.34,2.62],[1.5,.52,.5,2.52],[2.5,.42,.36,2.44]].forEach(q=>{const x=sd*S(q[0]),z=C(q[0]);
    body.add(K.tube([[x*.2,2.14,.05+z*.2],[x*.34,2.27,.05+z*.34],[x*q[1],2.4,.05+z*q[1]],[x*q[2],q[3],.05+z*q[2]]],[.06,.052,.036,0],5),{c:hc[0],c2:hc[1]});}));
  const SX=.96,SZ=.5;limb(aL,[[.5,1.6,0],[.74,1.3,.1],[.9,1.3,.38]],[.15,.14,.16],7,[P.main,P.dark,P.deep],[0,1,0]);
  aL.add(K.cyl(.17,.18,.14,7),{p:[.84,1.3,.28],r:[PI/2,0,-.52],c:M[0],c2:M[1],ch:'s'}).add(K.dod(.11),{p:[SX-.01,1.31,SZ-.02],c:P.dark,c2:P.main});
  sheet(aL,[[[.7,1.2,.06],[.9,1.2,.4]],[[.74,.84,.2],[.78,.9,.27]]],k=>k?P.main:P.dark);
  aL.add(K.cyl(.045,.055,1.8,6),{p:[SX,1.1,SZ],c:PAL.woodD,c2:PAL.wood}).add(K.cone(.06,.14,6),{p:[SX,.19,SZ],r:[PI,0,0],c:M[0],ch:'s'});
  aL.group({p:[SX,0,SZ]},b=>{for(const y of[.6,1.5])b.add(K.cyl(.066,.066,.07,6,{open:true}),{p:[0,y,0],c:PAL.rope});
    b.add(K.box(.24,.24,.22,.9,.9),{p:[0,1.72,0],c:PAL.woodD,c2:PAL.wood}).add(K.box(.2,.05,.06),{p:[0,1.66,.1],c:PAL.black});                                   // tête du bas : gueule à crocs
    b.add(K.box(.2,.2,.2,.8,.8),{p:[0,1.95,0],c:PAL.wood,c2:PAL.plank}).add(K.cone(.07,.2,4),{p:[0,1.93,.17],r:[PI/2+.4,0,0],c:PAL.goldD,c2:PAL.gold,ch:'s'});     // tête du haut : rapace
    b.sym(sd=>{b.add(K.oct(.04),{p:[sd*.065,1.77,.115],c:P.main,c2:P.glow,ch:'g',jit:0}).add(K.cone(.025,.08,4),{p:[sd*.07,1.675,.13],c:PAL.bone,jit:0}).add(K.oct(.035),{p:[sd*.06,1.99,.1],c:P.main,c2:P.glow,ch:'g',jit:0});
      b.group({s:[sd,1,1]},b=>{b.add(K.prism([[0,0],[.42,.1],[.4,-.04],[.26,-.02],[.24,-.12],[.1,-.08]],.04),{p:[.1,1.96,.02],r:[-PI/2,0,0],c:P.dark,c2:P.light});    // ailes ouvertes
        b.add(K.cyl(.008,.008,.22,3),{p:[.44,1.86,0],c:PAL.rope});leaf(b,{p:[.44,1.76,0],r:[PI,0,0],s:.24,c:P.main,c2:P.glow});                                     // plume en pendeloque
        b.add(K.tube([[.08,2.04,0],[.25,2.14,0],[.23,2.38,0]],[.045,.04,0],5),{c:hc[0],c2:hc[1]});});});                                                           // cornes du sommet
    SH.motif(b,el,{p:[0,2.05,0],s:.75});});
  aR.group({s:[-1,1,1]},b=>{limb(b,[[.5,1.6,0],[.8,1.36,.12],[.92,1.6,.4]],[.15,.14,.13],7,[P.main,P.dark,P.deep],[0,1,0]);
    b.add(K.cyl(.15,.16,.14,7),{p:[.884,1.53,.316],r:[.86,0,-.315],c:M[0],c2:M[1],ch:'s'});sheet(b,[[[.76,1.3,.08],[.9,1.5,.36]],[[.8,.98,.2],[.84,1.06,.28]]],k=>k?P.main:P.dark);
    b.group({p:[.94,1.66,.46],r:[-.9,0,-.2]},b=>{b.add(K.dod(.1),{s:[1,.55,1.1],c:P.dark,c2:P.main});
      for(let k=0;k<4;k++){const u=k-1.5;b.group({p:[u*.05,0,.09],r:[PI/2-.5-Math.abs(u)*.1,0,-u*.3]},b=>b.add(K.cone(.028,.24,4),{p:[0,.12,0],c:P.main,c2:PAL.bone,jit:0}));}
      b.group({p:[-.1,0,0],r:[PI/2-.4,0,1.2]},b=>b.add(K.cone(.028,.16,4),{p:[0,.08,0],c:P.main,c2:PAL.bone,jit:0}));});
    SH.motif(b,el,{p:[.94,1.76,.52],s:.42});});
  rg.add(K.torus(1.32,.018,3,24),{p:[0,1.02,0],r:[PI/2,0,0],c:P.main,c2:P.glow,ch:'g',jit:0});
  for(let i=0;i<8;i++){const a=i/8*TAU,st=[PAL.stone,PAL.stoneL,PAL.stoneD][i%3],g={c:P.main,c2:P.glow,ch:'g',jit:0};
    rg.group({p:[S(a)*1.32,1.02+(i%2?.07:-.05),C(a)*1.32],r:[(i%3-1)*.12,a,i%2?.1:-.08]},b=>{b.add(K.box(.26,.5,.15,.72,.8),{c:K.shade(st,.82),c2:st,jit:.08}).add(K.box(.2,.1,.13,.8,.8),{p:[.02,-.29,0],r:[PI,0,.2],c:K.shade(st,.8)});
      for(const z of[.078,-.078]){const q=i%4;if(q===0)b.add(K.oct(.07),Object.assign({p:[0,.02,z],s:[1,1.5,.2]},g));
        else if(q===1)b.add(K.box(.03,.22,.02),Object.assign({p:[0,.04,z]},g)).add(K.oct(.03),Object.assign({p:[0,-.13,z],s:[1,1,.4]},g));
        else if(q===2)for(const t of[-.6,.6])b.add(K.box(.03,.16,.02),Object.assign({p:[t*.07,.03,z],r:[0,0,t]},g));
        else b.add(K.box(.03,.22,.02),Object.assign({p:[0,.02,z]},g)).add(K.box(.14,.03,.02),Object.assign({p:[0,.06,z]},g));}});}
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;rg.add(K.tet(.05),{p:[S(a)*1.3,1.02+(i%2?-.12:.14),C(a)*1.3],r:[a,i,0],c:PAL.stoneD,c2:PAL.stoneL});}
  for(let i=0;i<4;i++){const u=2.6+i*3.6;vein(body,el,RB,[[1.05,u],[1.4,u+.4],[1.8,u-.2],[2.15,u+.2]],[0,.1]);}
  body.sym(sd=>{spire(body,el,{p:[sd*.3,1.66,-.3],r:[-.6,0,-sd*.35],s:.75});const s=onL(CU,1.6,sd*1.5,0);stud(body,el,{p:s.p,r:s.r,s:1.3});});
  return{parts:[{name:'body',b:body},{name:'armL',b:aL,parent:'body',pivot:[.5,1.58,0],anim:[{k:'rot',axis:'x',amp:.26,sp:2.5}]},{name:'armR',b:aR,parent:'body',pivot:[-.5,1.58,0],anim:[{k:'rot',axis:'x',amp:.3,sp:2.5,ph:PI}]},
      {name:'ring',b:rg,parent:'body',pivot:[0,1.02,0],anim:[{k:'rot',axis:'y',spin:true,sp:.8}]}],
    bake:{ground:.2,groundH:.7},scale:.92,barY:2.55,r:1,ringR:1.21};};

const ELS=['feu','eau','bois','terre','elec'];
MODELS['boss.3']=ctx=>{const P=ctx.P,el=ctx.el,Z=.875,ST=[K.mix(PAL.stoneD,P.dark,.4),K.mix(PAL.stoneL,P.light,.35)],SM=K.mix(PAL.stone,P.main,.35),GD=[PAL.goldD,PAL.gold],body=K.make(61),aL=K.make(62),aR=K.make(63),ob=K.make(64),ht=K.make(65),gl={c:P.main,c2:P.glow,ch:'g',jit:0},HP=[0,1.64,.6];
  body.group({s:Z},()=>{
  body.sym(sd=>body.group({s:[sd,1,1]},b=>{const X=.42;SH.blockWall(b,{p:[X,0,.04],w:.66,h:.22,d:.72,rows:2,cols:3,c:SM});
    for(const j of[-1,0,1])b.add(K.box(.17,.17,.22,.85,.7),{p:[X+j*.2,.085,.48],c:ST[0],c2:SM}).add(K.cone(.06,.16,4),{p:[X+j*.2,.07,.63],r:[1.7,0,0],c:GD[0],c2:GD[1],ch:'s'});
    b.add(K.cyl(.32,.36,.1,10),{p:[X,.27,0],c:ST[0],c2:SM});
    const F=[.32,.66,1].map((y,k)=>ring(12,(a,i)=>{const r=[.28,.262,.28][k]*(i%2?.9:1);return[X+S(a)*r,y,C(a)*r];}));loft(b,F,{c:k=>[ST[0],SM,ST[1]][k]});
    b.add(K.cyl(.3,.3,.11,12,{open:true}),{p:[X,.66,0],c:PAL.stoneDD,c2:ST[0]});
    for(let i=0;i<6;i++){const a=i/6*TAU+.26;b.add(K.oct(.045),Object.assign({p:[X+S(a)*.305,.66,C(a)*.305],r:[0,a,0],s:[1,1.1,.3]},gl));}
    b.add(K.cyl(.37,.29,.12,10),{p:[X,1.02,0],c:SM,c2:ST[1]}).add(K.box(.7,.08,.7),{p:[X,1.11,0],c:ST[1]});
    vein(b,el,F,[[.1,1.2],[.6,1.9],[1.2,1.3],[1.9,1.8]],[0,.14]);vein(b,el,F,[[.2,4.4],[.9,5.1],[1.8,4.5]],[0,.14]);
    const s=onL(F,1.5,3,0);stud(b,el,{p:s.p,r:s.r,s:1.6});}));
  SH.bricks(body,{r:.6,h:.2,rows:1,n:10,y:1.14,d:.2,c:SM});
  body.group({p:[0,1.24,.6]},b=>{b.add(K.cyl(.19,.19,.06,10),{r:[PI/2,0,0],c:GD[0],c2:GD[1],ch:'s'});
    ELS.forEach((e,i)=>{const a=i/5*TAU;b.add(K.oct(.04),{p:[S(a)*.115,C(a)*.115,.035],s:[1,1,.5],c:EL[e].main,c2:EL[e].glow,ch:'g',jit:0});});b.add(K.oct(.05),Object.assign({p:[0,0,.04],s:[1,1,.5]},gl));});
  for(const z of[.38,-.38])body.add(K.box(.36,.44,.08,.7,1),{p:[0,.93,z],r:[PI+(z>0?-.12:.12),0,0],c:ST[0],c2:ST[1]});
  body.add(K.oct(.07),Object.assign({p:[0,.95,.435],s:[1,1.5,.25]},gl));
  const TR=trunk(body,12,[[1.06,.5,.44,.42,0],[1.2,.54,.46,.44,0],[1.42,.64,.48,.46,.02],[1.66,.84,.5,.5,.04],[1.86,.8,.42,.46,.05],[1.98,.36,.3,.32,.06]],
    (k,i)=>K.mix([P.dark,P.dark,P.main,P.main,P.main,P.dark][k],P.light,k>0&&k<5&&(i===0||i===11)?.4:0));
  body.group({p:[0,1.64,.53]},b=>{b.add(K.cyl(.27,.27,.06,10),{r:[PI/2,0,0],c:PAL.black,c2:P.deep}).add(K.torus(.28,.065,5,10),{p:[0,0,.04],c:ST[0],c2:ST[1]});
    for(let i=0;i<5;i++){const a=i/5*TAU+.63;b.add(K.box(.09,.13,.1,.7,.8),{p:[S(a)*.3,C(a)*.3,.08],r:[0,0,PI-a],c:GD[0],c2:GD[1],ch:'s'});}});
  body.sym(sd=>{const u=x=>sd>0?x:12-x;for(const kv of[2.45,2.85,3.25])band(body,TR,kv,u(.95),kv+.12,u(2.4),[.09,0],{c:ST[1],c2:SM,off:.03});
    vein(body,el,TR,[[2.3,u(1)],[1.6,u(1.4)],[.9,u(.9)],[.2,u(1.3)]],[0,.1]);vein(body,el,TR,[[3.6,u(1.3)],[4.2,u(1.8)],[4.8,u(1.5)]],[0,.1]);vein(body,el,TR,[[4.5,u(4.3)],[3.5,u(4.7)],[2.4,u(4.3)],[1.2,u(4.8)]],[0,.1]);
    for(const q of[[2.2,2.6],[3.4,3.6],[1.4,4]]){const s=onL(TR,q[0],u(q[1]),0);stud(body,el,{p:s.p,r:s.r,s:1.7});}
    body.group({s:[sd,1,1]},b=>pauldron(b,el,ST,[.9,1.9,.02],1.2));spire(body,el,{p:[sd*.36,1.92,-.38],r:[-.6,0,-sd*.4],s:.7});});
  body.add(K.box(.9,.16,.16,.9,.8),{p:[0,1.9,.36],r:[-.35,0,0],c:SM,c2:ST[1]});
  [[1.4,.5,.42],[1.27,.475,.36]].forEach(q=>body.add(K.box(q[2],.12,.1,.9,.9),{p:[0,q[0],q[1]],c:ST[0],c2:SM}).add(K.tet(.035),{p:[0,q[0],q[1]+.06],c:GD[1],ch:'s'}));
  body.add(K.box(.86,.62,.12,.8,.85),{p:[0,1.6,-.48],r:[.08,0,0],c:ST[0],c2:ST[1]});
  ELS.forEach((e,i)=>{const a=i/5*TAU;body.add(K.oct(.06),{p:[S(a)*.2,1.6+C(a)*.2,-.55],s:[1,1.4,.3],c:EL[e].main,c2:EL[e].glow,ch:'g',jit:0});});
  spire(body,el,{p:[0,2,-.32],r:[-.5,0,0],s:.9});
  body.add(K.cyl(.3,.36,.12,10),{p:[0,1.99,.06],c:ST[0],c2:SM}).add(K.ico(.26,1),{p:[0,2.16,.1],s:[1,1.08,1],c:P.dark,c2:P.main});
  body.add(K.box(.5,.1,.2,.9,.75),{p:[0,2.28,.27],r:[.2,0,0],c:SM,c2:ST[1]}).add(K.box(.08,.26,.1,.8,.8),{p:[0,2.17,.36],c:SM,c2:ST[1]});
  body.add(K.box(.36,.16,.22,.85,.85),{p:[0,1.98,.24],r:[PI,0,0],c:ST[0],c2:SM}).add(K.box(.3,.07,.06),{p:[0,2.055,.345],c:PAL.black});
  body.sym(sd=>{body.add(K.box(.1,.34,.3,.85,.9),{p:[sd*.25,2.13,.12],c:ST[0],c2:ST[1]});
    body.group({p:[sd*.115,2.18,.33],r:[0,0,sd*.25],s:[1.2,.7,.7]},b=>SH.eye(b,{r:.055,glow:P.glow}));body.add(K.oct(.02),{p:[sd*.115,2.18,.372],s:[.5,1.5,.4],c:P.deep,ch:'g',jit:0});
    for(const x of[.045,.125])body.add(K.box(.06,.07,.05,.8,.8),{p:[sd*x,2.085,.365],r:[PI,0,0],c:PAL.bone,jit:0}).add(K.box(.06,.06,.05,.8,.8),{p:[sd*(x+.04),2.025,.37],c:PAL.bone,jit:0});});
  body.add(K.cyl(.28,.3,.1,10,{open:true}),{p:[0,2.37,.1],c:GD[0],c2:GD[1],ch:'s'});
  const i0=Math.max(0,ELS.indexOf(el));
  for(let i=0;i<5;i++){const e=ELS[(i0+i)%5],a=i/5*TAU,f=i?1:1.35;body.group({p:[S(a)*.29,2.4,.1+C(a)*.29],r:[0,a,0]},b=>
      b.add(K.box(.12,.18*f,.07,.25,1),{p:[0,.09*f,0],c:GD[0],c2:GD[1],ch:'s'}).add(K.oct(.07*f),{p:[0,.18*f+.05,0],s:[1,1.45,1],c:EL[e].main,c2:EL[e].glow,ch:'g',jit:.12}));}
  });
  ht.group({s:Z},()=>{ht.add(K.dod(.17),{p:HP,c:P.main,c2:P.glow,ch:'g',jit:.16});
    for(let i=0;i<5;i++){const a=i/5*TAU;ht.add(K.cone(.045,.16,4),{p:[HP[0]+S(a)*.2,HP[1]+C(a)*.2,HP[2]+.01],r:[0,0,-a],c:P.main,c2:P.glow,ch:'g',jit:0});}});
  const arm=b=>{const U=limb(b,[[.94,1.86,0],[1.05,1.58,0],[1.09,1.34,0]],[.27,.26,.2],8,[P.main,P.main,P.dark],[0,0,1]);
    b.add(K.dod(.21),{p:[1.1,1.32,-.02],c:ST[0],c2:ST[1]});
    const G=sweep([[1.09,1.3,0],[1.09,1.05,.06],[1.09,.8,.15]],12,(k,a,i)=>[.22,.3,.31][k]*(i%2?.92:1),[0,0,1]);loft(b,G,{c:k=>[ST[0],SM,ST[1]][k],cap0:true,cap1:true});
    for(const q of[[1.2,.02,.275],[.86,.13,.325]])b.add(K.cyl(q[2],q[2],.07,12,{open:true}),{p:[1.09,q[0],q[1]],r:[.33,0,0],c:GD[0],c2:GD[1],ch:'s'});
    for(let i=0;i<6;i++){const s=onL(G,1,i*2,.012);b.add(K.oct(.045),Object.assign({p:s.p,r:s.r,s:[1,.3,1.3]},gl));}
    fist(b,{p:[1.09,.56,.22],r:[.3,0,0],s:1.12,c:P.dark,c2:P.main,m:GD});
    vein(b,el,U,[[.2,6.2],[1,5.6],[1.8,6.3]],[0,.13]);const s=onL(G,.5,7,0);stud(b,el,{p:s.p,r:s.r,s:1.6});};
  aL.group({s:Z},arm);aR.group({s:[-Z,Z,Z]},arm);
  const OR=1.9/Z;ELS.forEach((e,i)=>ob.group({r:[0,i/5*TAU,0],s:Z},b=>{const E=EL[e];
    b.add(K.cyl(.2,.11,.14,6),{p:[0,1.5,OR],c:PAL.stoneD,c2:PAL.stoneL}).add(K.cyl(.215,.215,.04,6,{open:true}),{p:[0,1.55,OR],c:GD[0],c2:GD[1],ch:'s'}).add(K.cone(.09,.16,4),{p:[0,1.36,OR],r:[PI,0,0],c:PAL.stoneDD,c2:PAL.stoneD});
    SH.motif(b,e,{p:[0,1.57,OR],s:.95});
    b.group({r:[0,-PI/2,0]},b=>b.add(K.torus(OR,.022,3,6,.55),{p:[0,1.5,0],r:[PI/2,0,0],c:E.main,c2:E.glow,ch:'g',jit:0}));}));
  return{parts:[{name:'body',b:body},{name:'heart',b:ht,parent:'body',pivot:[HP[0]*Z,HP[1]*Z,HP[2]*Z],anim:['x','y','z'].map(axis=>({k:'scl',axis,amp:.1,sp:3.2}))},
      {name:'armL',b:aL,parent:'body',pivot:[.94*Z,1.84*Z,0],anim:[{k:'rot',axis:'x',amp:.3,sp:2.5}]},{name:'armR',b:aR,parent:'body',pivot:[-.94*Z,1.84*Z,0],anim:[{k:'rot',axis:'x',amp:.3,sp:2.5,ph:PI}]},
      {name:'orbs',b:ob,parent:'body',pivot:[0,1.55*Z,0],anim:[{k:'rot',axis:'y',spin:true,sp:1.1}]}],
    bake:{ground:.2,groundH:.7},scale:1,barY:2.85,r:1.05,orbR:1.9};};
}

{
const {PAL}=K;
MODELS['enemy.inc']=ctx=>{const m=MODELS['enemy.b'](ctx),P=ctx.P,body=m.parts[0].b,arms=m.parts[1].b,dk=K.mix(P.deep,PAL.black,.55);
  body.add(K.cyl(.34,.26,.7,7),{p:[0,1.2,-.62],r:[-.18,0,0],c:dk});                              // la hotte
  body.add(K.cyl(.37,.37,.08,7),{p:[0,1.56,-.68],r:[-.18,0,0],c:PAL.bone,jit:0});                 // son cerclage
  body.add(K.ico(.3,0),{p:[0,1.66,-.7],c:P.glow,jit:0});                                         // les braises
  for(const a of[[-.12,.5],[.14,.62],[0,.8]])body.add(K.cone(.11,a[1],5),{p:[a[0],1.8+a[1]/2,-.72],c:P.glow,c2:P.light,jit:0});   // les flammes
  body.sym(sd=>body.add(K.cone(.09,.42,5),{p:[sd*.34,2.42,-.05],r:[0,0,-sd*.5],c:dk,jit:0}));     // deux cornes
  arms.add(K.cyl(.045,.045,.8,5),{p:[.93,.85,.3],r:[.5,0,0],c:PAL.bone});                        // la torche, dans la main droite
  arms.add(K.cone(.13,.36,5),{p:[.93,1.32,.52],r:[.5,0,0],c:P.glow,c2:P.light,jit:0});
  m.scale=1.08;m.barY=3.1;m.r=.9;return m;};
}

{
const {PAL}=K,base=ctx=>{const m=MODELS['enemy.b'](ctx);return{m,P:ctx.P,body:m.parts[0].b,arms:m.parts[1].b};};
MODELS['enemy.soi']=ctx=>{const{m,P,body,arms}=base(ctx);
  body.add(K.torus(.46,.055,5,14),{p:[0,2.95,-.02],r:[Math.PI/2,0,0],c:P.glow,jit:0});
  body.add(K.ico(.36,1),{p:[0,1.35,-.62],s:[1,1.25,1],c:P.light,c2:P.glow});body.add(K.cone(.2,.45,6),{p:[0,1.95,-.62],c:P.light,jit:0});
  arms.add(K.ico(.24,1),{p:[.93,.5,.45],c:P.glow,jit:0});m.barY=3.3;return m;};
MODELS['enemy.bro']=ctx=>{const{m,P,body}=base(ctx),dk=K.mix(P.deep,PAL.black,.5);
  body.add(K.box(.62,.66,.34),{p:[0,1.25,-.62],c:dk});body.add(K.box(.3,.12,.06),{p:[0,1.4,-.81],c:P.glow,jit:0});
  body.add(K.cyl(.035,.045,.95,5),{p:[0,2.95,-.1],c:PAL.bone});body.add(K.oct(.17),{p:[0,3.52,-.1],c:P.glow,jit:0});
  body.sym(sd=>{body.add(K.cyl(.025,.025,.5,4),{p:[sd*.22,3.1,-.1],r:[0,0,-sd*.9],c:PAL.bone});body.add(K.oct(.09),{p:[sd*.43,3.27,-.1],c:P.light,jit:0});});
  m.barY=3.8;return m;};
MODELS['enemy.gol']=ctx=>{const{m,body}=base(ctx);
  body.sym(sd=>body.add(K.rock(.46,7,1),{p:[sd*.78,1.62,-.05],c:PAL.stone,c2:PAL.stoneD}));
  body.add(K.rock(.55,11,1),{p:[0,1.35,-.55],c:PAL.stoneD,c2:PAL.stoneDD});body.add(K.rock(.34,5,1),{p:[0,2.5,-.05],c:PAL.stoneL,c2:PAL.stone});
  m.scale=1.75;m.barY=5.7;m.r=1.5;return m;};
MODELS['enemy.ecl']=ctx=>{const{m,body}=base(ctx);body.add(K.rock(.3,3,1),{p:[0,2.4,-.05],c:PAL.stoneL,c2:PAL.stone});m.scale=.55;m.barY=1.95;m.r=.5;return m;};
MODELS['enemy.sem']=ctx=>{const{m,P,body}=base(ctx);
  body.add(K.cyl(.035,.05,.5,5),{p:[0,2.6,-.05],c:P.light});body.sym(sd=>body.add(K.cone(.16,.5,4),{p:[sd*.2,2.95,-.05],r:[0,0,-sd*1],c:P.glow,c2:P.light,jit:0}));
  body.add(K.ico(.4,1),{p:[0,1.25,-.62],s:[1,1.15,.9],c:PAL.woodL,c2:PAL.wood});for(const a of[[-.14,1.62],[.12,1.66],[0,1.72]])body.add(K.ico(.12,0),{p:[a[0],a[1],-.62],c:P.glow,jit:0});
  m.barY=3.3;return m;};
MODELS['enemy.tou']=ctx=>{const{m,P,body}=base({el:'vent',P:ctx.P}),sw=K.make(78);
  body.add(K.cone(.42,.9,7),{p:[0,1.3,-.66],r:[Math.PI,0,0],c:P.light,c2:P.glow});
  for(let i=0;i<3;i++)sw.add(K.torus(.85+i*.22,.05,4,16),{p:[0,.6+i*.75,0],r:[Math.PI/2+(i-1)*.18,0,(i-1)*.25],c:i%2?P.glow:P.light,jit:0});
  m.parts.push({name:'swirl',b:sw,parent:'body',pivot:[0,0,0],anim:[{k:'rot',axis:'y',spin:true,sp:5}]});m.barY=3.4;return m;};
MODELS['enemy.gra']=ctx=>{const P=ctx.P,body=K.make(77);
  body.add(K.ico(.5,1),{p:[0,.5,0],s:[1,1.3,1],c:PAL.woodL,c2:PAL.wood,ao:.15});body.add(K.cyl(.045,.06,.55,5),{p:[0,1.35,0],c:P.light});
  body.sym(sd=>body.add(K.cone(.17,.5,4),{p:[sd*.2,1.72,0],r:[0,0,-sd*1],c:P.glow,c2:P.light,jit:0}));
  return{parts:[{name:'body',b:body,pivot:[0,0,0],anim:[{k:'rot',axis:'z',amp:.08,sp:5}]}],bake:{ground:.22,groundH:.7,map:{s:'m',x:'g'}},scale:1,barY:2.4,r:.6};};
}
{
const {PAL,EL,TAU}=K,PI=Math.PI,HP=PI/2,sin=Math.sin,cos=Math.cos;
const pol=(a,r,y)=>[sin(a)*r,y,cos(a)*r];                     // point d'un cercle horizontal (angle 0 = +Z, comme SH.bricks)
const readEls=ctx=>{let els=Array.isArray(ctx.els)?ctx.els:String(ctx.els||ctx.el||'feu').split(',');els=els.map(e=>String(e).trim()).filter(e=>EL[e]).slice(0,9);if(!els.length)els=['feu'];
  const ord=[...new Set(els)],L=els.length;return{els,L,SH:Math.min(L,3)*.75,grp:[].concat(...ord.map(e=>els.filter(x=>x===e))),spec:ord.filter(e=>els.filter(x=>x===e).length>=3).slice(0,3),E1:EL[els[0]]};};
const flank=(b,pts,x0,x1,o)=>b.add(K.prism(pts.map(p=>[p[1],p[0]]),x1-x0),Object.assign({p:[x1,0,0],r:[0,0,HP]},o));
const dalle=(b,a,rd,h,c)=>{const k=rd*Math.SQRT2-a;b.add(K.prism([[k,a],[a,k],[a,-k],[k,-a],[-k,-a],[-a,-k],[-a,k],[-k,a]],h,{taper:.975}),{c:c||PAL.stoneD,c2:PAL.stone,jit:.06});};
const moss=(b,p,s,seed,sy)=>b.add(K.rock(1,seed,0,.3),{p:[p[0],p[1]+s*(sy||.4)*.5,p[2]],r:[0,seed*1.7,0],s:[s,s*(sy||.4),s*.8],c:K.shade(PAL.moss,.8),c2:K.shade(PAL.moss,1.15),jit:.1});
const RIV={x:[0,0,-HP],'-x':[0,0,HP],y:[0,0,0],z:[HP,0,0],'-z':[-HP,0,0]};
const rivet=(b,p,n,s,c)=>b.add(K.cone(s||.035,(s||.035)*.9,4,{open:true}),{p,r:RIV[n],c:c===undefined?PAL.ironL:c,ch:'s',jit:0});
const stack=(b,q,y0,R,seg)=>{const L=q.L,bh=q.SH/L,rich=L<=3,nG=L<=2?seg/2:L===3?seg/3:L<=5?2:1,gs=rich?.17:Math.min(.14,bh*.44);
  const hoop=(y,big)=>{const h=rich?(big?.11:.08):Math.max(.045,bh*(big?.28:.18)),e=.06;
    if(rich&&big)b.add(K.lathe([[R,y-h/2-.025],[R+e,y-h/2+.01],[R+e,y+h/2-.01],[R,y+h/2+.025]],seg),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    else b.add(K.cyl(R+e,R+e,h,seg,{open:true}),{p:[0,y,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});};
  if(rich)b.add(K.cyl(R-.06,R-.06,q.SH,seg,{open:true}),{p:[0,y0+q.SH/2,0],c:K.mix(PAL.bronze,PAL.black,.6),jit:0});                    // fond des joints
  q.grp.forEach((e,k)=>{const E=EL[e],ya=y0+k*bh,ym=ya+bh/2,w=TAU*R/seg*.965;
    if(rich)for(let i=0;i<seg;i++){const j=b.rnd();b.group({r:[0,(i+.5*(k%2))/seg*TAU,0]},b=>b.add(K.box(w,.1,bh-.1,.88,.9),{p:[0,ym,R-.05],r:[HP,0,0],c:K.shade(E.main,.88+j*.2),ch:'s',jit:.05}));}
    else b.add(K.cyl(R,R,bh,seg,{open:true,a0:(k%2)*PI/seg}),{p:[0,ym,0],c:E.main,ch:'s',jit:.1});
    hoop(ya,k===0||q.grp[k-1]!==e);                                                                                                        // cerclage épais entre deux éléments différents
    for(let i=0;i<nG;i++)SH.gem(b,{p:pol((i+.5*(k%2)*(rich?seg/nG-1:1))/nG*TAU+(rich?0:k*.9+.3),R+.01,ym),s:gs,c:E.glow});});
  hoop(y0+q.SH,true);};
const emblem=(b,el,a,r,y,s,console)=>b.group({p:pol(a,r,y),r:[0,a,0]},b=>{
  if(console)b.add(K.box(.2,.2,.34,.6,.3),{p:[0,-.12,-.16],s:[1,-1,1],c:PAL.stoneD});
  b.add(K.lathe([[.07,-.04],[.2,.04],[.23,.12],[.17,.12]],6),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
  SH.motif(b,el,{p:[0,.1,0],s});});
const bomb=(b,p,r,rot)=>b.group({p,r:rot||[0,0,0]},b=>{b.add(K.ico(r,0),{c:PAL.iron,c2:PAL.ironL,jit:.08});b.add(K.cyl(r*.2,r*.26,r*.3,5),{p:[0,r*.92,0],c:PAL.bronze,ch:'s'});});
const keg=(b,p,s,rot)=>b.group({p,r:rot||[0,0,0],s},b=>{b.add(K.lathe([[.2,0],[.26,.2],[.26,.4],[.2,.6],[.16,.56]],8,{capB:true}),{c:PAL.woodD,c2:PAL.woodL,jit:.08}).add(K.lathe([[.16,.56],[0,.56]],8),{c:PAL.wood});
  for(const y of[.13,.47])b.add(K.cyl(.245,.245,.05,8,{open:true}),{p:[0,y,0],c:PAL.ironL,ch:'s'});});

MODELS['tower.mortier']=ctx=>{const q=readEls(ctx),E1=q.E1,base=K.make(41),head=K.make(42),bar=K.make(43),y0=.8,y1=y0+q.SH,R=1.35,yd=y1+.12,h0=yd+.08,T=[0,y1+.56,-.14];
  dalle(base,1.95,2.36,.1);
  base.add(K.lathe([[1.9,.04],[1.9,.2],[1.5,.2]],12),{c:PAL.stoneD,c2:PAL.stone,jit:.06});
  base.add(K.cyl(1.58,1.66,.6,12,{open:true}),{p:[0,.5,0],c:PAL.stoneDD});
  SH.bricks(base,{r:1.74,h:.54,rows:2,n:12,y:.2,taper:.94,d:.5});
  base.add(K.lathe([[1.72,.72],[1.72,.77],[R+.05,.84]],12),{c:PAL.stoneL,jit:.04});
  stack(base,q,y0,R,12);
  for(let i=0;i<12;i++)base.group({r:[0,i/12*TAU,0]},b=>flank(b,[[R+.03,y1+.03],[1.72,y1+.03],[R+.03,y1-.14]],-.09,.09,{c:PAL.stoneD,jit:.06}));
  base.add(K.lathe([[R+.02,y1+.02],[1.74,y1+.02],[1.77,y1+.05],[1.77,yd],[.9,yd]],12),{c:PAL.stone,c2:PAL.stoneL,jit:.05});
  for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,j=base.rnd();base.add(K.box(.64,.36,.4,.9,.85),{p:pol(a,1.57,yd+.18),r:[0,a,0],c:K.shade(j>.5?PAL.stone:PAL.stoneL,.92+j*.14),jit:.04});}
  [1.2,4.3].forEach((a,i)=>bomb(base,pol(a,1.52,yd+.18),.18,[.3,i,0]));                                                                    // bombes prêtes dans deux créneaux
  [[-.2,0,-.12],[.2,0,-.12],[0,0,.23],[0,.33,0]].forEach((d,i)=>bomb(base,[1.42+d[0],.3+d[1],1.42+d[2]],.2,[i*.4,i*1.3,.3*i]));
  base.add(K.torus(.25,.07,4,8),{p:[-1.56,.17,1.3],r:[HP,0,0],c:PAL.rope,jit:.08}).add(K.torus(.23,.07,4,8),{p:[-1.56,.29,1.3],r:[HP,.4,0],c:K.shade(PAL.rope,.9),jit:.08});
  base.group({p:[-1.2,.1,1.68]},b=>{b.add(K.lathe([[.14,0],[.19,.3],[.16,.3]],7,{capB:true}),{c:PAL.wood,c2:PAL.woodL}).add(K.lathe([[.16,.3],[.15,.24],[0,.24]],7),{c:EL.eau.dark,ch:'s'});     // seau d'eau
    b.add(K.cyl(.185,.185,.04,7,{open:true}),{p:[0,.22,0],c:PAL.ironL,ch:'s'}).add(K.torus(.17,.015,3,5,PI),{p:[0,.3,0],r:[0,.5,0],c:PAL.iron,ch:'s'});});
  keg(base,[-1.48,.1,-1.42],1,[0,.6,0]);
  base.add(K.cyl(.03,.03,1.5,5),{p:[-1.1,.8,-1.78],r:[.3,0,-.12],c:PAL.woodL}).add(K.cyl(.09,.09,.24,6),{p:[-1.02,1.5,-1.56],r:[.3,0,-.12],c:PAL.cream,jit:.1});        // écouvillon
  [[.4,1.84,.3],[2.4,1.84,.26],[3.4,1.8,.34],[4.9,1.86,.28],[5.9,1.82,.24]].forEach((m,i)=>moss(base,pol(m[0],m[1],.19),m[2],i+3));
  moss(base,[1.5,.09,-1.42],.24,9,.3);moss(base,[.9,.09,1.84],.2,11,.3);
  SH.banner(base,{p:pol(PI,1.57,yd),h:2.1,c:E1.main});
  q.spec.forEach((e,i)=>emblem(base,e,[.5,3.5,6.5][i]/8*TAU,1.57,yd+.4,1.2));
  head.add(K.cyl(1,1.04,.08,12),{p:[0,yd+.04,0],c:PAL.woodD,c2:PAL.wood}).add(K.cyl(1.05,1.05,.05,12,{open:true}),{p:[0,yd+.045,0],c:PAL.ironL,ch:'s'});
  head.sym(sd=>{flank(head,[[-.84,h0],[.86,h0],[.86,h0+.2],[.5,h0+.25],[.18,h0+.47],[-.46,h0+.47],[-.64,h0+.3],[-.84,h0+.27]],sd>0?.48:-.72,sd>0?.72:-.48,{c:PAL.wood,jit:.07});
    head.add(K.box(.28,.05,.56),{p:[sd*.6,h0+.495,-.14],c:PAL.iron,ch:'s'});                                                                // susbande du tourillon
    head.add(K.cyl(.13,.13,.05,8),{p:[sd*.745,T[1],T[2]],r:[0,0,HP],c:PAL.bronzeL,ch:'s'});
    for(const z of[-.7,.68]){head.add(K.box(.03,.2,.1),{p:[sd*.73,h0+.11,z],c:PAL.iron,ch:'s'});rivet(head,[sd*.745,h0+.16,z],sd>0?'x':'-x');rivet(head,[sd*.745,h0+.06,z],sd>0?'x':'-x');}});
  head.add(K.cyl(.1,.1,1.46,6),{p:T,r:[0,0,HP],c:PAL.ironL,ch:'s'});                                                                          // tourillons
  head.add(K.box(1,.24,.2),{p:[0,h0+.13,-.7],c:PAL.woodD}).add(K.box(1,.18,.18),{p:[0,h0+.1,.74],c:PAL.woodD});                              // entretoises
  flank(head,[[.22,h0],[.66,h0],[.66,h0+.14],[.5,h0+.42],[.38,h0+.42],[.22,h0+.14]],-.3,.3,{c:PAL.woodL,jit:.06});                          // coin de mire
  head.add(K.cyl(.03,.04,1.25,5),{p:[.3,h0+.5,-1.02],r:[-.95,0,0],c:PAL.woodL});                                                              // levier de pointage
  bar.group({p:T,r:[PI/6,0,0]},b=>{
    b.add(K.lathe([[0,-.4],[.22,-.35],[.36,-.2],[.4,0],[.44,.1],[.39,.2],[.39,.48],[.47,.56],[.47,.7],[.51,.76],[.37,.76]],10),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.lathe([[.37,.76],[.35,.26],[0,.26]],10),{c:PAL.black,jit:0});                                                                    // âme
    b.add(K.cyl(.455,.455,.14,10,{open:true}),{p:[0,.03,0],c:PAL.ironL,ch:'s'});                                                             // frette des tourillons
    b.sym(sd=>b.add(K.tube([[sd*.15,.24,-.38],[sd*.15,.29,-.5],[sd*.15,.41,-.5],[sd*.15,.46,-.38]],.028,4),{c:PAL.bronzeL,ch:'s'}));         // anses
    b.add(K.cyl(.05,.065,.1,5),{p:[0,-.16,-.4],r:[-HP,0,0],c:PAL.iron,ch:'s'});});                                                           // lumière
  return{parts:[{name:'base',b:base},{name:'head',b:head,pivot:[0,yd,0]},{name:'barrel',b:bar,parent:'head',pivot:T}],
    bake:{ground:.18,groundH:.8},kick:{part:'barrel',v:[0,-.28*cos(PI/6),-.28*sin(PI/6)]},muzzle:[0,T[1]+.76*cos(PI/6),T[2]+.76*sin(PI/6)],topY:yd+2.22,els:q.els};};

MODELS['tower.canon']=ctx=>{const q=readEls(ctx),E1=q.E1,base=K.make(51),head=K.make(52),bar=K.make(53),y0=1.05,y1=y0+q.SH,R=1.08,yd=y1+.1,h0=yd+.08,yA=y1+.8;
  dalle(base,1.72,2.3,.1);
  base.add(K.lathe([[1.56,.04],[1.56,.18],[1.3,.18]],10),{c:PAL.stoneD,c2:PAL.stone,jit:.06});
  base.add(K.cyl(1.25,1.36,.84,10,{open:true}),{p:[0,.6,0],c:PAL.stoneDD});
  SH.bricks(base,{r:1.44,h:.8,rows:3,n:10,y:.18,taper:.9,d:.45});
  base.add(K.lathe([[1.3,.96],[1.3,1.02],[R+.05,1.09]],10),{c:PAL.stoneL,jit:.04});
  stack(base,q,y0,R,10);
  base.add(K.lathe([[R+.02,y1],[1.3,y1],[1.34,y1+.04],[1.34,yd],[.7,yd]],10),{c:PAL.stone,c2:PAL.stoneL,jit:.05});
  base.add(K.lathe([[1.34,y1+.02],[1.41,y1+.02],[1.41,y1+.16],[1.3,y1+.16]],16),{c:PAL.iron,c2:PAL.ironL,ch:'s'});
  for(let i=0;i<16;i++)base.group({r:[0,(i+.5)/16*TAU,0]},b=>b.add(K.box(.22,.17,.1,.5,.8),{p:[0,y1+.24,1.365],r:[.14,0,0],c:PAL.ironL,ch:'s',jit:.08}));
  [[-.18,0,-.18],[.18,0,-.18],[-.18,0,.18],[.18,0,.18],[0,.26,0]].forEach((d,i)=>base.add(K.ico(.18,0),{p:[1.36+d[0],.28+d[1],1.36+d[2]],r:[i,i*2,0],c:PAL.iron,c2:PAL.ironL,jit:.1}));
  keg(base,[-1.42,.1,1.3],1,[0,.9,0]);
  base.add(K.cyl(.03,.03,1.7,5),{p:[-1.0,.95,1.5],r:[-.3,0,.2],c:PAL.woodL}).add(K.cyl(.08,.08,.2,6),{p:[-1.16,1.74,1.26],r:[-.3,0,.2],c:PAL.woodD});          // refouloir
  [[1.5,1.52,.3],[2.9,1.5,.26],[4.2,1.54,.3],[5.6,1.5,.24]].forEach((m,i)=>moss(base,pol(m[0],m[1],.17),m[2],i+21));
  moss(base,[-1.5,.09,-1.45],.26,27,.3);moss(base,[.7,.09,1.6],.2,29,.3);
  base.group({p:pol(1.9,1.5,.18),r:[0,1.9-HP,0]},b=>{SH.banner(b,{h:y1+.07,c:E1.main});b.add(K.box(.12,.06,.2),{p:[-.08,y1-.1,0],c:PAL.iron,ch:'s'});});
  q.spec.forEach((e,i)=>emblem(base,e,[.6,3.0,-1.5][i],R+.3,y1-.48,1.15,true));
  head.add(K.cyl(.95,1,.08,10),{p:[0,yd+.04,0],c:PAL.woodD,c2:PAL.wood}).add(K.cyl(1.01,1.01,.05,10,{open:true}),{p:[0,yd+.045,0],c:PAL.ironL,ch:'s'});
  head.sym(sd=>{const n=sd>0?'x':'-x';head.add(K.box(.2,.2,1.9),{p:[sd*.36,h0+.1,0],c:PAL.woodD,jit:.07});
    flank(head,[[-.85,h0+.02],[.9,h0+.02],[1.08,h0+.5],[.82,h0+1.16],[-.4,h0+1.16],[-.85,h0+.7]],sd>0?.5:-.6,sd>0?.6:-.5,{c:PAL.wood,jit:.07});
    head.add(K.box(.03,.08,1.62),{p:[sd*.615,h0+.26,.08],c:PAL.iron,ch:'s'}).add(K.box(.03,.08,1.14),{p:[sd*.615,h0+1.02,.2],c:PAL.iron,ch:'s'});
    for(const z of[-.6,-.1,.4,.85])rivet(head,[sd*.63,h0+.26,z],n,.04);for(const z of[-.25,.2,.65])rivet(head,[sd*.63,h0+1.02,z],n,.04);
    head.add(K.cyl(.2,.25,.08,8),{p:[sd*.64,yA,0],r:[0,0,-sd*HP],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'}).add(K.cyl(.09,.09,.08,6),{p:[sd*.7,yA,0],r:[0,0,HP],c:PAL.iron,ch:'s'});   // bossette et tête de tourillon
    head.add(K.tube([[sd*.5,yA-.12,-.62],[sd*.32,yA-.04,-.98],[sd*.07,yA,-1.02]],.035,4),{c:PAL.rope,jit:.08});});                        // bragues de chanvre
  head.add(K.cyl(.12,.12,1.3,6),{p:[0,yA,0],r:[0,0,HP],c:PAL.ironL,ch:'s'});
  head.group({p:[0,yA,0],r:[HP,0,0]},b=>b.add(K.lathe([[.41,-.12],[.46,-.09],[.46,.09],[.41,.12]],10),{c:PAL.iron,c2:PAL.ironL,ch:'s'}));  // collier des tourillons
  head.add(K.box(.92,.16,.18),{p:[0,h0+.1,.82],c:PAL.wood}).add(K.box(.92,.16,.18),{p:[0,h0+.1,-.82],c:PAL.wood});
  head.add(K.cyl(.04,.04,.3,5),{p:[0,h0+.2,-.72],c:PAL.ironL,ch:'s'}).add(K.cyl(.14,.14,.03,6),{p:[0,h0+.14,-.72],c:PAL.bronze,ch:'s'});    // vis de pointage
  head.add(K.cyl(.13,.13,.07,6),{p:[1.16,y1+.37,-.36],c:PAL.bronze,ch:'s'}).add(K.cyl(.025,.025,.46,4),{p:[1.16,y1+.6,-.36],c:PAL.iron,ch:'s'}).add(K.box(.3,.04,.04),{p:[1.04,y1+.84,-.36],c:PAL.woodL})
    .add(K.box(.56,.07,.1),{p:[.86,h0+.2,-.36],c:PAL.iron,ch:'s'});                                                                           // pignon et manivelle sur la crémaillère
  bar.group({p:[0,yA,0],r:[HP,0,0]},b=>{
    b.add(K.lathe([[0,-1.16],[.1,-1.13],[.13,-1.05],[.08,-.98],[.3,-.95],[.4,-.88],[.4,-.2],[.37,-.16],[.37,.55],[.4,.6],[.34,.66],[.28,1.72],[.32,1.78],[.3,1.86],[.38,2.12],[.38,2.2],[.22,2.2]],10),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.lathe([[.22,2.2],[.2,1.5],[0,1.5]],10),{c:PAL.black,jit:0});                                                                     // âme
    [[-.72,.415,.12],[-.4,.415,.12],[.3,.385,.1],[1.0,.335,.1]].forEach(f=>b.add(K.cyl(f[1],f[1],f[2],10,{open:true}),{p:[0,f[0],0],c:PAL.iron,c2:PAL.ironL,ch:'s'}));   // frettes de fer
    b.add(K.cyl(.04,.055,.08,5),{p:[0,-.56,-.42],r:[-HP,0,0],c:PAL.iron,ch:'s'});});                                                         // lumière
  return{parts:[{name:'base',b:base},{name:'head',b:head,pivot:[0,yd,0]},{name:'barrel',b:bar,parent:'head',pivot:[0,yA,0]}],
    bake:{ground:.18,groundH:.8},kick:{part:'barrel',v:[0,0,-.6]},muzzle:[0,yA,2.2],topY:h0+1.16,els:q.els};};

MODELS['tower.archer']=ctx=>{const q=readEls(ctx),E1=q.E1,base=K.make(61),head=K.make(62),bar=K.make(63),y0=4.2,y1=y0+q.SH,R=.92,yp=y1+.3,ye=yp+1.92,yb=yp+.66,rv=1.1,O8={a0:PI/8};
  dalle(base,1.6,2.05,.1);
  base.add(K.lathe([[1.5,.04],[1.5,.16],[1.2,.16]],9),{c:PAL.stoneD,c2:PAL.stone,jit:.06});
  base.add(K.cyl(1.11,1.27,2.16,9,{open:true}),{p:[0,1.24,0],c:PAL.stoneDD});
  SH.bricks(base,{r:1.36,h:2.16,rows:4,n:9,y:.16,taper:.84,d:.42});
  for(const a of[2.1,-2.1])base.add(K.box(.1,.5,.08),{p:pol(a,1.2,1.52),r:[0,a,0],c:PAL.black,jit:0});
  base.add(K.cyl(.5,.5,.26,6,{a0:HP,arc:PI}),{p:[0,1.2,1.27],r:[HP,0,0],c:PAL.stoneL,jit:.06}).add(K.cyl(.36,.36,.2,6,{a0:HP,arc:PI}),{p:[0,1.2,1.33],r:[HP,0,0],c:PAL.woodD});
  base.sym(sd=>base.add(K.box(.16,1.06,.26),{p:[sd*.42,.68,1.27],c:PAL.stoneL,jit:.06}));
  SH.planks(base,{p:[0,.68,1.36],w:.68,h:1.04,d:.12,n:3,vertical:true,c:PAL.wood});
  for(const y of[.45,.98])base.add(K.box(.5,.07,.03),{p:[-.06,y,1.43],c:PAL.iron,ch:'s'});
  base.add(K.torus(.07,.018,3,6),{p:[.2,.72,1.44],c:PAL.bronzeL,ch:'s'}).add(K.box(.92,.1,.3),{p:[0,.19,1.42],c:PAL.stone});
  base.add(K.cyl(rv-.06,rv-.06,1.88,8,{a0:PI/8,open:true}),{p:[0,3.26,0],c:K.mix(PAL.cream,PAL.sand,.45),jit:.05});
  for(const y of[2.3,4.04])base.add(K.lathe([[rv-.1,y],[rv+.06,y],[rv+.06,y+.16],[rv-.1,y+.16]],8,O8),{c:PAL.woodD,jit:.07});
  for(let i=0;i<8;i++){const a=i*PI/4;base.add(K.box(.16,1.6,.16),{p:pol(a+PI/8,rv-.02,3.25),r:[0,a+PI/8,0],c:PAL.wood,jit:.07});
    base.group({p:pol(a,1.0,3.25),r:[0,a,0]},b=>{if(i%2)for(const s of[1,-1])b.add(K.box(.1,1.7,.06),{r:[0,0,s*.4],c:PAL.woodD,jit:.07});
      else b.add(K.box(.11,.62,.05),{c:PAL.black,jit:0}).add(K.box(.3,.09,.05),{p:[0,.06,0],c:PAL.black,jit:0});});}
  stack(base,q,y0,R,8);
  base.add(K.lathe([[R+.02,y1],[1.22,y1+.2],[.5,y1+.2]],8,O8),{c:PAL.woodD,jit:.07});
  base.add(K.box(3.06,.16,.18),{p:[0,y1+.13,0],c:PAL.wood}).add(K.box(.18,.16,3.06),{p:[0,y1+.13,0],c:PAL.wood});
  SH.planks(base,{p:[0,yp-.045,0],w:2.6,h:.09,d:2.6,n:7,vertical:true,c:PAL.plank});
  for(const s of[1,-1]){base.add(K.box(2.76,.14,.1),{p:[0,yp-.06,s*1.33],c:PAL.woodD}).add(K.box(.1,.14,2.76),{p:[s*1.33,yp-.06,0],c:PAL.woodD});
    base.add(K.box(2.5,.07,.07),{p:[0,yp+.46,s*1.3],c:PAL.wood}).add(K.box(.07,.07,2.5),{p:[s*1.3,yp+.46,0],c:PAL.wood});
    for(const t of[-.43,.43])base.add(K.box(.07,.44,.07),{p:[t,yp+.22,s*1.3],c:PAL.woodD}).add(K.box(.07,.44,.07),{p:[s*1.3,yp+.22,t],c:PAL.woodD});
    for(const t of[1,-1])base.add(K.box(.14,1.92,.14),{p:[s*1.3,yp+.96,t*1.3],c:PAL.wood,jit:.07});
    base.add(K.box(2.86,.12,.12),{p:[0,ye-.06,s*1.3],c:PAL.woodD}).add(K.box(.12,.12,2.86),{p:[s*1.3,ye-.06,0],c:PAL.woodD});}
  [[[1.8,.05],[2,0],[1.25,.64]],[[1.25,.62],[1.42,.56],[.66,1.2]],[[.66,1.18],[.82,1.12],[0,1.82]]].forEach((t,i)=>
    base.add(K.lathe(t.map(p=>[p[0],ye+p[1]]),10,{a0:i*PI/10}),{c:K.mix(E1.main,E1.light,.25),c2:K.mix(E1.main,E1.dark,.45),jit:.1}));
  base.add(K.lathe([[0,ye+.9],[1.8,ye+.05]],10),{c:PAL.woodD,jit:.06});
  base.add(K.lathe([[.1,0],[.16,.1],[.06,.22],[.1,.34],[0,.6]],6),{p:[0,ye+1.72,0],c:PAL.goldD,c2:PAL.gold,ch:'s'});
  SH.banner(base,{p:[0,ye+1.9,0],h:1.15,c:E1.main});
  base.add(K.box(.5,.36,.44),{p:[1.36,.28,.9],r:[0,.3,0],c:PAL.wood,jit:.08}).add(K.tube([[1.36,yp-.1,.9],[1.36,.46,.9]],.022,4),{c:PAL.rope});
  for(const d of[-.1,.08])base.add(K.cyl(.02,.02,.7,4),{p:[1.36+d,.6,.9+d],r:[.2,0,d*3],c:PAL.woodL}).add(K.cone(.04,.12,4),{p:[1.36+d*1.4,1.0,.97+d],r:[.2,0,d*3],c:PAL.steel,ch:'s'});
  [[.9,1.42,.28],[2.6,1.4,.3],[4.0,1.42,.26],[5.3,1.4,.3]].forEach((m,i)=>moss(base,pol(m[0],m[1],.15),m[2],i+31,.3));
  q.spec.forEach((e,i)=>emblem(base,e,[-HP,HP,PI][i],1.52,y1+.25,1.2));
  head.add(K.cyl(.1,.16,.46,6),{p:[0,yp+.23,0],c:PAL.woodD}).add(K.cyl(.14,.14,.06,6),{p:[0,yp+.47,0],c:PAL.ironL,ch:'s'});
  for(const a of[PI/3,PI,-PI/3])head.add(K.tube([[0,yp+.4,0],pol(a,.55,yp+.02)],.04,4),{c:PAL.wood});
  head.add(K.box(.2,.14,2.1),{p:[0,yp+.56,.05],c:PAL.wood,jit:.07}).add(K.box(.3,.2,.1),{p:[0,yp+.56,1.08],c:PAL.iron,ch:'s'}).add(K.box(.14,.1,.16),{p:[0,yb,-.7],c:PAL.ironL,ch:'s'});
  head.sym(sd=>{head.add(K.tube(K.curve([[sd*.1,yb-.06,1.05],[sd*.6,yb-.05,.98],[sd*1.15,yb-.04,.72],[sd*1.52,yb-.03,.34]],5),[.075,.07,.06,.05,.04,.03],5),{c:PAL.woodL,c2:PAL.wood,jit:.08});
    head.add(K.tube([[sd*1.52,yb-.03,.34],[sd*.05,yb-.02,-.62]],.014,3),{c:PAL.rope,jit:0});                                               // corde bandée
    head.add(K.tube([[sd*.1,yb-.1,.3],[sd*.62,yb-.07,.95]],.02,3),{c:PAL.iron,ch:'s'});                                                    // tirants de fer
    head.add(K.box(.04,.34,.04),{p:[sd*.31,yp+.56,-.92],r:[sd*.6,0,0],c:PAL.iron,ch:'s'});});                                             // manivelles du treuil
  head.add(K.cyl(.08,.08,.56,6),{p:[0,yp+.56,-.92],r:[0,0,HP],c:PAL.woodD});
  bar.add(K.box(.14,.05,.5),{p:[0,yb-.04,-.42],c:PAL.woodL}).add(K.box(.1,.09,.06),{p:[0,yb,-.66],c:PAL.iron,ch:'s'});
  bar.add(K.cyl(.028,.028,1.6,5),{p:[0,yb,.45],r:[HP,0,0],c:PAL.woodL}).add(K.cone(.07,.26,4),{p:[0,yb,1.33],r:[HP,0,0],c:PAL.steel,ch:'s'});
  bar.add(K.face([[0,yb-.11,-.38],[0,yb-.11,-.1],[0,yb+.11,-.16],[0,yb+.11,-.38]],{dbl:true}),{c:E1.light}).add(K.face([[-.11,yb,-.38],[-.11,yb,-.16],[.11,yb,-.16],[.11,yb,-.38]],{dbl:true}),{c:E1.light});
  return{parts:[{name:'base',b:base},{name:'head',b:head,pivot:[0,yp,0]},{name:'barrel',b:bar,parent:'head',pivot:[0,yb,0]}],
    bake:{ground:.18,groundH:.8},kick:{part:'barrel',v:[0,0,-.25]},muzzle:[0,yb,1.46],topY:ye+3.17,els:q.els};};

MODELS['wall']=ctx=>{const lvl=Math.max(1,Math.min(3,Math.round(+ctx.lvl||1))),H=lvl*1.6,b=K.make(71),g=.018,pal=[PAL.stone,PAL.stoneL,PAL.stoneD,PAL.stone];
  const blk=(x0,x1,z0,z1,ya,yb,o={})=>{const j=b.rnd(),rec=o.rec||0,ed=(v,lo)=>Math.abs(Math.abs(v)-2)<1e-6?v-Math.sign(v)*rec:v+(lo?g:-g),X0=ed(x0,1),X1=ed(x1,0),Z0=ed(z0,1),Z1=ed(z1,0),c=o.c||K.shade(pal[Math.floor(j*4)%4],.92+j*.16);
    b.add(K.box(X1-X0,yb-ya-(o.top?g:2*g)*.6,Z1-Z0),{p:[(X0+X1)/2,(ya+yb)/2+(o.top?g*.3:0),(Z0+Z1)/2],c:o.moss?K.mix(c,PAL.moss,.6):c,c2:c,jit:.035});};
  b.add(K.box(3.88,H-.03,3.88),{p:[0,(H-.03)/2,0],c:PAL.stoneDD,jit:0});                                                                    // cœur sombre : le fond des joints
  for(let k=0;k<lvl;k++){const ya=k*1.6,yb=ya+.8,yc=ya+1.44,lo=k===0;
    for(const sx of[1,-1]){const X=(a,c)=>sx>0?[a,c]:[-c,-a];
      for(const sz of[1,-1]){const Z=(a,c)=>sz>0?[a,c]:[-c,-a];
        blk(...X(0,2),...Z(1,2),ya,yb,{moss:lo&&sx*sz>0,rec:lo&&sx>0&&sz>0?.045:0});                                                         // longs blocs d'angle
        blk(...X(.7,2),...Z(1.35,2),yb,yc);blk(...X(1.35,2),...Z(0,1.35),yb,yc);}                                                           // blocs courts : angle et parement
      blk(...X(1,2),-1,1,ya,yb,{moss:lo&&sx<0});blk(-.7,.7,...X(1.35,2),yb,yc);}
    if(k<lvl-1)blk(-2,2,-2,2,yc,ya+1.6,{c:K.shade(PAL.stoneL,.96)});                                                                       // bandeau entre deux niveaux
    else{blk(-2,-.5,0,2,yc,H,{top:1,c:PAL.stoneL});blk(-.5,2,0,2,yc,H,{top:1,c:K.shade(PAL.stoneL,.93)});blk(-2,.5,-2,0,yc,H,{top:1,c:K.shade(PAL.stoneL,.95)});blk(.5,2,-2,0,yc,H,{top:1,c:PAL.stoneL});}}   // dalles de couronnement
  b.add(K.rock(1,5,0,.3),{p:[1.05,.42,1.968],s:[.6,.3,.02],c:PAL.moss,jit:.12}).add(K.rock(1,8,0,.3),{p:[1.968,.36,1.3],s:[.02,.26,.45],c:K.shade(PAL.moss,.9),jit:.12});   // mousse au pied
  return b;};

MODELS['shot.bomb']=ctx=>{const b=K.make(81),P=ctx.P||EL.feu;
  b.add(K.ico(.45,1),{c:PAL.iron,c2:PAL.ironL,jit:.08}).add(K.cyl(.468,.468,.1,10,{open:true}),{c:PAL.bronze,c2:PAL.bronzeL,jit:.06});
  b.add(K.cyl(.09,.13,.12,6),{p:[0,.46,0],c:PAL.bronze}).add(K.tube([[0,.5,0],[.05,.63,.02],[.15,.71,.06]],.03,4),{c:PAL.rope});
  b.add(K.ico(.085,0),{p:[.17,.73,.07],c:P.main,c2:P.glow,ch:'g',jit:0});return b;};
MODELS['shot.ball']=ctx=>{const b=K.make(82),P=ctx.P||EL.feu;
  b.add(K.ico(.34,1),{c:PAL.iron,c2:PAL.ironL,jit:.09}).add(K.cyl(.35,.35,.05,10,{open:true}),{r:[.5,0,.3],c:P.main,c2:P.glow,ch:'g',jit:0});return b;};
MODELS['shot.arrow']=ctx=>{const b=K.make(83),P=ctx.P||EL.feu;
  b.add(K.cyl(.025,.025,.8,5),{p:[0,0,-.1],r:[HP,0,0],c:PAL.woodL}).add(K.cone(.07,.28,4),{p:[0,0,.41],r:[HP,0,0],c:PAL.steel,jit:.08});
  for(let k=0;k<3;k++)b.add(K.face([[0,.02,-.26],[0,.11,-.36],[0,.11,-.55],[0,.02,-.5]],{dbl:true}),{r:[0,0,k*TAU/3],c:PAL.cream,jit:.06});
  b.add(K.oct(.05),{p:[0,0,.25],c:P.glow,ch:'g',jit:0});return b;};
}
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
MODELS['nat.arbreMort']=()=>{const b=K.make(115),DW=mix(PAL.boneD,PAL.stone,.3),DL=mix(PAL.bone,PAL.stoneL,.35),tw=(P,R,n=3)=>b.add(K.tube(P,R,n,{open:true}),{c:DW,c2:DL,jit:.07});
  b.add(K.tube(K.curve([[0,-.1,0],[.1,.9,.04],[-.1,1.7,0],[.05,2.35,.06]],3),[.36,.26,.22,.19],5,{open:true}),{c:mix(DW,PAL.bark,.35),c2:DL,jit:.09});
  roots(b,5,.27,.5,.8,mix(DW,PAL.bark,.35),DW);
  tw(K.curve([[.02,2.2,.05],[-.5,2.9,.2],[-.78,3.5,.12],[-.62,4.1,-.1]],3),[.17,.115,.07,0],4);                              // maîtresse branche gauche, jusqu'à la cime
  b.add(K.tube([[.05,2.2,.05],[.7,2.8,-.15],[1.2,3.1,-.32]],[.16,.12,.095],4),{c:DW,c2:DL,jit:.07});                       // maîtresse branche droite, cassée net
  tw([[-.5,2.9,.2],[-1.25,3.15,.5],[-1.75,3.6,.55]],[.075,.05,0]);tw([[-.75,3.45,.12],[-.4,3.75,-.4],[-.45,4.2,-.7]],[.06,.04,0]);
  tw([[.7,2.8,-.15],[.85,3.4,.3],[1.2,3.85,.45]],[.07,.045,0]);tw([[.02,1.75,.02],[.55,2.0,.6],[.75,2.45,.9]],[.07,.045,0]);tw([[-.06,1.3,0],[-.55,1.55,-.45],[-.7,1.95,-.6]],[.06,.035,0]);
  b.add(K.oct(.11),{p:[.05,1.15,.21],s:[1,1.7,.5],c:mix(PAL.barkD,PAL.black,.3),jit:0});                                     // creux
  return b;};
MODELS['nat.souche']=()=>{const b=K.make(116),disc=(r,y,c,x=0,z=0)=>b.add(K.face([0,1,2,3,4,5,6].map(i=>pol(i/7*TAU+r*9,r*(.9+.2*b.rnd()),y)).map(q=>[q[0]+x,q[1],q[2]+z])),{c,jit:.04});
  b.add(stem(b.rnd,7,[[-.05,.5],[.2,.37],[.5,.34]],{w:.12,capT:true}),{c:BARKD,c2:BARK,jit:.08});
  roots(b,5,.37,.3,.5,BARKD,BARK);
  disc(.28,.504,PAL.woodL);disc(.215,.508,PAL.plank,.01,.01);disc(.15,.512,PAL.woodL,.02,.01);disc(.085,.516,PAL.wood,.03,.02);        // cernes
  b.add(mesh([[[-.33,.45,.02],[-.24,.45,-.17],[-.3,.82,-.1]],[[-.24,.45,-.17],[-.2,.45,.06],[-.3,.82,-.1]],[[-.2,.45,.06],[-.33,.45,.02],[-.3,.82,-.1]]],{from:[-.26,.5,-.03]}),{c:BARK,c2:PAL.woodL,jit:.06});   // éclat
  b.add(mesh([[[.3,.02,.3],[.32,.02,.33],[.36,.34,.4]],[[.36,.33,.4],[.5,.47,.36],[.42,.36,.5]],[[.36,.33,.4],[.3,.44,.52],[.27,.37,.38]]],{dbl:true}),{c:PAL.leaf,c2:PAL.leafL,jit:.1});
  return b;};
MODELS['nat.tronc']=()=>{const b=K.make(117),ry=(x,r,cy,n=7,a0=0)=>{const R=[];for(let i=0;i<n;i++){const a=a0+i/n*TAU;R.push([x,cy+r*sin(a)*(.94+.12*b.rnd()),-r*cos(a)*(.94+.12*b.rnd())]);}return R;},
    R=[ry(-1.5,.33,.27),ry(-.1,.3,.25,7,.2),ry(1.5,.26,.22,7,.4)];
  b.add(loft(R),{c:BARKD,c2:BARK,jit:.09});
  b.add(K.face(R[2]),{c:PAL.wood,jit:.03});b.add(K.face(R[0].slice().reverse()),{c:PAL.wood,jit:.03});                              // coupes
  b.add(K.face(ry(1.504,.19,.225)),{c:PAL.woodL,jit:.04});b.add(K.face(ry(1.508,.1,.23)),{c:PAL.plank,jit:.04});                     // cernes
  b.add(K.face(ry(-1.504,.22,.265).reverse()),{c:mix(PAL.barkD,PAL.black,.45),jit:0});                                             // creux
  b.add(K.cyl(.05,.085,.34,5,{open:true}),{p:[.55,.52,-.14],r:[-.5,0,.25],c:BARKD,c2:BARK});b.add(K.cone(.05,.07,5,{open:true}),{p:[.587,.685,-.235],r:[-.5,0,.25],c:PAL.woodL,jit:.04});   // moignon de branche
  [[-.75,.5,.03,.5,.13,.27,51],[.2,.47,-.1,.32,.1,.2,52],[1.0,.42,.06,.3,.1,.2,53]].forEach(q=>b.add(puff(q[6],4,6,.2)[0],{p:[q[0],q[1],q[2]],s:[q[3],q[4],q[5]],c:mix(PAL.moss,PAL.leafD,.35),c2:mix(PAL.moss,PAL.leafL,.4),jit:.12}));
  [[-.35,.3,.27,.2,0],[-.1,.2,.28,.15,.4]].forEach(q=>{const N=4,T=[],c=[q[0],q[1]+.03,q[2]-.02];for(let i=0;i<=N;i++){const a=-PI/2+q[4]+i/N*PI;T.push([q[0]+sin(a)*q[3],q[1]-.015*Math.abs(i-2),q[2]+cos(a)*q[3]*.85]);}
    const F=[];for(let i=0;i<N;i++)F.push([c,T[i],T[i+1]],[[c[0],c[1]-.09,c[2]-.03],T[i+1],T[i]]);b.add(mesh(F),{c:PAL.bronzeL,c2:PAL.cream,jit:.06});});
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
MODELS['nat.fougere']=()=>{const b=K.make(123),F=[];
  for(let i=0;i<8;i++){const big=i<5,a=(big?i/5:(i-5)/3+.17)*TAU+b.rnd()*.4,k=big?.85+.3*b.rnd():.55,sx=sin(a),cx=cos(a),
      P=(big?[[.03,-.03,.012],[.2,.34,.085],[.44,.47,.07],[.74,.27,0]]:[[.02,-.03,.01],[.1,.3,.06],[.2,.52,.05],[.3,.62,0]]).map(q=>[[sx*q[0]*k+cx*q[2],q[1]*k,cx*q[0]*k-sx*q[2]],[sx*q[0]*k-cx*q[2],q[1]*k,cx*q[0]*k+sx*q[2]]]);
    F.push([P[0][0],P[0][1],P[1][1],P[1][0]],[P[1][0],P[1][1],P[2][1],P[2][0]],[P[2][0],P[2][1],P[3][0]]);}
  b.add(mesh(F,{dbl:true}),{c:mix(PAL.leafD,PAL.leaf,.4),c2:mix(PAL.leafL,PAL.pineL,.35),jit:.14});
  return b;};
MODELS['nat.herbe']=()=>{const b=K.make(124);tuft(b,0,0,8,.5,GRASS_D,GRASS_L,.36);return b;};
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
MODELS['nat.caillou']=()=>{const b=K.make(134);
  rock(b,crag(31,9,[[.2,1,.1,.45]]),{p:[0,.085,0],r:[0,.5,0],s:[.17,.17,.13],c2:ROCKL});
  rock(b,crag(35,6,[],-.4),{p:[.15,.035,.1],r:[0,2,0],s:[.07,.08,.06]});
  return b;};
MODELS['nat.rocherMousse']=()=>{const b=K.make(135),V=cragPts(41,28,[[.3,1,.1,.7],[1,.15,.2,.72],[-.7,.2,.6,.75],[-.2,.1,-1,.78],[.5,-.2,-.8,.8]]),tr={p:[0,.86,0],r:[0,.5,0],s:[1.5,1.72,1.3]};
  rock(b,hull(V,true),Object.assign({c2:ROCKL},tr));
  b.add(hull(V.filter(q=>q[1]>.2).map(q=>[q[0]*1.045,q[1]*1.04+.01,q[2]*1.045]),true),Object.assign({c:MOSS_D,c2:MOSS_L,jit:.12},tr));          // chape de mousse
  tuft(b,.25,.2,8,.55,GRASS_D,GRASS_L,.4,2.02);                                                                                 // touffe au sommet
  moss(b,[-1.25,.75,.55,.42,.16,.34,84,.2,.5]);moss(b,[1.0,.5,-.95,.36,.14,.3,85,-.3,-.4]);
  rock(b,crag(43,11,[[0,1,.2,.45]]),{p:[1.55,.2,.75],r:[0,1.3,0],s:[.44,.42,.36]});rock(b,crag(46,9,[[.2,1,0,.4]]),{p:[-1.5,.13,-.7],r:[0,2.6,0],s:[.3,.27,.26]});
  tuft(b,1.2,1.25,3,.36,GRASS_D,GRASS_L);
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
MODELS['nat.roseaux']=()=>{const b=K.make(142),G=mix(PAL.grass,PAL.moss,.4);
  [[0,0,.03,-.02,1.6],[.13,.08,.16,.1,1.32],[-.1,.1,-.2,.14,1.08]].forEach((q,i)=>{const h=q[4],dx=(q[2]-q[0])/h,dz=(q[3]-q[1])/h,at=y=>[q[0]+dx*y,y,q[1]+dz*y];
    b.add(K.tube([at(-.03),at(h)],[.016,.008],3,{open:true}),{c:GRASS_D,c2:mix(G,PAL.sand,.3),jit:.08});                              // tige
    b.add(K.lathe([[.036,0],[.036,.24],[0,.3]],4,{a0:i}),{p:at(h-.44),r:[dz,0,-dx],c:PAL.woodD,c2:mix(PAL.wood,PAL.bronze,.4),jit:.1});});  // massette
  tuft(b,.02,.04,8,1.25,GRASS_D,mix(PAL.grassL,PAL.sand,.25),.2);
  return b;};
const CLOUD_T=shade(PAL.white,.93),CLOUD_S=mix(PAL.ice,PAL.stoneL,.3),CLOUD_U=mix(PAL.white,PAL.ice,.6);
const cloud=(seed,L)=>{const b=K.make(seed);L.forEach((q,i)=>{const[top,und]=puff(q[6],q[7]||6,q[8]||10,.13,-.14),tr={p:[q[0],q[1],q[2]],r:[0,i*1.7,0],s:[q[3],q[4],q[5]]};
    b.add(top,Object.assign({c:CLOUD_S,c2:CLOUD_T,jit:.035},tr));b.add(und,Object.assign({c:CLOUD_U,c2:CLOUD_S,jit:.03},tr));});return b;};
MODELS['nat.nuage1']=()=>cloud(171,[[0,0,0,5.2,4.6,4.2,1],[-5.4,-.15,.6,4.2,3.3,3.6,2],[5.2,.1,-.4,4.6,3.7,3.8,3],[-9.2,0,-.3,2.5,1.8,2.3,4],[9.3,.15,.5,2.3,1.6,2.1,5],[1.5,-.1,3.1,3.4,2.5,2.8,6],[-2.2,.1,-3,3.6,2.9,2.9,7],[1.9,2.9,.2,2.9,2.7,2.6,8]]);
MODELS['nat.nuage2']=()=>cloud(172,[[-7.6,0,0,3.6,2.3,3.0,11],[-3.3,.1,.5,4.5,3.5,3.6,12],[1.6,-.1,-.4,3.8,2.4,3.2,13],[6.1,.1,.3,4.3,3.1,3.4,14],[10,0,0,2.3,1.4,2.0,15],[-10.6,.1,.2,1.8,1.05,1.6,16],[-1,-.1,2.6,3.0,1.9,2.4,17],[4.2,0,-2.6,3.2,2.1,2.5,18]]);
const needle=(rnd,x,z,h,r,lx,lz,seg=5,y0=-1.2)=>{const R=[[0,1],[.38,.72],[.74,.4]].map((q,k)=>{const ring=[];for(let i=0;i<seg;i++){const a=k*.5+(i+(rnd()-.5)*.5)/seg*TAU,rr=r*q[1]*(.75+.5*rnd());
      ring.push([x+lx*q[0]+sin(a)*rr,y0+(h-y0)*q[0]+(k?(rnd()-.5)*h*.08:0),z+lz*q[0]+cos(a)*rr]);}return ring;});
  R.push([[x+lx,h,z+lz]]);return loft(R);};
const REEF_D=mix(PAL.stoneDD,PAL.stoneD,.6),REEF=mix(PAL.stoneD,PAL.stone,.6);
MODELS['nat.recif']=()=>{const b=K.make(152),rnd=b.rnd,ring=(n,r,y)=>{const R=[];for(let i=0;i<n;i++)R.push(pol((i+(rnd()-.5)*.4)/n*TAU,r*(.8+.4*rnd()),y));return R;};
  b.add(loft([ring(9,4.7,-1.5),ring(9,3.1,.28)],{capT:true}),{c:mix(REEF_D,PAL.pineD,.3),c2:REEF_D,jit:.1});                      // socle, verdi d'algues
  [[0,0,6,1.35,.5,.2],[1.9,.6,4.2,1.05,.9,.3],[-1.7,.9,3.3,1.0,-.6,.4],[-.4,-1.8,2.5,.95,-.2,-.7],[2.5,-1.5,1.5,.75,.3,-.3]].forEach((q,i)=>
    b.add(needle(rnd,q[0],q[1],q[2],q[3],q[4],q[5]),{c:REEF_D,c2:i?REEF:mix(REEF,PAL.boneD,.45),jit:.11}));                       // la plus haute est blanchie par les oiseaux
  [[-2.9,.2,-1.2,.8,13,51],[3.3,.15,1.6,.7,11,52],[.6,.12,2.9,.6,10,53]].forEach(q=>b.add(crag(q[5],q[4],[[.2,1,.1,.5]]),{p:[q[0],q[1],q[2]],r:[0,q[5],0],s:[q[3],q[3]*.8,q[3]*.85],c:REEF_D,c2:REEF,jit:.1}));
  return b;};
MODELS['nat.ilot']=()=>{const b=K.make(151),rnd=b.rnd,N=18,H=14.6,O=[-4,1],RK=[],SD=[],GR=[],R=[[],[],[],[],[],[]],W=[];
  for(let i=0;i<N;i++){const a=i/N*TAU,sx=sin(a),cz=cos(a),w=.5-.5*sx,R0=(.9+.2*rnd())/Math.hypot(sx/20.5,cz/14),hc=1.3+w*w*(7.6+2.4*rnd())+rnd()*.7,   // w : 1 côté falaise (−X) … 0 côté plage (+X)
      P=(k,y)=>[sx*R0*k+O[0]*(1-k),y,cz*R0*k+O[1]*(1-k)];W.push(w);
    R[0].push(P(1,-1.5));R[1].push(P(.95+.04*rnd(),.5+.5*rnd()));R[2].push(P(.86+.08*rnd()-.06*(1-w),.7+hc*(.4+.2*rnd())*w));R[3].push(P(.8-.12*(1-w)+.05*rnd(),hc));
    R[4].push(P(.56+.07*rnd(),hc+(H-hc)*(.6+.14*rnd())));R[5].push(P(.3+.07*rnd(),hc+(H-hc)*(.9+.07*rnd())));}
  for(let k=0;k<5;k++)for(let i=0;i<N;i++){const j=(i+1)%N,L=R[k],U=R[k+1],T=k>2?GR:(W[i]+W[j]<.2&&k>0?SD:RK);T.push([U[i],L[i],L[j]],[U[i],L[j],U[j]]);}
  for(let i=0;i<N;i++)GR.push([[O[0],H,O[1]],R[5][i],R[5][(i+1)%N]]);
  b.add(mesh(RK),{c:mix(ROCKD,PAL.stoneDD,.3),c2:shade(mix(PAL.stoneL,PAL.sand,.45),.9),jit:.1});                                 // falaises
  b.add(mesh(SD),{c:shade(PAL.sand,.8),c2:shade(PAL.sand,.95),jit:.05});                                                         // plage
  b.add(mesh(GR),{c:mix(PAL.grass,PAL.leafD,.3),c2:PAL.grassL,jit:.09});                                                         // dôme herbu
  b.add(needle(rnd,-24.5,4.5,8,2.5,-1,.6,5,-1.5),{c:REEF_D,c2:ROCK,jit:.11});b.add(needle(rnd,-22.5,-6,4.6,1.9,.6,-.5,5,-1.5),{c:REEF_D,c2:ROCK,jit:.11});
  [[12,1.7,61],[14,1.3,62],[16,1.5,63],[10,1.2,64]].forEach(q=>{const c=R[1][q[0]];b.add(crag(q[2],11,[[.2,1,0,.5]]),{p:[c[0]*1.03,.4,c[2]*1.03],r:[0,q[2],0],s:[q[1]*1.2,q[1],q[1]],c:REEF_D,c2:ROCK,jit:.1});});
  [[4,13,2.2,71],[4,2,1.8,72],[5,8,1.5,73],[3,6,1.6,74]].forEach(q=>{const c=R[q[0]][q[1]];b.add(crag(q[3],12,[[.3,1,.1,.5]]),{p:[c[0],c[1]+q[2]*.25,c[2]],r:[0,q[3],0],s:[q[2]*1.3,q[2],q[2]],c:ROCKD,c2:ROCKL,jit:.1});});
  [[3,3,.5,1.1,1],[3,4,.75,1.3,1],[4,5,.3,1,1],[3,6,.6,1.2,0],[4,1,.4,1.15,1],[3,0,.55,1.3,0],[3,16,.6,1.1,1],[4,15,.5,1.25,0],[3,14,.5,1,1],[4,10,.35,1.2,1],[3,8,.7,1.1,0],[4,3,.8,.9,1]].forEach(q=>{const c=lp(R[q[0]][q[1]],R[q[0]+1][q[1]],q[2]),h=q[3];
    if(q[4]){b.add(K.cone(1.05*h,2.2*h,5,{open:true}),{p:[c[0],c[1]+1.0*h,c[2]],c:PINE_D,c2:PAL.pine,jit:.1});b.add(K.cone(.75*h,1.9*h,5,{open:true}),{p:[c[0],c[1]+2.3*h,c[2]],r:[0,.6,0],c:PAL.pine,c2:PAL.pineL,jit:.1});}
    else b.add(puff(q[1]+80,4,6,.18)[0],{p:[c[0],c[1]+.3*h,c[2]],s:[1.6*h,2.1*h,1.5*h],c:OAK_D,c2:OAK_L,jit:.11});});
  return b;};
MODELS['nat.mouette']=()=>{const body=K.make(161),WH=shade(PAL.white,.95),GY=mix(PAL.stoneL,PAL.stone,.55),BK=mix(PAL.black,PAL.iron,.4),
    wing=sd=>{const w=K.make(162),P=(x,y,z)=>[sd*x,y,z],A=P(.05,.02,.075),B=P(.05,.02,-.09),C=P(.32,.075,.1),D=P(.33,.06,-.045),E=P(.52,.05,.04),F=P(.5,.04,-.085),T=P(.66,.03,-.13),Q=[[A,C,D,B],[C,E,F,D]];
      w.add(mesh(Q,{from:[0,-9,0]}),{c:GY,jit:.05});w.add(mesh(Q,{from:[0,9,0]}),{c:WH,jit:.03});w.add(mesh([[E,T,F]],{dbl:true}),{c:BK,jit:0});return w;};
  body.add(K.lathe([[0,-.2],[.03,-.14],[.062,-.02],[.058,.07],[.036,.135],[.04,.175],[0,.215]],5),{r:[PI/2,0,0],s:[1.2,1,.9],c:WH,jit:.04});             // corps et tête
  body.add(mesh([[[-.045,.058,.06],[.045,.058,.06],[.03,.05,-.1],[-.03,.05,-.1]]],{from:[0,-9,0]}),{c:GY,jit:.04});                                       // manteau gris
  body.add(K.cone(.016,.07,3,{open:true}),{p:[0,-.005,.245],r:[PI/2,0,0],c:PAL.goldD,c2:PAL.gold,jit:.04});                                              // bec
  body.add(mesh([[[0,.012,-.16],[.07,.01,-.3],[-.07,.01,-.3]]],{dbl:true}),{c:WH,jit:.03});                                                               // queue en éventail
  body.sym(sd=>body.add(mesh([[[sd*.036,.012,.172],[sd*.034,.022,.186],[sd*.038,.004,.186]]],{dbl:true}),{c:BK,jit:0}));                                  // œil
  return{parts:[{name:'body',b:body},{name:'wingL',b:wing(1),parent:'body',pivot:[.05,.02,0],anim:[{k:'rot',axis:'z',amp:.5,sp:6}]},
      {name:'wingR',b:wing(-1),parent:'body',pivot:[-.05,.02,0],anim:[{k:'rot',axis:'z',amp:-.5,sp:6}]}]};};
}
{
const {PAL,EL,TAU}=K,PI=Math.PI,ELS=['feu','eau','bois','terre','elec'];
const SOL={ground:.18,groundH:.8};                                             // ombre de contact de tout ce qui est posé au sol
const fixe=b=>{const cuire=b.bake;b.bake=o=>cuire(Object.assign({},SOL,o));return b;};
const CALC=K.mix(PAL.stoneL,PAL.sand,.36),CALCD=K.mix(PAL.stone,PAL.sand,.24),PIERRES=[PAL.stone,PAL.stoneL,CALC,CALCD];
const lueur=el=>el==='terre'?K.mix(EL.terre.main,EL.terre.glow,.35):EL[el].main;   // couleur des runes d'un élément (l'ocre pur est trop terne)

const trait=(b,x0,y0,x1,y1,w,o)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,ex=dx/l*w*.4,ey=dy/l*w*.4,nx=-dy/l*w/2,ny=dx/l*w/2;x0-=ex;y0-=ey;x1+=ex;y1+=ey;
  b.add(K.face([[x0-nx,y0-ny,0],[x1-nx,y1-ny,0],[x1+nx,y1+ny,0],[x0+nx,y0+ny,0]]),o);};
const GLY=[[[[0,-.5],[0,.5],[.34,.2]],[[0,.08],[.34,-.22]]],[[[-.28,-.5],[-.28,.5],[.28,.12],[.28,-.5]]],[[[-.2,-.5],[-.2,.5]],[[-.2,.32],[.26,0],[-.2,-.32]]],
  [[[.26,.5],[-.26,0],[.26,-.5]]],[[[-.3,-.5],[.3,.5]],[[-.3,.5],[.3,-.5]]],[[[0,-.5],[0,.5]],[[-.3,.5],[0,.1],[.3,.5]]],
  [[[0,.5],[.3,.15],[0,-.2],[-.3,.15],[0,.5]],[[-.3,-.5],[0,-.2],[.3,-.5]]],[[[0,-.5],[0,.5]],[[-.3,.18],[0,.5],[.3,.18]]],[[[-.28,-.5],[-.28,.5],[.28,-.5],[.28,.5]]],
  [[[-.3,-.5],[-.3,.5],[0,.12],[.3,.5],[.3,-.5]]],[[[0,.5],[.3,0],[0,-.5],[-.3,0],[0,.5]]],[[[-.3,.12],[0,.5],[.3,.12]],[[-.3,-.42],[0,-.04],[.3,-.42]]],
  [[[-.28,-.5],[-.28,.5]],[[.28,-.5],[.28,.5]],[[-.28,.25],[.28,-.25]]],[[[0,-.5],[0,.5]],[[-.3,-.1],[0,-.5],[.3,-.1]],[[-.22,.3],[.22,.3]]]];
const SCEAU={feu:[[[-.4,-.45],[0,.5],[.4,-.45],[-.4,-.45]],[[-.16,-.45],[0,-.02],[.16,-.45]]],eau:[[[0,.5],[.34,-.08],[0,-.5],[-.34,-.08],[0,.5]],[[-.14,-.12],[0,-.28],[.14,-.12]]],
  bois:[[[0,-.5],[0,.5]],[[-.32,.42],[0,.1],[.32,.42]],[[-.32,.02],[0,-.28],[.32,.02]]],terre:[[[0,.5],[.4,0],[0,-.5],[-.4,0],[0,.5]],[[-.4,0],[.4,0]],[[-.2,-.25],[.2,-.25]]],
  elec:[[[.2,.5],[-.24,.04],[.2,.04],[-.2,-.5]],[[-.36,.38],[-.2,.5]],[[.36,-.38],[.2,-.5]]]};
const glyphe=(b,g,o)=>b.group({p:o.p,r:o.r,s:o.s},b=>{for(const L of(typeof g==='number'?GLY[g%GLY.length]:g))for(let k=0;k<L.length-1;k++)trait(b,L[k][0],L[k][1],L[k+1][0],L[k+1][1],o.w||.12,{c:o.c,ch:o.ch||'g',jit:0});});
const plat=(b,pts,y,o)=>{let s=0;const n=pts.length;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];s+=p[1]*q[0]-p[0]*q[1];}const P=s>0?pts:pts.slice().reverse();b.add(K.face(P.map(p=>[p[0],y,p[1]])),o);};
const ausol=(b,a,y,fn)=>b.group({p:[0,y,0],r:[0,a,0]},b=>b.group({r:[-PI/2,0,PI]},fn));
const taille=(prof,n,sel)=>{const v=[],P=(q,i)=>{const a=(i+(q[2]?.5:0))/n*TAU;return[q[0]*Math.sin(a),q[1],q[0]*Math.cos(a)];},T=(k,i,t,a,b,c)=>{if(!sel||sel(k,i,t))v.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);};
  for(let k=0;k<prof.length-1;k++){const A=prof[k],B=prof[k+1];for(let i=0;i<n;i++){
      if(A[0]<1e-6)T(k,i,0,P(B,i),P(A,0),P(B,i+1));else if(B[0]<1e-6)T(k,i,0,P(A,i),P(A,i+1),P(B,0));
      else if(!A[2]===!B[2]){T(k,i,0,P(B,i),P(A,i),P(B,i+1));T(k,i,1,P(A,i),P(A,i+1),P(B,i+1));}
      else if(B[2]){T(k,i,0,P(A,i),P(A,i+1),P(B,i));T(k,i,1,P(B,i),P(A,i+1),P(B,i+1));}
      else{T(k,i,0,P(A,i),P(A,i+1),P(B,i+1));T(k,i,1,P(B,i),P(A,i),P(B,i+1));}}}
  return{v,n:null};};
const cristal=(h,r,n=5)=>taille([[r*.55,0,0],[r,h*.16,0],[r*.82,h*.7,1],[0,h,0]],n);
const couronne=(b,o)=>{const n=o.n,a0=o.a0||0,g=o.gap===undefined?.012:o.gap,cs=o.c||PIERRES,pt=(r,a)=>[r*Math.sin(a),r*Math.cos(a)];
  for(let i=0;i<n;i++){const a=a0+(i+g)/n*TAU,e=a0+(i+1-g)/n*TAU,j=b.rnd(),dh=(o.dh||0)*(b.rnd()-.5);
    b.add(K.prism([pt(o.r1,a),pt(o.r1,e),pt(o.r0,e),pt(o.r0,a)],o.h+dh,{y0:o.y,taper:o.taper===undefined?.97:o.taper}),{c:K.shade(cs[Math.floor(j*cs.length)%cs.length],.93+j*.14),jit:.03});}};
const mousse=(b,p,s,g)=>b.add(K.rock(1,g||3,0,.3),{p,s:[s,s*.28,s*.8],r:[0,(g||3)*1.7,0],c:PAL.moss,c2:K.mix(PAL.moss,PAL.leafL,.5),jit:.08});

const pilier=(b,el)=>{const E=EL[el],G=lueur(el),a=.31,c=.075,OCT=[[a-c,a],[a,a-c],[a,c-a],[a-c,-a],[c-a,-a],[-a,c-a],[-a,a-c],[c-a,a]],ti=Math.atan(a*.2/1.64);
  b.add(K.box(1,.2,1,.93,.93),{p:[0,.1,0],c:PAL.stoneD});b.add(K.box(.84,.16,.84,.9,.9),{p:[0,.28,0],c:PAL.stone});                  // socle à deux assises
  b.add(K.prism(OCT,1.64,{y0:.36,taper:.8}),{c:CALCD,c2:CALC,jit:.04});                                                             // fût monolithe à pans coupés
  b.add(K.box(.68,.07,.68),{p:[0,.47,0],c:PAL.bronze,ch:'s'}).add(K.box(.56,.07,.56),{p:[0,1.88,0],c:PAL.bronzeL,ch:'s'});           // frettes de bronze
  b.add(K.box(.52,.2,.52,1.5,1.5),{p:[0,2.1,0],c:PAL.stone}).add(K.box(.86,.1,.86,.95,.95),{p:[0,2.25,0],c:PAL.stoneL});            // chapiteau évasé et tailloir
  b.group({p:[0,1.18,a*.9+.012],r:[-ti,0,0]},b=>{trait(b,0,-.62,0,.62,.27,{c:PAL.stoneDD,jit:0});for(let k=0;k<3;k++)glyphe(b,k*5+ELS.indexOf(el)*3,{p:[0,.4-k*.4,.012],s:.24,c:G,w:.15});});
  b.group({p:[0,1.18,-a*.9-.012],r:[ti,PI,0]},b=>{trait(b,0,-.66,0,.62,.2,{c:PAL.stoneDD,jit:0});b.group({p:[0,0,.012]},b=>{trait(b,0,-.66,0,.62,.05,{c:G,c2:E.glow,ch:'g',jit:0});
      glyphe(b,10,{p:[0,.3,0],s:.17,c:E.glow,w:.2});glyphe(b,10,{p:[0,-.25,0],s:.17,c:E.glow,w:.2});});});
  for(const sd of[1,-1])b.group({p:[sd*(a*.9+.012),1.18,0],r:[0,sd*PI/2,sd*ti]},b=>{trait(b,0,-.5,0,.5,.045,{c:PAL.stoneDD,jit:0});glyphe(b,ELS.indexOf(el)*2+(sd>0?7:2),{p:[0,.05,.004],s:.2,c:PAL.stoneDD,ch:'m',w:.16});});   // flancs : rainure et rune gravée
  for(let k=0;k<4;k++)b.group({r:[0,PI/4+k*PI/2,0]},b=>b.add(K.box(.1,.36,.07,.35,.5),{p:[0,2.45,.33],r:[-.55,0,0],c:PAL.bronze,c2:PAL.bronzeL,ch:'s'}));
  b.add(taille([[0,0,0],[.2,.13,0],[.27,.3,1],[.21,.52,0],[.11,.7,1],[0,.84,0]],6),{p:[0,2.27,0],c:E.main,c2:E.glow,ch:'s',jit:.1});
  SH.motif(b,el,{p:[0,2.97,0],s:.72});};
const brasero=b=>{b.add(K.lathe([[.27,0],[.2,.13]],6,{capT:true}),{c:PAL.stoneD});b.add(K.cyl(.045,.07,.62,5,{open:true}),{p:[0,.44,0],c:PAL.iron,ch:'s'});
  b.add(K.lathe([[.05,.7],[.25,.77],[.37,.92],[.35,.98],[.29,.92],[0,.88]],7),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
  b.add(K.ico(.2,0),{p:[0,.9,0],s:[1.2,.45,1.2],c:EL.feu.dark,c2:PAL.lava,ch:'g',jit:.1});SH.flame(b,{p:[0,.93,0],s:.62});};
MODELS['set.coeur']=ctx=>{const b=K.make(51),cr=K.make(52),sh=K.make(53),H=1.4,h=H/3,RP=3.5,pillars=[];
  [[4.7,30,0],[4.36,25,.5],[4.02,20,-.5]].forEach((q,k)=>{b.add(K.lathe([[q[0]-.07,k*h],[q[0]-.07,(k+1)*h-.02]],q[1],{a0:q[2]*TAU/q[1]}),{c:PAL.stoneDD,jit:0});
    couronne(b,{r0:q[0]-.62,r1:q[0],y:k*h,h,n:q[1],a0:q[2]*TAU/q[1],c:k===2?[CALC,PAL.stoneL,CALCD]:[PAL.stoneL,CALC,CALCD,PAL.stone]});});
  b.add(K.lathe([[3.5,H-.04],[0,H-.04]],20),{c:PAL.stoneDD,jit:0});
  couronne(b,{r0:2.74,r1:3.42,y:H-.13,h:.13,n:20,dh:.014,taper:.975,c:[CALC,PAL.stoneL,CALCD]});
  couronne(b,{r0:2.04,r1:2.74,y:H-.13,h:.134,n:20,taper:.98,c:[PAL.stoneD,K.shade(PAL.stoneD,1.1)]});
  couronne(b,{r0:1.22,r1:2.04,y:H-.13,h:.13,n:10,dh:.014,taper:.975,c:[CALC,PAL.stoneL]});
  b.add(K.lathe([[1.22,H-.13],[1.22,H+.008],[0,H+.008]],10),{c:PAL.stoneD,jit:.02});
  b.add(K.lathe([[2.7,H+.02],[2.64,H+.02]],40),{c:PAL.rune,ch:'g',jit:0}).add(K.lathe([[2.14,H+.02],[2.08,H+.02]],40),{c:PAL.rune,ch:'g',jit:0}).add(K.lathe([[1.14,H+.024],[1.08,H+.024]],30),{c:PAL.rune,ch:'g',jit:0});
  for(let i=0;i<20;i++)ausol(b,(i+.5)/20*TAU,H+.02,b=>glyphe(b,i*3+1,{p:[0,2.39,0],r:[0,0,PI],s:.36,c:PAL.rune,w:.13}));
  for(let i=0;i<5;i++){const a=i*TAU/5,e=(i+2)*TAU/5;plat(b,[[1.08*Math.sin(a)-.03*Math.cos(a),1.08*Math.cos(a)+.03*Math.sin(a)],[1.08*Math.sin(a)+.03*Math.cos(a),1.08*Math.cos(a)-.03*Math.sin(a)],
      [1.08*Math.sin(e)+.03*Math.cos(e),1.08*Math.cos(e)-.03*Math.sin(e)],[1.08*Math.sin(e)-.03*Math.cos(e),1.08*Math.cos(e)+.03*Math.sin(e)]],H+.024,{c:PAL.rune,ch:'g',jit:0});}
  ELS.forEach((el,i)=>ausol(b,i*TAU/5,H+.022,b=>{trait(b,0,1.16,0,2.06,.07,{c:PAL.rune,c2:lueur(el),ch:'g',jit:0});trait(b,0,2.16,0,2.62,.07,{c:lueur(el),ch:'g',jit:0});trait(b,0,2.72,0,3.0,.09,{c:lueur(el),ch:'g',jit:0});}));
  ELS.forEach((el,i)=>{const a=i*TAU/5;pillars.push({el,x:+(RP*Math.sin(a)).toFixed(3),z:+(RP*Math.cos(a)).toFixed(3)});
    b.group({r:[0,a,0]},b=>{SH.blockWall(b,{p:[0,0,3.8],r:[0,PI/2,0],w:1.6,h:1.52,d:1.16,rows:3,cols:3});b.add(K.box(1.26,.1,1.7,.96,.97),{p:[0,1.57,3.8],c:PAL.stoneL});
      b.add(K.box(.8,1.06,.1,.9,.8),{p:[0,.8,4.61],c:CALC,jit:.03});glyphe(b,SCEAU[el],{p:[0,.82,4.672],s:.56,c:lueur(el),w:.13});
      b.group({p:[0,1.62,RP]},b=>pilier(b,el));});
    b.group({r:[0,a+TAU/10,0]},b=>{b.group({p:[0,H,3.72]},brasero);});
    for(const q of[-1,1])b.group({r:[0,a+TAU/10+q*TAU/20,0]},b=>glyphe(b,i*2+q+4,{p:[0,2.5*h,3.986],s:.27,c:PAL.rune,w:.14}));});
  [[.5,4.36,h],[1.9,4.12,2*h],[2.6,4.36,h],[3.5,4.12,2*h],[4.5,4.36,h],[5.6,4.12,2*h],[5.9,4.36,h]].forEach((q,i)=>mousse(b,[q[1]*Math.sin(q[0]),q[2],q[1]*Math.cos(q[0])],.17+.04*(i%3),i+2));
  [[.95,4.4,h,.46],[2.25,4.1,2*h,.36],[3.95,4.4,h,.42],[5.2,4.1,2*h,.34]].forEach((q,i)=>b.group({p:[q[1]*Math.sin(q[0]),q[2]-.03,q[1]*Math.cos(q[0])],r:[0,i*1.9,0]},b=>{
    b.add(cristal(q[3],q[3]*.24),{r:[.12,0,-.1],c:PAL.crystalD,c2:PAL.crystal,ch:'s',jit:.1}).add(cristal(q[3]*.6,q[3]*.17),{p:[.1,0,.04],r:[.3,0,-.55],c:PAL.crystalD,c2:PAL.crystal,ch:'s',jit:.1}).add(cristal(q[3]*.45,q[3]*.14),{p:[-.08,0,.06],r:[.45,0,.5],c:PAL.crystalD,c2:PAL.rune,ch:'s',jit:.1});}));
  cr.group({p:[0,4,0]},cr=>{const G8=[[0,-1.82,0],[.3,-1.3,0],[.58,-.62,1],[.84,.08,0],[.84,.3,0],[.66,.82,1],[.42,1.3,0],[.18,1.62,1],[0,1.8,0]],
      W=(k,i,t)=>(k===2&&t===1&&i%2===0)||(k===4&&t===0&&i%2===1)||(k===6&&t===1&&i%4===1);        // facettes « fenêtres » : le noyau lumineux y affleure
    cr.add(taille(G8,8,(k,i,t)=>k<3&&!W(k,i,t)),{c:PAL.crystalD,c2:PAL.crystal,ch:'s',jit:.12});          // culasse
    cr.add(taille(G8,8,(k,i,t)=>k>3&&!W(k,i,t)),{c:PAL.crystal,c2:0xeaffff,ch:'s',jit:.12});              // couronne
    cr.add(taille(G8,8,W),{c:PAL.rune,c2:0xffffff,ch:'g',jit:.04});
    cr.add(K.lathe([[.84,.08],[.74,.08]],8),{c:PAL.crystalD,ch:'s'}).add(K.lathe([[.74,.3],[.84,.3]],8),{c:PAL.crystalD,ch:'s'});   // ceinture en creux : lèvres + noyau
    cr.add(taille([[.78,.08,0],[.78,.3,0]],8),{c:PAL.rune,c2:0xffffff,ch:'g',jit:.04});
    [[.4,.2,.5,.52,1.25,.2],[2.5,.05,.46,.66,1,.17],[4.4,.25,.48,.42,1.45,.22],[1.4,.1,.5,2.6,1.1,.18],[3.5,0,.48,2.75,.9,.15],[5.5,.05,.44,2.5,1.3,.2],[3.3,.5,.4,.3,.8,.12],[.2,-.5,.4,2.9,.7,.11]].forEach(q=>
      cr.group({r:[0,q[0],0]},cr=>cr.add(cristal(q[4],q[5],6),{p:[0,q[1],q[2]],r:[q[3],0,0],c:q[3]>1.5?PAL.crystal:PAL.crystalD,c2:q[3]>1.5?PAL.crystalD:0xd8fbff,ch:'s',jit:.12})));});
  [[0,3.2,.62],[1.1,4.7,.5],[2.2,3.75,.74],[3.2,4.95,.46],[4.2,3.35,.58],[5.3,4.4,.66]].forEach((q,i)=>sh.group({p:[2.3*Math.sin(q[0]),q[1],2.3*Math.cos(q[0])],r:[.5*Math.sin(i*2.1),q[0],.45*Math.cos(i*1.3)]},sh=>{
    sh.add(taille([[0,-q[2]/2,0],[q[2]*.2,-q[2]*.1,0],[q[2]*.16,q[2]*.18,1],[0,q[2]/2,0]],5),{c:PAL.crystalD,c2:0xd8fbff,ch:'s',jit:.12});}));
  return{parts:[{name:'base',b},{name:'crystal',b:cr,parent:'base',pivot:[0,4,0]},{name:'shards',b:sh,parent:'base',pivot:[0,4,0],anim:[{k:'rot',axis:'y',spin:true,sp:.5}]}],
    bake:SOL,pillars,topY:5.15};};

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

MODELS['set.monolithe']=ctx=>{const b=K.make(91),el=EL[ctx.el]?ctx.el:'feu',G=lueur(el);
  b.add(K.prism([[-.62,.3],[-.42,.48],[.44,.48],[.7,.05],[.5,-.42],[-.1,-.5],[-.6,-.28]],2.25,{taper:.82}),{c:CALCD,c2:PAL.stoneL,jit:.07});          // pierre dressée, en deux pans
  b.add(K.prism([[-.52,.26],[-.34,.4],[.36,.4],[.56,.03],[.4,-.36],[-.1,-.42],[-.5,-.24]],1.3,{y0:2.2,taper:.42}),{p:[.02,0,-.01],r:[0,0,.025],c:PAL.stoneL,c2:CALC,jit:.07});
  b.group({p:[0,1.3,.447],r:[-.039,0,0]},b=>{trait(b,0,-.72,0,.72,.74,{c:PAL.stoneD,jit:0});glyphe(b,SCEAU[el],{p:[0,.05,.012],s:.92,c:G,w:.11});                  // cartouche et grande rune
    glyphe(b,ELS.indexOf(el)*3+2,{p:[0,-.58,.012],s:.2,c:G,w:.16});});
  for(const sd of[1,-1])glyphe(b,ELS.indexOf(el)+(sd>0?4:8),{p:[sd*.3,2.62,.345],r:[-.2,0,0],s:.2,c:PAL.stoneD,ch:'m',w:.16});                           // petites runes gravées
  SH.motif(b,el,{p:[.02,3.48,-.02],s:.62});
  mousse(b,[-.5,.5,.2],.3,3);mousse(b,[.45,2.2,-.1],.24,5);mousse(b,[.2,0,.55],.34,7);
  b.add(K.rock(.3,4,0,.3),{p:[-.75,.14,.25],c:PAL.stone}).add(K.rock(.2,6,0,.3),{p:[.7,.08,.45],c:CALCD});
  return fixe(b);};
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
MODELS['set.panneau']=ctx=>{const b=K.make(98),F=[[-.5,-.11],[.36,-.11],[.56,0],[.36,.11],[-.5,.11]];
  b.add(K.cyl(.06,.08,2.2,6),{p:[0,1.1,0],r:[0,0,-.02],c:PAL.woodD,c2:PAL.wood}).add(K.cone(.09,.12,4),{p:[.04,2.25,0],c:PAL.woodD});
  [[1.95,.15,.04,1,PAL.crystal,10],[1.66,-.3,-.05,-1,PAL.portal,6],[1.38,.7,.03,1,PAL.gold,4]].forEach((q,i)=>b.group({p:[0,q[0],0],r:[0,q[1],q[2]]},b=>b.group({s:[q[3],1,1]},b=>{
    bloc1(b,F,.07,.045,1,{c:i%2?PAL.plank:PAL.woodL,jit:.06});glyphe(b,q[5],{p:[-.08,0,.12],s:.15,c:q[4],ch:'m',w:.22});trait(b,.12,0,.36,0,.03,{c:q[4],jit:0});})));
  b.add(K.rock(.2,3,0,.3),{p:[.12,.07,.08],c:PAL.stone}).add(K.rock(.16,5,0,.3),{p:[-.12,.05,-.06],c:CALCD});
  return fixe(b);};
MODELS['set.ponton']=ctx=>{const b=K.make(99);
  for(let i=0;i<22;i++){const j=b.rnd();b.add(K.box(2.36+j*.1,.06,.42),{p:[(j-.5)*.05,.5+(i%3)*.004,-4.773+i*.4545],r:[0,(b.rnd()-.5)*.03,0],c:K.shade(i%4===1?PAL.woodL:PAL.plank,.86+j*.22),jit:.04});}   // planches du tablier
  for(const sx of[-1,1]){b.add(K.box(.12,.14,9.9),{p:[sx*.95,.4,0],c:PAL.woodD});
    [-4.6,-2.3,0,2.3,4.6].forEach((z,k)=>{b.add(K.cyl(.1,.125,2.95+(k%2)*.14,6),{p:[sx*1.07,-.525+(k%2)*.07,z],r:[0,k*.4,sx*.015],c:PAL.barkD,c2:PAL.wood,jit:.06});                            // pilotis
      if(k%2===0)b.add(K.cyl(.115,.115,.07,6,{open:true}),{p:[sx*1.07,.72,z],c:PAL.rope});});}
  [-4.6,-2.3,0,2.3,4.6].forEach(z=>b.add(K.box(2.2,.1,.1),{p:[0,.32,z],c:PAL.woodD}));                                                                  // traverses
  [[.82,3.5],[-.82,-1.2]].forEach(q=>{b.add(K.cyl(.085,.105,.4,6),{p:[q[0],.73,q[1]],c:PAL.iron}).add(K.cyl(.14,.11,.07,6),{p:[q[0],.96,q[1]],c:PAL.ironL});});   // bittes d'amarrage
  b.add(K.torus(.24,.055,4,8),{p:[-.55,.585,3.9],r:[PI/2,0,0],c:PAL.rope});                                                                              // glène de cordage
  b.add(K.tube(K.curve([[.82,.82,3.5],[1,.7,3.9],[1.1,.55,4.3],[1.07,.75,4.6]],6),.028,3,{open:true}),{c:PAL.rope});                                    // amarre
  return fixe(b);};
MODELS['set.barque']=ctx=>{const b=K.make(100),Z=[-1.75,-1.2,-.4,.5,1.25,1.8],GW=[.42,.62,.72,.66,.4,0],GY=[.42,.36,.33,.36,.46,.62],CW=[.3,.46,.54,.48,.26,0],CY=[-.05,-.12,-.14,-.12,-.04,.14],KY=[-.12,-.2,-.22,-.2,-.1,.14];
  for(let i=0;i<5;i++)for(const sd of[1,-1]){const j=b.rnd();                                                                                            // coque : fond et bordé, visibles dedans et dehors
    b.add(K.face([[0,KY[i],Z[i]],[0,KY[i+1],Z[i+1]],[sd*CW[i+1],CY[i+1],Z[i+1]],[sd*CW[i],CY[i],Z[i]]],{dbl:true}),{c:K.shade(PAL.woodD,1+j*.2),jit:.05});
    b.add(K.face([[sd*CW[i],CY[i],Z[i]],[sd*CW[i+1],CY[i+1],Z[i+1]],[sd*GW[i+1],GY[i+1],Z[i+1]],[sd*GW[i],GY[i],Z[i]]],{dbl:true}),{c:K.shade(i%2?PAL.wood:PAL.plank,.9+j*.2),jit:.05});}
  b.add(K.face([[0,KY[0],Z[0]],[CW[0],CY[0],Z[0]],[GW[0],GY[0],Z[0]],[-GW[0],GY[0],Z[0]],[-CW[0],CY[0],Z[0]]],{dbl:true}),{c:PAL.wood,jit:.05});          // tableau arrière
  for(const sd of[1,-1])b.add(K.tube(Z.map((z,i)=>[sd*GW[i],GY[i]+.01,z]),.04,4),{c:PAL.woodL});                                                         // plat-bord
  b.add(K.box(.08,.52,.1),{p:[0,.44,1.8],r:[.35,0,0],c:PAL.woodD}).add(K.box(.07,.1,3.4),{p:[0,-.2,-.05],c:PAL.woodD});                                  // étrave et quille
  b.add(K.box(1.3,.05,.26),{p:[0,.2,-.62],c:PAL.plank}).add(K.box(1.22,.05,.26),{p:[0,.22,.58],c:PAL.plank}).add(K.box(.62,.05,.3),{p:[0,.28,-1.5],c:PAL.woodL}).add(K.box(.74,.03,2.5),{p:[0,-.1,-.2],c:PAL.plank});   // bancs et plancher
  [[.36,.3,.12,-.1],[-.2,.26,-.08,.06]].forEach((q,i)=>b.group({p:[q[0],q[1],-.1],r:[q[2],q[3],0]},b=>{b.add(K.cyl(.024,.024,2.3,4),{r:[PI/2,0,0],c:PAL.woodL});b.add(K.box(.15,.02,.5),{p:[0,0,1.3],c:PAL.plank});}));   // rames
  b.sym(sd=>b.add(K.box(.05,.12,.05),{p:[sd*.71,.4,-.2],c:PAL.iron}));                                                                                  // tolets
  b.add(K.torus(.15,.04,3,6),{p:[0,-.04,1.05],r:[PI/2,0,0],c:PAL.rope}).add(K.cyl(.2,.16,.2,6),{p:[.2,.02,-1.1],c:PAL.rope,c2:PAL.cream});                // cordage et panier
  return fixe(b);};
MODELS['obj.relique']=ctx=>{const b=K.make(101);
  b.add(K.lathe([[.2,-.45],[.22,-.42],[.08,-.36],[.05,-.2],[.1,-.14],[.05,-.08],[.065,-.02],[.2,.1],[.27,.28],[.26,.32],[.22,.27],[0,.1]],7,{capB:true}),{c:PAL.goldD,c2:PAL.gold,ch:'s',jit:.08});
  for(let k=0;k<4;k++)b.add(K.oct(.035),{p:[.1*Math.sin(k*PI/2+.4),-.14,.1*Math.cos(k*PI/2+.4)],c:[PAL.cloth,PAL.crystal,PAL.portal,EL.bois.main][k],ch:'s'});
  b.add(taille([[0,-.13,0],[.1,-.02,0],[.1,.03,1],[0,.16,0]],6),{p:[0,.3,0],c:PAL.crystal,c2:0xffffff,ch:'g',jit:.06});
  return b;};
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
const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];};
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const frame=(d,u)=>{const Y=nrm(d),Z=nrm(crs(u,Y)),X=crs(Y,Z);return[Math.atan2(-Z[1],Z[2]),Math.asin(Math.max(-1,Math.min(1,Z[0]))),Math.atan2(-Y[0],X[0])];};
const GANT=K.mix(PAL.dirt,PAL.sand,.36),GANT_D=K.shade(PAL.dirt,.86),CUIR=K.mix(PAL.bark,PAL.wood,.5),CUIR_D=PAL.barkD;

const doigt=(b,ax,az,y,rf,ls)=>{const q=(f,rho,dy)=>{const a=(12+(f-12)*ls)*PI/180;return[(ax+rho)*Math.cos(a),y+dy,-(az+rho)*Math.sin(a)];};
  b.add(K.tube([q(12,.0175,0),q(98,.0125,0),q(160,.011,-.001),q(205,.0095,-.002),q(222,.008,-.002)],[rf*1.1,rf*1.22,rf*1.08,rf*.92,rf*.55],5),{c:GANT,jit:.07});};
const paume=(b,ax,yc)=>{
  b.add(K.ico(.05,0),{p:[ax+.011,yc,.034],s:[.44,.94,1],r:[0,.1,0],c:GANT,jit:.06});                      // dos de la main, des jointures au poignet
  b.add(K.ico(.023,0),{p:[-.003,yc+.02,.04],s:[1,1.15,1.1],c:GANT});                                 // éminence du pouce
  b.add(K.ico(.021,0),{p:[.006,yc-.022,.046],s:[1,1.2,1.1],c:GANT_D});};                             // talon de la main
const bras=(b,w,a,u,len)=>b.group({p:w,r:frame(a,u)},b=>{
  b.add(K.lathe([[.031,-.012],[.034,.004],[.036,.022],[.043,.046],[.045,.049],[.0435,.052],[.039,.052]],8),{c:GANT_D,c2:GANT});   // crispin du gant
  b.add(K.lathe([[.0355,.002],[.0398,.005],[.0398,.021],[.0355,.024]],8),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});                  // bracelet de bronze
  for(let i=0;i<5;i++){const t=-1.1+i*.55;b.add(K.oct(.0042),{p:[Math.cos(t)*.0403,.013,Math.sin(t)*.0403],c:PAL.gold,ch:'s',jit:0});}  // rivets
  b.add(K.lathe([[.0375,.048],[.04,.07],[.0425,.11],[.047,.16],[.05,len]],8,{capT:true}),{c:CUIR,c2:K.shade(CUIR,.85)});         // manche de cuir
  b.add(K.cyl(.0432,.0422,.012,8),{p:[0,.074,0],c:CUIR_D});b.add(K.box(.006,.016,.014),{p:[.0432,.074,0],c:PAL.bronzeL,ch:'s'});   // sangle et sa boucle
  for(let i=0;i<3;i++){const y=.1+i*.03,r=.0425+i*.0025;                                                                        // laçage croisé
    for(const sd of[-1,1])b.add(K.box(.004,.034,.0045),{p:[r,y,0],r:[sd*.85,0,0],c:PAL.rope,jit:0});}
  b.add(K.box(.003,len-.09,.007),{p:[.0445,.09+(len-.09)/2,0],r:[0,0,-.06],c:CUIR_D,jit:0});});                                  // fente sous les lacets

const poing=(b,ra)=>{for(const q of[[.03,.0105,1],[.009,.011,1],[-.012,.0105,.97],[-.032,.0095,.88]])doigt(b,ra,ra,q[0],q[1],q[2]);
  b.add(K.tube([[.004,.028,.05],[-.016,.046,.026],[-ra-.0135,.05,-.002],[-ra-.004,.046,-.027],[-ra+.003,.044,-.033]],[.016,.0135,.0125,.0105,.006],5),{c:GANT,jit:.07});  // pouce posé au-dessus de l'index
  paume(b,ra,-.002);};
const BIAIS=frame([-.12,.8,-.59],[.855,-.12,-.5]);

MODELS['vm.pelle']=ctx=>{const b=K.make(51),FER=PAL.ironL;
  const D=[[0,-.012],[.03,-.012],[.085,0],[.1,.065],[.094,.14],[.078,.176],[.064,.2],[.03,.223],[0,.23]],            // demi-lame droite (z, y), tranchant ébréché
    G=[[0,-.012],[.03,-.012],[.085,0],[.1,.065],[.096,.135],[.074,.19],[.036,.222],[0,.23]];                            // demi-lame gauche
  b.group({r:BIAIS},b=>{
    b.add(K.cyl(.0155,.0172,.215,7),{p:[0,.0225,0],c:PAL.wood,c2:PAL.woodL});
    for(const y of[.062,.072,.082])b.add(K.cyl(.0178,.0178,.007,7),{p:[0,y,0],c:PAL.rope,jit:.08});
    b.add(K.cyl(.0192,.0192,.014,7),{p:[0,.1,0],c:PAL.cloth});
    b.add(K.box(.004,.055,.016,1,.6),{p:[-.019,.075,.012],r:[.25,0,.12],c:PAL.cloth,c2:PAL.clothD});b.add(K.box(.004,.04,.014,1,.5),{p:[-.02,.082,-.008],r:[-.3,0,.1],c:PAL.clothD});
    b.add(K.cyl(.015,.015,.118,7),{p:[0,-.094,0],r:[PI/2,0,0],c:PAL.woodD,c2:PAL.wood});
    for(const sd of[-1,1])b.add(K.cyl(.0168,.0168,.012,7),{p:[0,-.094,sd*.06],r:[PI/2,0,0],c:PAL.bronze,ch:'s'});
    b.add(K.cyl(.0195,.0205,.018,7),{p:[0,-.078,0],c:PAL.bronzeL,ch:'s'});
    b.add(K.cyl(.0215,.0185,.092,7),{p:[0,.166,0],c:FER,c2:PAL.steel,ch:'s'});
    b.add(K.cyl(.0208,.0208,.012,7),{p:[0,.122,0],c:PAL.bronze,ch:'s'});
    for(const y of[.15,.185])b.add(K.oct(.005),{p:[-.0205,y,0],c:PAL.gold,ch:'s',jit:0});
    b.group({p:[0,.206,0],r:[0,0,.14],s:[1,1,.92]},b=>{
      [[D,1],[G,-1]].forEach(q=>b.group({r:[0,-q[1]*.2,0]},b=>{
        b.add(K.prism(q[0].map(v=>[v[1],v[0]]),.004,{y0:-.002}),{r:[0,0,PI/2],s:[1,1,q[1]],c:PAL.steel,ch:'s',jit:.08});
        b.add(K.prism(q[0].map(v=>[.008+v[1]*.92,v[0]*.9]),.008,{y0:-.004}),{r:[0,0,PI/2],s:[1,1,q[1]],c:K.mix(FER,PAL.steel,.35),jit:.1});
        b.add(K.box(.012,.006,.05),{p:[-.003,-.011,q[1]*.056],c:PAL.iron,ch:'s'});}));                                 // rebords d'appui
      b.add(K.box(.008,.15,.016,1,.25),{p:[-.004,.068,0],c:PAL.steel,ch:'s'});                                         // nervure centrale
      for(const q of[[.15,.04,.018],[.185,-.03,.014],[.12,-.06,.012],[.2,.02,.01]])b.add(K.oct(q[2]),{p:[-.0045-Math.abs(q[1])*.2,q[0],q[1]],s:[.12,1.3,1],c:PAL.dirt,jit:.15}); // terre collée
    });
    poing(b,.0165);
    bras(b,[.018,-.004,.08],[.19,-.67,.72],[-1,.2,.3],.2);
  });
  return{parts:[{name:'body',b}],bake:{ground:0,jit:.04},hold:{p:[.825,-.315,-.65],r:[-.3,-.1,-.14]}};};
MODELS['vm.marteau']=ctx=>{const b=K.make(61),HY=.252;
  b.group({r:BIAIS},b=>{
    b.add(K.cyl(.0158,.018,.3,7),{p:[0,.065,0],c:PAL.wood,c2:PAL.woodL});
    b.add(K.cyl(.0172,.0188,.15,7),{p:[0,.008,0],c:CUIR_D,c2:CUIR,jit:.08});
    for(const y of[.058,.069,.08])b.add(K.cyl(.0186,.0186,.006,7),{p:[0,y,0],c:PAL.rope,jit:.08});
    b.add(K.lathe([[0,-.104],[.016,-.1],[.0215,-.09],[.0215,-.078],[.018,-.072]],7),{c:PAL.bronze,c2:PAL.bronzeL,ch:'s'});
    b.add(K.tube(K.curve([[0,-.1,.012],[-.012,-.125,.03],[-.004,-.15,.05],[.012,-.132,.062],[.006,-.108,.03]],8),.0035,4),{c:CUIR_D,jit:0});
    b.add(K.box(.086,.09,.1),{p:[0,HY,0],c:PAL.stone,jit:.07});
    for(const sd of[-1,1]){b.add(K.box(.096,.036,.1,.84,.84),{p:[0,HY,sd*.067],r:[sd*PI/2,0,0],c:PAL.stoneL,c2:PAL.stone,jit:.07});
      b.add(K.box(.1,.104,.013),{p:[0,HY,sd*.043],c:PAL.bronze,ch:'s'});
      for(const y of[-.03,.03])b.add(K.oct(.0055),{p:[-.051,HY+y,sd*.043],c:PAL.gold,ch:'s',jit:0});}
    b.add(K.cyl(.0245,.021,.022,7),{p:[0,HY-.055,0],c:PAL.bronzeL,ch:'s'});                                            // douille sous la tête
    b.add(K.cyl(.017,.022,.012,7),{p:[0,HY+.051,0],c:PAL.bronze,ch:'s'});b.add(K.box(.008,.008,.024),{p:[0,HY+.058,0],c:PAL.iron,ch:'s'}); // coin de serrage
    b.add(K.box(.004,.03,.004),{p:[-.0435,HY+.02,-.03],r:[.5,0,0],c:PAL.stoneDD,jit:0});b.add(K.box(.004,.022,.004),{p:[-.0435,HY-.026,.026],r:[-.7,0,0],c:PAL.stoneDD,jit:0}); // fissures
    for(const sd of[-1,1])b.group({p:[sd*.0438,HY,0]},b=>{
      b.add(K.box(.003,.056,.007),{c:PAL.rune,ch:'g',jit:0});
      b.add(K.box(.003,.03,.006),{p:[0,.011,.011],r:[-.85,0,0],c:PAL.rune,ch:'g',jit:0});
      b.add(K.box(.003,.03,.006),{p:[0,.011,-.011],r:[.85,0,0],c:PAL.rune,ch:'g',jit:0});
      b.add(K.oct(.0055),{p:[0,-.034,0],s:[.3,1,1],c:PAL.crystal,ch:'g',jit:0});});
    poing(b,.0178);
    bras(b,[.018,-.004,.08],[.19,-.67,.72],[-1,.2,.3],.2);
  });
  return{parts:[{name:'body',b}],bake:{ground:0,jit:.04},hold:{p:[.7,-.29,-.56],r:[-.12,-.1,-.12]}};};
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
const {PAL,TAU}=K,PI=Math.PI;
const HP=[[0,1],[.5,.74],[.86,.36],[1,-.2],[.9,-.68],[.6,-.92],[-.6,-.92],[-.9,-.68],[-1,-.2],[-.86,.36],[-.5,.74]];
MODELS['set.navire']=ctx=>{const b=K.make(77),KL=0x17121c,WD=0x2c2132,W=0x4b3a4c,WL=0x7a6068,DK=0x6a5648,SA=0x4a1528,SB=0x1d1420,GL=0xb07bff,BR=0x8a6a3a;
  const P=k=>HP.map(q=>[q[0]*3.7*k,q[1]*12*(.9+.1*k)]),wAt=z=>3.7*(z>4?Math.max(.15,1-(z-4)/9):z<-8?.9-(-8-z)/9:1);
  b.add(K.prism(P(.55),1.5,{y0:-1.6}),{c:KL,c2:WD,jit:.06});b.add(K.prism(P(1),2.1,{y0:-.1}),{c:WD,c2:W,jit:.07});b.add(K.prism(P(1.05),.26,{y0:1.95}),{c:WL,c2:W,jit:.04});b.add(K.prism(P(.94),.07,{y0:2.2}),{c:DK,c2:0x54443a,jit:.05});
  for(const y of[.55,1.25])b.add(K.prism(P(1.02),.07,{y0:y}),{c:KL,jit:.03});                                           // préceintes
  for(let i=0;i<7;i++){const z=-8+i*2.6;for(const sd of[1,-1])b.add(K.cyl(.62,.62,.14,8),{p:[sd*(wAt(z)*1.02+.08),1.7,z],r:[0,0,PI/2],c:i%2?SA:SB,c2:i%2?0x6a2238:0x2c2230,jit:.03});
    for(const sd of[1,-1])b.add(K.oct(.16),{p:[sd*(wAt(z)*1.02+.2),1.7,z],c:BR,ch:'s'});}
  b.add(K.tube([[0,1.6,10.4],[0,3.6,12.5],[0,6.2,12.9],[0,8.1,11.8]],[.62,.5,.4,.34],6),{c:WD,c2:W,jit:.05});
  b.add(K.box(1.15,1,1.9,.55,.7),{p:[0,8.2,12.5],r:[.5,0,0],c:W,c2:WL,jit:.05});b.add(K.box(.7,.4,1.3,.6,.5),{p:[0,7.55,13.3],r:[.75,0,0],c:WD,jit:.04});
  for(const sd of[1,-1]){b.add(K.oct(.2),{p:[sd*.5,8.55,12.95],c:GL,ch:'g'});b.add(K.tube([[sd*.45,8.7,12],[sd*1.1,9.6,11.4],[sd*1.25,10.6,11.9]],[.2,.13,0],5),{c:0xd8cdb8,jit:.03});
    for(let k=0;k<3;k++)b.add(K.cone(.1,.4,4),{p:[sd*.28,7.3-k*.02,13.0+k*.32],r:[PI,0,0],c:0xe8dfcc});}
  b.add(K.tube([[0,1.6,-10.6],[0,3.8,-12.2],[0,6,-11.9],[0,6.6,-10.8],[0,5.9,-10.3]],[.55,.44,.34,.26,.14],6),{c:WD,c2:W,jit:.05});b.add(K.oct(.3),{p:[0,5.6,-10.5],c:GL,ch:'g'});
  b.add(K.box(5.2,1.1,4.2),{p:[0,2.8,-8.2],c:WD,c2:W,jit:.05});b.add(K.box(5.5,.14,4.5),{p:[0,3.42,-8.2],c:DK,jit:.04});for(const sd of[1,-1])b.add(K.box(.16,.9,4.3),{p:[sd*2.6,3.9,-8.2],c:WL,jit:.03});
  b.add(K.torus?K.torus(.55,.07,5,10):K.cyl(.55,.55,.08,10),{p:[0,4.3,-7],r:[0,0,0],c:BR,ch:'s'});
  b.add(K.cyl(.2,.36,16.5,8),{p:[0,2.2+8.25,-.8],c:WD,c2:W,jit:.03});b.add(K.cyl(.12,.12,10.4,6),{p:[0,16.6,-.8],r:[0,0,PI/2],c:WD});b.add(K.cyl(.1,.1,9.2,6),{p:[0,7,-.8],r:[0,0,PI/2],c:WD});
  for(let k=0;k<5;k++){const u=(k-2)/2,h=9.3-(k%2)*.5-(k===4?1.6:0);b.add(K.box(1.98,h,.1),{p:[u*3.96,16.5-h/2,-.8+.75-Math.abs(u)*.75],r:[0,-u*.32,0],c:k%2?SB:SA,c2:k%2?0x2a1e2c:0x6a1c36,jit:.03});}
  b.add(K.oct(1),{p:[0,12.2,.02],s:[1.5,2.1,.08],c:GL,c2:0xe6d4ff,ch:'g'});b.add(K.oct(1),{p:[0,12.2,.06],s:[.5,.8,.1],c:SB});
  b.add(K.cyl(.5,.62,.9,7),{p:[0,17.4,-.8],c:WD,c2:W});b.add(K.box(.08,1.5,2.4),{p:[0,19,-2.1],c:SA,c2:0x6a1c36,jit:.03});b.add(K.cyl(.05,.05,2.6,4),{p:[0,18.9,-.8],c:WD});
  for(const q of[[0,2.4,10.3],[0,3.4,-9.8],[3.5,2.3,-2.2],[-3.5,2.3,-2.2],[3.5,2.3,.8],[-3.5,2.3,.8]])b.add(K.tube([[0,17,-.8],q],.045,4),{c:KL});
  for(const q of[[2.4,3.1,6.5],[-2.4,3.1,6.5],[2.2,4.3,-6.4],[-2.2,4.3,-6.4]]){b.add(K.cyl(.05,.05,1,4),{p:[q[0],q[1]-.5,q[2]],c:KL});b.add(K.oct(.26),{p:q,c:GL,c2:0xe6d4ff,ch:'g'});}
  for(const q of[[1.9,2.65,2.8],[-2.1,2.65,3.6],[1.4,2.65,-4.4]])b.add(K.cyl(.48,.48,.86,8),{p:q,c:0x5a4636,c2:0x7a6048,jit:.04});
  for(const sd of[1,-1])b.add(K.box(1.3,.12,7),{p:[sd*2.1,.75,11.2],r:[.36,sd*.22,0],c:DK,c2:0x54443a,jit:.05});
  return b;};
}
{const GARDE=['vm.pelle','vm.marteau','hero.avatar'].map(k=>[k,MODELS[k]]);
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
GARDE.forEach(q=>{MODELS[q[0]]=q[1];});for(const k of['vm.masse','vm.leurre','vm.radio'])delete MODELS[k];}
const MODELS_JEU=Object.assign({},MODELS);const PROPOS_ERR=[];
const PROPOS=Object.keys(MODELS).filter(k=>MODELS[k]!==MODELS_JEU[k]);
(window.LOTS=window.LOTS||{})["ile.html"]={MODELS,MODELS_JEU,PROPOS,PROPOS_ERR,CAT:{"jeu":"ile","titre":"L’Île des Cinq","groupes":[{"nom":"Bestiaire (attaquants et boss)","items":[{"k":"enemy.b","id":"enemy.b","n":"Lutin","t":"el","el0":"feu","az":25},{"k":"enemy.tank","id":"enemy.tank","n":"Bélier","t":"el","el0":"terre","az":25},{"k":"enemy.air","id":"enemy.air","n":"Raie des vents","t":"el","el0":"vent","az":25},{"k":"enemy.dig","id":"enemy.dig","n":"Foreur","t":"el","el0":"terre","az":25},{"k":"enemy.ste","id":"enemy.ste","n":"Spectre","t":"el","el0":"elec","az":25},{"k":"enemy.rng","id":"enemy.rng","n":"Mage","t":"el","el0":"feu","az":25},{"k":"enemy.inc","id":"enemy.inc","n":"Incendiaire","t":"el","el0":"feu","az":25},{"k":"enemy.soi","id":"enemy.soi","n":"Soigneur","t":"el","el0":"eau","az":25},{"k":"enemy.bro","id":"enemy.bro","n":"Brouilleur","t":"el","el0":"elec","az":25},{"k":"enemy.gol","id":"enemy.gol","n":"Golem","t":"el","el0":"terre","az":25},{"k":"enemy.ecl","id":"enemy.ecl","n":"Éclat","t":"el","el0":"terre","az":25},{"k":"enemy.sem","id":"enemy.sem","n":"Semeur","t":"el","el0":"bois","az":25},{"k":"enemy.tou","id":"enemy.tou","n":"Tourbillon","t":"el","el0":"vent","az":25},{"k":"enemy.gra","id":"enemy.gra","n":"Graine","t":"el","el0":"bois","az":25},{"k":"boss.1","id":"boss.1","n":"Boss 1 : la Brute","t":"el","el0":"feu","az":25},{"k":"boss.2","id":"boss.2","n":"Boss 2 : le Seigneur invocateur","t":"el","el0":"eau","az":25},{"k":"boss.3","id":"boss.3","n":"Boss 3 : le Titan des Cinq","t":"el","el0":"terre","az":25}]},{"nom":"Défenses","items":[{"k":"tower.mortier","id":"tower.mortier","n":"Bombarde (tour)","t":"std","az":25,"sel":[{"id":"els","nom":"Éléments achetés","vals":[["feu","1 élément : feu"],["eau","1 élément : eau"],["feu,eau","2 éléments : feu, eau"],["feu,feu,feu","3 fois feu (spécialité)"],["feu,eau,bois,terre,elec","5 éléments différents"],["feu,feu,feu,eau,eau,eau,bois,bois,bois","9 éléments (maximum)"]]}]},{"k":"tower.canon","id":"tower.canon","n":"Canon (tour)","t":"std","az":25,"sel":[{"id":"els","nom":"Éléments achetés","vals":[["feu","1 élément : feu"],["eau","1 élément : eau"],["feu,eau","2 éléments : feu, eau"],["feu,feu,feu","3 fois feu (spécialité)"],["feu,eau,bois,terre,elec","5 éléments différents"],["feu,feu,feu,eau,eau,eau,bois,bois,bois","9 éléments (maximum)"]]}]},{"k":"tower.archer","id":"tower.archer","n":"Tour de guet","t":"std","az":25,"sel":[{"id":"els","nom":"Éléments achetés","vals":[["feu","1 élément : feu"],["eau","1 élément : eau"],["feu,eau","2 éléments : feu, eau"],["feu,feu,feu","3 fois feu (spécialité)"],["feu,eau,bois,terre,elec","5 éléments différents"],["feu,feu,feu,eau,eau,eau,bois,bois,bois","9 éléments (maximum)"]]}]},{"k":"wall","id":"wall","n":"Mur du joueur","t":"niv","nmax":3,"az":25},{"k":"shot.bomb","id":"shot.bomb","n":"Projectile : bombe","t":"el"},{"k":"shot.ball","id":"shot.ball","n":"Projectile : boulet","t":"el"},{"k":"shot.arrow","id":"shot.arrow","n":"Projectile : flèche","t":"el"}]},{"nom":"Navire des envahisseurs","items":[{"k":"set.navire","id":"set.navire","n":"Navire de guerre","t":"std","ref":0,"az":25}]},{"nom":"Héros","items":[{"k":"hero.braise","id":"hero.braise","n":"Braise (mage de feu)","t":"hero","el0":"feu","az":205,"info":"Regarde vers −Z · feu d’origine"},{"k":"hero.roc","id":"hero.roc","n":"Roc (tank)","t":"hero","el0":"terre","az":205,"info":"Regarde vers −Z · terre d’origine"},{"k":"hero.sylve","id":"hero.sylve","n":"Sylve","t":"hero","el0":"bois","az":205,"info":"Regarde vers −Z · bois d’origine"},{"k":"hero.volt","id":"hero.volt","n":"Volt","t":"hero","el0":"elec","az":205,"info":"Regarde vers −Z · élec d’origine"},{"k":"hero.ondine","id":"hero.ondine","n":"Ondine","t":"hero","el0":"eau","az":205,"info":"Regarde vers −Z · eau d’origine"},{"k":"hero.zephyr","id":"hero.zephyr","n":"Zéphyr","t":"hero","el0":"vent","az":205,"info":"Regarde vers −Z · vent d’origine"}]},{"nom":"Armes","items":[{"k":"vm.pistolet","id":"vm.pistolet","n":"Pistolet","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.assaut","id":"vm.assaut","n":"Fusil d’assaut","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.sniper","id":"vm.sniper","n":"Fusil de précision","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.fusil","id":"vm.fusil","n":"Fusil","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pompe","id":"vm.pompe","n":"Fusil à pompe","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.lance","id":"vm.lance","n":"Lance-flammes","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.pelle","id":"vm.pelle","n":"Pelle","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.marteau","id":"vm.marteau","n":"Marteau","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0},{"k":"vm.grappin","id":"vm.grappin","n":"Grappin","t":"arme","info":"Vue en main : l’avant est vers −Z","az":60,"ref":0}]},{"nom":"Décors et nature","items":[{"k":"nat.pin1","id":"nat.pin1","n":"Pin 1","t":"std"},{"k":"nat.pin2","id":"nat.pin2","n":"Pin 2","t":"std"},{"k":"nat.pin3","id":"nat.pin3","n":"Pin 3","t":"std"},{"k":"nat.arbre1","id":"nat.arbre1","n":"Arbre 1","t":"std"},{"k":"nat.arbre2","id":"nat.arbre2","n":"Arbre 2","t":"std"},{"k":"nat.arbre3","id":"nat.arbre3","n":"Arbre 3","t":"std"},{"k":"nat.palmier","id":"nat.palmier","n":"Palmier","t":"std"},{"k":"nat.arbreMort","id":"nat.arbreMort","n":"Arbre mort","t":"std"},{"k":"nat.souche","id":"nat.souche","n":"Souche","t":"std"},{"k":"nat.tronc","id":"nat.tronc","n":"Tronc couché","t":"std"},{"k":"nat.buisson1","id":"nat.buisson1","n":"Buisson 1","t":"std"},{"k":"nat.buisson2","id":"nat.buisson2","n":"Buisson 2","t":"std"},{"k":"nat.fougere","id":"nat.fougere","n":"Fougère","t":"std"},{"k":"nat.herbe","id":"nat.herbe","n":"Touffe d’herbe","t":"std"},{"k":"nat.fleur1","id":"nat.fleur1","n":"Fleur 1","t":"std"},{"k":"nat.fleur2","id":"nat.fleur2","n":"Fleur 2","t":"std"},{"k":"nat.fleur3","id":"nat.fleur3","n":"Fleur 3","t":"std"},{"k":"nat.rocher1","id":"nat.rocher1","n":"Rocher 1","t":"std"},{"k":"nat.rocher2","id":"nat.rocher2","n":"Rocher 2","t":"std"},{"k":"nat.rocher3","id":"nat.rocher3","n":"Rocher 3","t":"std"},{"k":"nat.caillou","id":"nat.caillou","n":"Caillou","t":"std"},{"k":"nat.rocherMousse","id":"nat.rocherMousse","n":"Rocher moussu","t":"std"},{"k":"nat.champi","id":"nat.champi","n":"Champignons","t":"std"},{"k":"nat.roseaux","id":"nat.roseaux","n":"Roseaux","t":"std"},{"k":"nat.nuage1","id":"nat.nuage1","n":"Nuage 1","t":"std","sol":0},{"k":"nat.nuage2","id":"nat.nuage2","n":"Nuage 2","t":"std","sol":0},{"k":"nat.recif","id":"nat.recif","n":"Récif","t":"std"},{"k":"nat.ilot","id":"nat.ilot","n":"Îlot","t":"std"},{"k":"nat.mouette","id":"nat.mouette","n":"Mouette","t":"std","sol":0},{"k":"set.portail","id":"set.portail","n":"Portail","t":"std"},{"k":"set.etal","id":"set.etal","n":"Étal","t":"std"},{"k":"set.marchand","id":"set.marchand","n":"Marchand (étal avec personnage)","t":"std"},{"k":"set.lanterne","id":"set.lanterne","n":"Lanterne","t":"std"},{"k":"set.statue","id":"set.statue","n":"Statue","t":"std"},{"k":"set.colonne","id":"set.colonne","n":"Colonne","t":"std"},{"k":"set.arche","id":"set.arche","n":"Arche","t":"std"},{"k":"set.caisses","id":"set.caisses","n":"Caisses","t":"std"},{"k":"set.barriere","id":"set.barriere","n":"Barrière","t":"std"},{"k":"set.panneau","id":"set.panneau","n":"Panneau","t":"std"},{"k":"set.ponton","id":"set.ponton","n":"Ponton","t":"std"},{"k":"set.barque","id":"set.barque","n":"Barque","t":"std"},{"k":"set.coeur","id":"set.coeur","n":"Sanctuaire du cœur","t":"el"},{"k":"obj.relique","id":"obj.relique","n":"Relique","t":"std"},{"k":"set.monolithe","id":"set.monolithe","n":"Monolithe","t":"el"}]},{"nom":"Habitants","items":[{"k":"pnj.villageois","id":"pnj.villageois","n":"Villageois","t":"std","sel":[{"id":"v","nom":"Variante","vals":[["0","Variante 1"],["1","Variante 2"],["2","Variante 3"]]}],"az":205},{"k":"pnj.animal","id":"pnj.animal","n":"Animal","t":"std","az":205},{"k":"pnj.guide","id":"pnj.guide","n":"Guide","t":"std","az":205}]}]}};
})();
