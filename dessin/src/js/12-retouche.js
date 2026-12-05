// Le mode « Retoucher » (inspiré de Blender) : le dessinateur touche une pièce du modèle pour la choisir, puis la déplace, la tourne, change sa taille
// ou sa couleur, la copie, la supprime, ajoute une forme simple ; en mode Points, il attrape les sommets de la pièce. Miroir gauche/droite, annuler, rétablir.
// Une pièce = un objet d'un constructeur K : « body:12 » (partie « body », 13e objet ajouté par le code) ; « +0 », « +1 »… : les pièces ajoutées.
// Un point = un sommet de la forme de la pièce (les sommets à la même place sont soudés) : son numéro est sa place dans la liste des sommets soudés.
// Les retouches visent une variante du modèle (niveau, armé, choix… mais pas l'élément) et son empreinte : si le code du modèle change, elles ne s'appliquent plus.
// Elles restent sur le téléphone (localStorage « atelier.retouches ») ; « Envoyer » télécharge un .json que le dessinateur dépose dans dessin/retouches/
// (page d'envoi de GitHub) ; son Claude les recopie dans le code du modèle (LISEZMOI § 11). Celles du dépôt (RETOUCHES_DEPOT) se voient pour tous.

// ---------------------------------------------------------------- les retouches gardées : sur ce téléphone, puis celles du dépôt
const RET={depot:RETOUCHES_DEPOT||{},local:{}};
try{RET.local=JSON.parse(localStorage.getItem('atelier.retouches')||'{}')||{};}catch(_){RET.local={};}
function sauverLocal(){try{localStorage.setItem('atelier.retouches',JSON.stringify(RET.local));return true;}catch(_){return false;}}
const variante=ctx=>Object.keys(ctx).filter(k=>k!=='el'&&k!=='P').sort().map(k=>k+'='+ctx[k]).join('&')||'-';
const videR=v=>!v||!(v.ajouts&&v.ajouts.length)&&!Object.keys(v.pieces||{}).length;
function retouchesDe(k,vr,seul){for(const[d,src]of[['local',RET.local],['depot',RET.depot]]){if(seul&&seul!==d)continue;const t=src[k],v=t&&t.variantes&&t.variantes[vr];if(v&&!videR(v))return{v,d};}return null;}
const piecesDe=rec=>rec&&rec.items?[{name:'body',b:rec}]:(rec&&rec.parts||[]);
// l'empreinte d'un modèle : parties, nombre d'objets, matrice et forme de chaque objet (change dès que le code du modèle change)
const SOMMES=new WeakMap();
function sommeForme(s){let r=SOMMES.get(s);if(r===undefined){let a=0;const v=s.v;for(let i=0;i<v.length;i++)a+=v[i]*(i%7+1);r=v.length+':'+a.toFixed(3);SOMMES.set(s,r);}return r;}
function empreinte(parts){let h=2166136261;const mot=t=>{for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}};
  for(const p of parts){mot('|'+p.name+'#'+p.b.items.length);for(const it of p.b.items){mot(sommeForme(it.shape));mot(it.m.map(x=>x.toFixed(4)).join(','));}}
  return(h>>>0).toString(16).padStart(8,'0');}

// ---------------------------------------------------------------- petits calculs (vecteurs, matrices 3x4 en lignes comme K)
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}};
const ap=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const ap3=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]];
const mT=t=>[1,0,0,t[0],0,1,0,t[1],0,0,1,t[2]],mS=s=>[s[0],0,0,0,0,s[1],0,0,0,0,s[2],0],MX=[-1,0,0,0,0,1,0,0,0,0,1,0];
const AXES={x:[1,0,0],y:[0,1,0],z:[0,0,1]};
function mRot(a,g){const c=Math.cos(g),s=Math.sin(g),t=1-c,x=a[0],y=a[1],z=a[2];return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,0,t*x*y+s*z,t*y*y+c,t*y*z-s*x,0,t*x*z-s*y,t*y*z+s*x,t*z*z+c,0];}
const autour=(c,m)=>K.mul(mT(c),K.mul(m,mT([-c[0],-c[1],-c[2]])));
function inv34(m){const a=m[0],b=m[1],c=m[2],d=m[4],e=m[5],f=m[6],g=m[8],h=m[9],i=m[10],A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C;if(!(Math.abs(D)>1e-12))return null;const k=1/D,
  r=[A*k,(c*h-b*i)*k,(b*f-c*e)*k,0,B*k,(a*i-c*g)*k,(c*d-a*f)*k,0,C*k,(b*g-a*h)*k,(a*e-b*d)*k,0],t=ap3(r,[m[3],m[7],m[11]]);r[3]=-t[0];r[7]=-t[1];r[11]=-t[2];return r;}
const arr=(x,n=1e5)=>Math.round(x*n)/n||0;
const arrM=M=>M.map(x=>arr(x));
// une matrice lue comme position, rotation (degrés, ordre XYZ comme K.trs) et taille : pour le fichier envoyé à son Claude
function enTrs(M){const s=[Math.hypot(M[0],M[4],M[8]),Math.hypot(M[1],M[5],M[9]),Math.hypot(M[2],M[6],M[10])];if(det3(M)<0)s[0]=-s[0];
  const r=(i,j)=>M[i*4+j]/(s[j]||1),y=Math.asin(Math.max(-1,Math.min(1,r(0,2))));let x,z;
  if(Math.abs(r(0,2))<.99999){x=Math.atan2(-r(1,2),r(2,2));z=Math.atan2(-r(0,1),r(0,0));}else{x=Math.atan2(r(2,1),r(1,1));z=0;}
  const dg=a=>arr(a*180/Math.PI,1e3);return{p:[arr(M[3],1e4),arr(M[7],1e4),arr(M[11],1e4)],r:[dg(x),dg(y),dg(z)],s:s.map(v=>arr(v,1e4))};}
const det3=m=>m[0]*(m[5]*m[10]-m[6]*m[9])-m[1]*(m[4]*m[10]-m[6]*m[8])+m[2]*(m[4]*m[9]-m[5]*m[8]);

// ---------------------------------------------------------------- formes : points soudés, arêtes, sommets déplacés, formes ajoutées
const SOUDE=new WeakMap();
function soudure(s){let r=SOUDE.get(s);if(r)return r;const v=s.v,n=v.length/3,idx=new Int32Array(n),U=[],vu=new Map(),E=new Set(),A=[];
  for(let i=0;i<n;i++){const q=Math.round(v[i*3]*1e4)+','+Math.round(v[i*3+1]*1e4)+','+Math.round(v[i*3+2]*1e4);let u=vu.get(q);if(u===undefined){u=U.length;vu.set(q,u);U.push([v[i*3],v[i*3+1],v[i*3+2]]);}idx[i]=u;}
  for(let t=0;t+2<n;t+=3)for(let q=0;q<3;q++){const a=idx[t+q],b=idx[t+(q+1)%3];if(a===b)continue;const lo=Math.min(a,b),hi=Math.max(a,b),key=lo+'.'+hi;if(!E.has(key)){E.add(key);A.push(lo,hi);}}
  r={idx,U,A};SOUDE.set(s,r);return r;}
function formeBougee(s,pts){const w=soudure(s),v=Array.from(s.v);for(let i=0;i<w.idx.length;i++){const d=pts[w.idx[i]];if(d){v[i*3]+=d[0];v[i*3+1]+=d[1];v[i*3+2]+=d[2];}}return{v,n:s.n};}
// l'œil triangulaire (d'après la photo envoyée par le dessinateur le 30/11) : un cadre en relief autour d'un creux, regard vers +Z, pointe vers +X
// (l'extérieur d'un œil placé à droite de l'écran ; à gauche, ajouterForme le retourne). verre=true : le verre seul, qui se pose dans le creux.
// Contour relevé sur la photo : un triangle (coin du haut, pointe, coin du bas) au côté intérieur un peu bombé, coins arrondis sur une petite longueur (la pointe reste vive) ;
// cadre plus fin en haut et à gauche, plus épais vers la pointe et en bas ; bord intérieur poussé vers le dedans, anneaux du dos vers l'avant ; ombrage lisse sous 60°.
// Pour le recopier dans un modèle (LISEZMOI § 11) : copier cette fonction dans le fichier du modèle.
function formeOeil(verre){
  // [x, y, arrondi, largeur du cadre] : coin du haut, pointe, coin du bas, puis le côté intérieur bombé qui remonte
  const C0=[[-.43,.491,.02,.045],[.439,-.052,0,.065],[-.036,-.5,.06,.07],[-.148,-.464,.04,.06],[-.224,-.397,.04,.055],[-.296,-.285,.04,.05],[-.35,-.173,.04,.05],
    [-.395,-.061,.04,.05],[-.422,.074,.04,.05],[-.439,.209,.04,.05],[-.439,.343,.04,.05]];
  // le bord intérieur du cadre, pris sur le contour encore pointu : chaque coin poussé vers le dedans (bissectrice), à sa largeur des deux bords
  const n0=C0.length,sens=C0.reduce((t,p,i)=>{const q=C0[(i+1)%n0];return t+p[0]*q[1]-q[0]*p[1];},0)>0?1:-1;
  const nIn=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l*sens,dx/l*sens];};
  const I0=C0.map((p,i)=>{const a=nIn(C0[(i+n0-1)%n0],p),b=nIn(p,C0[(i+1)%n0]),m=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(m[0],m[1])||1,u=[m[0]/l,m[1]/l],d=p[3]/Math.max(.35,u[0]*a[0]+u[1]*a[1]);return[p[0]+u[0]*d,p[1]+u[1]*d,p[2]];});
  // puis les deux contours arrondis de la même façon (mêmes points) : un coin est remplacé par deux points, à « arrondi » de lui sur ses deux côtés (deux passes)
  const mel=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),coupe=L=>L.flatMap((p,i)=>{if(!p[2])return[p];
    const vers=q=>{const m=mel(p,q,Math.min(.4,p[2]/Math.hypot(q[0]-p[0],q[1]-p[1])));m[2]=p[2]/2;return m;};return[vers(L[(i+L.length-1)%L.length]),vers(L[(i+1)%L.length])];});
  const O=coupe(coupe(C0)),I=coupe(coupe(I0)),n=O.length;
  // le centre du creux : celui de la surface (les points sont plus serrés sur le côté bombé)
  const air=I.reduce((t,p,i)=>{const q=I[(i+1)%n],x=p[0]*q[1]-q[0]*p[1];return[t[0]+x,t[1]+(p[0]+q[0])*x,t[2]+(p[1]+q[1])*x];},[0,0,0]),c=[air[1]/(3*air[0]),air[2]/(3*air[0])],at=(L,z,t=0)=>L.map(p=>[p[0]+(c[0]-p[0])*t,p[1]+(c[1]-p[1])*t,z]),pt=z=>O.map(()=>[c[0],c[1],z]);
  // les anneaux, du dos vers l'avant : dos, tour, arête du cadre, bord intérieur, fond du creux (un peu bombé) ; le verre : une lentille mince
  const R=verre?[pt(.028),at(I,.028,.03),at(I,.042,.03),at(I,.05,.5),pt(.054)]
    :[pt(0),at(O,0),at(O,.05),O.map((p,i)=>[(p[0]+I[i][0])/2,(p[1]+I[i][1])/2,.09]),at(I,.065),at(I,.025),at(I,.032,.5),pt(.036)];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  let F=[];
  for(let r=0;r+1<R.length;r++)for(let k=0;k<n;k++){const a=R[r][k],b=R[r][(k+1)%n],d=R[r+1][(k+1)%n],e=R[r+1][k];F.push([a,b,d],[a,d,e]);}
  F=F.filter(t=>Math.hypot(...cr(sub(t[1],t[0]),sub(t[2],t[0])))>1e-10);
  // tournés vers dehors : volume positif
  if(F.reduce((t,f)=>t+dt(f[0],cr(f[1],f[2])),0)<0)F=F.map(f=>[f[0],f[2],f[1]]);
  // normales lisses : moyenne des faces voisines qui font moins de 60° avec la face
  const fn=F.map(f=>cr(sub(f[1],f[0]),sub(f[2],f[0]))),un=fn.map(q=>{const l=Math.hypot(...q)||1;return[q[0]/l,q[1]/l,q[2]/l];}),cle=p=>p.map(x=>Math.round(x*1e4)).join(','),vois=new Map(),v=[],nn=[];
  F.forEach((f,i)=>f.forEach(p=>{const k=cle(p);if(!vois.has(k))vois.set(k,[]);vois.get(k).push(i);}));
  F.forEach((f,i)=>f.forEach(p=>{let m=[0,0,0];for(const j of vois.get(cle(p)))if(dt(un[i],un[j])>.5)m=[m[0]+fn[j][0],m[1]+fn[j][1],m[2]+fn[j][2]];const l=Math.hypot(...m)||1;v.push(p[0],p[1],p[2]);nn.push(m[0]/l,m[1]/l,m[2]/l);}));
  return{v,n:nn};}
// les formes du bouton « Forme » : [nom, fabrication, options] ; asym : pointe vers l'extérieur (retournée à gauche, jumelle en miroir) ;
// doux : ombrage lisse, sans tache ; c : sa couleur de départ (sinon celle de la pièce choisie) ; ch : 'g' = sans ombre ni lumière (le verre : blanc pur, comme le veut le dessinateur)
const FORMES={cube:['Cube',()=>K.box(1,1,1)],cyl:['Cylindre',()=>K.cyl(.5,.5,1,12)],cone:['Cône',()=>K.cone(.5,1,12)],boule:['Boule',()=>K.sph(.5,12,8)],
  pierre:['Pierre',()=>K.ico(.5,1)],pyramide:['Pyramide',()=>K.box(1,1,1,0,0)],toit:['Toit',()=>K.box(1,1,1,0,1)],
  oeil:['Œil',()=>formeOeil(false),{asym:1,doux:1,c:'#3a4249'}],verre:['Verre d’œil',()=>formeOeil(true),{asym:1,doux:1,c:'#ffffff',ch:'g'}]};
const FORMES_C={};
const formeAjout=f=>FORMES_C[f]||(FORMES_C[f]=(FORMES[f]||FORMES.cube)[1]());
const formeO=f=>{const q=(FORMES[f]||FORMES.cube)[2]||{},o={c:0xcfd5dc};if(q.doux)Object.assign(o,{flat:false,jit:0});if(q.ch)o.ch=q.ch;return o;};
// une couleur de retouche : '#rrggbb', ou 'el:main' (une couleur de l'élément du héros, qui suit l'élément choisi)
function couleurDe(c,ctx){if(typeof c==='number')return c;if(typeof c==='string'&&c.startsWith('el:')){const P=ctx&&K.EL[ctx.el]||K.EL.feu,q=P[c.slice(3)];return q===undefined?0xffffff:q;}return parseInt(String(c).replace('#',''),16)||0;}

// ---------------------------------------------------------------- appliquer des retouches à un modèle (les objets de chaque partie, après retouches)
function appliquer(parts,v,ctx){
  const orig=new Map(),pieces=v.pieces||{},out=[];
  for(const p of parts)p.b.items.forEach((it,i)=>orig.set(p.name+':'+i,it));
  for(const p of parts){const items=[],ids=[],bases=[];
    const pousse=(id,base)=>{const e=pieces[id];if(e&&e.x)return;let shape=base.shape,m=base.m,o=base.o;
      if(e){if(e.pts&&Object.keys(e.pts).length)shape=formeBougee(base.shape,e.pts);if(e.M)m=e.M;if(e.c!==undefined&&e.c!==null)o=Object.assign({},o,{c:couleurDe(e.c,ctx),c2:undefined});}
      items.push({shape,m,o});ids.push(id);bases.push(base);};
    p.b.items.forEach((it,i)=>pousse(p.name+':'+i,it));
    for(const a of v.ajouts||[]){if(a.part!==p.name)continue;const src=a.de?orig.get(a.de):null;if(a.de&&!src)continue;
      pousse(a.id,{shape:src?src.shape:formeAjout(a.forme),m:a.m,o:src?src.o:formeO(a.forme)});}
    out.push({p,items,ids,bases});}
  return out;
}
// un faux constructeur : cuit les objets retouchés avec le vrai constructeur (même graine, donc mêmes nuances), puis lui rend ses objets
function fauxConstructeur(b,items){return{items,tris(){let t=0;for(const it of items)t+=it.shape.v.length/9;return t;},
  bake(bo){const old=b.items.slice();b.items.length=0;for(const x of items)b.items.push(x);try{return b.bake(bo);}finally{b.items.length=0;for(const x of old)b.items.push(x);}}};}
// appelé par construire() (04-etat.js) : la recette avec les retouches de ce téléphone (ou du dépôt), et d'où elles viennent
// seul : 'local' ou 'depot' pour ne prendre que celles-là (« Comparer », 12-comparer.js)
function retoucherRecette(k,ctx,rec,seul){
  const r=retouchesDe(k,variante(ctx),seul);if(!r)return{rec,etat:null};
  const parts=piecesDe(rec);if(r.v.empreinte!==empreinte(parts))return{rec,etat:'ancien'};
  const np=appliquer(parts,r.v,ctx).map(q=>Object.assign({},q.p,{b:fauxConstructeur(q.p.b,q.items)}));
  return{rec:rec.items?np[0].b:Object.assign({},rec,{parts:np}),etat:r.d};
}

// ---------------------------------------------------------------- la cuisson de K.bake, recopiée à l'identique, qui note en plus où finit chaque objet
// (rg : canal et sommets de chaque objet ; src : pour chaque sommet cuit, le sommet de la forme d'où il vient). dessin/test-retouche.js vérifie qu'elle donne
// exactement les mêmes sommets, normales et couleurs que K.bake.
function cuire(items,bo,seed){const J=bo.jit===undefined?.05:bo.jit,gr=bo.ground||0,gh=bo.groundH||.9,og=bo.origin||[0,0,0],rnd=K.rng(seed*7+3),ch={},rg=[];let total=0;
  const remap=bo.map||{};for(const it of items){const o=it.o,m=it.m,sv=it.shape.v,sn=it.shape.n,k0=o.ch||'m',key=remap[k0]||k0,flat=o.flat!==false||!sn,flip=det3(m)<0,c1=K.rgb(o.c===undefined?0xffffff:o.c),c2=o.c2===undefined?null:K.rgb(o.c2),jit=o.jit===undefined?J:o.jit,ao=o.ao||0;
    const C=ch[key]||(ch[key]={p:[],n:[],c:[],s:[]}),jm=new Map(),deb=C.p.length/3;let y0=1e9,y1=-1e9;if(c2||ao)for(let i=1;i<sv.length;i+=3){if(sv[i]<y0)y0=sv[i];if(sv[i]>y1)y1=sv[i];}
    const k=[m[5]*m[10]-m[6]*m[9],m[6]*m[8]-m[4]*m[10],m[4]*m[9]-m[5]*m[8],m[2]*m[9]-m[1]*m[10],m[0]*m[10]-m[2]*m[8],m[1]*m[8]-m[0]*m[9],m[1]*m[6]-m[2]*m[5],m[2]*m[4]-m[0]*m[6],m[0]*m[5]-m[1]*m[4]],sg=flip?-1:1;
    for(let t=0;t<sv.length;t+=9){const P=[],Nn=[],Cc=[];
      for(let q=0;q<3;q++){const i=t+q*3,x=sv[i],y=sv[i+1],z=sv[i+2],X=m[0]*x+m[1]*y+m[2]*z+m[3],Y=m[4]*x+m[5]*y+m[6]*z+m[7],Z=m[8]*x+m[9]*y+m[10]*z+m[11];P.push([X,Y,Z]);
        if(!flat){const a=sn[i],b=sn[i+1],c=sn[i+2];let nx=(k[0]*a+k[1]*b+k[2]*c)*sg,ny=(k[3]*a+k[4]*b+k[5]*c)*sg,nz=(k[6]*a+k[7]*b+k[8]*c)*sg;const l=Math.hypot(nx,ny,nz)||1;Nn.push([nx/l,ny/l,nz/l]);}
        let col=c1;if(c2){const u=y1>y0?(y-y0)/(y1-y0):0;col=[c1[0]+(c2[0]-c1[0])*u,c1[1]+(c2[1]-c1[1])*u,c1[2]+(c2[2]-c1[2])*u];}
        let f=1;if(ao){const u=y1>y0?(y-y0)/(y1-y0):1;f*=1-ao*(1-u);}if(gr){const u=Math.max(0,Math.min(1,Y/gh));f*=1-gr*(1-u)*(1-u);}Cc.push([col[0]*f,col[1]*f,col[2]*f]);}
      const S3=flip?[t/3,t/3+2,t/3+1]:[t/3,t/3+1,t/3+2];
      if(flip){let tmp=P[1];P[1]=P[2];P[2]=tmp;tmp=Cc[1];Cc[1]=Cc[2];Cc[2]=tmp;if(!flat){tmp=Nn[1];Nn[1]=Nn[2];Nn[2]=tmp;}}
      const ux=P[1][0]-P[0][0],uy=P[1][1]-P[0][1],uz=P[1][2]-P[0][2],vx=P[2][0]-P[0][0],vy=P[2][1]-P[0][1],vz=P[2][2]-P[0][2];let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;const fl=Math.hypot(fx,fy,fz);if(fl<1e-12)continue;fx/=fl;fy/=fl;fz/=fl;
      let jf=1;if(jit){const jk=Math.round(fx*40)+','+Math.round(fy*40)+','+Math.round(fz*40)+','+Math.round((fx*P[0][0]+fy*P[0][1]+fz*P[0][2])*200);jf=jm.get(jk);if(jf===undefined){jf=1+(rnd()*2-1)*jit;jm.set(jk,jf);}}
      for(let q=0;q<3;q++){C.p.push(P[q][0]-og[0],P[q][1]-og[1],P[q][2]-og[2]);if(flat)C.n.push(fx,fy,fz);else C.n.push(Nn[q][0],Nn[q][1],Nn[q][2]);C.c.push(Math.min(1,Cc[q][0]*jf),Math.min(1,Cc[q][1]*jf),Math.min(1,Cc[q][2]*jf));C.s.push(S3[q]);}total++;}
    rg.push({key,a:deb,b:C.p.length/3});}
  const out={tris:total,ch:{},src:{},rg};for(const key in ch){out.ch[key]={p:new Float32Array(ch[key].p),n:new Float32Array(ch[key].n),c:new Float32Array(ch[key].c)};out.src[key]=new Int32Array(ch[key].s);}return out;}

// ---------------------------------------------------------------- l'état du mode Retoucher
const R={on:false,outil:'vue',axe:null,mode:'objet',miroir:false,sel:null,selM:null,pts:new Set(),hist:[],redo:[],g:null,groupe:null,vivants:[],objets:new Map(),cuits:[],
  base:null,v:null,ancien:false,msg:'',msgT:0,apercu:null,tris:0,taille:1};
function entrerRetouche(){
  if(R.on||!S.it||!renderer||sceneInfo&&sceneInfo.erreur)return false;
  if(S.cote||S.jeu){S.jeu=false;afficher(S.it,{cote:false,recentrer:true,nohash:true});}
  const it=S.it,k=cleModele(it),ctx=ctxPour(it,S.lvl),f=MODELS[k];if(!f)return false;
  const c2=Object.assign({},ctx);c2.P=K.EL[c2.el]||K.EL.feu;
  let rec;try{rec=f(c2);}catch(e){erreurs.push('retouche '+k+' : '+e.message);return false;}
  const parts=piecesDe(rec);if(!parts.length)return false;
  // Retoucher s'ouvre depuis l'éditeur de la page 3D, et y revient (12-page3d.js)
  ouvrirEditeur(true);
  R.base={k,it,ctx,c2,vr:variante(ctx),parts,bo:rec.bake||{},sc:+rec.scale||1,emp:empreinte(parts)};
  // la barre du haut (étape 10) : « RETOUCHER » puis le nom du modèle
  $('#ednom').textContent=it.n;
  const r=retouchesDe(k,R.base.vr);R.ancien=!!(r&&r.v.empreinte!==R.base.emp);
  R.v=r&&!R.ancien?JSON.parse(JSON.stringify({pieces:r.v.pieces||{},ajouts:r.v.ajouts||[]})):{pieces:{},ajouts:[]};
  R.b0=new Map();R.hist=[];R.redo=[];R.sel=null;R.selM=null;R.pts=new Set();R.outil='vue';R.axe=null;R.mode='objet';R.g=null;R.apercu=null;
  R.animAvant=S.anim;S.anim=false;
  for(const o of courant)scene3.remove(o);
  courant=[];
  R.on=true;document.body.classList.add('retouche');fermerPlus();
  construireRetouche();taille();majBarresR();
  if(R.ancien)message('Le modèle a changé depuis tes anciennes retouches : elles ne s’appliquent plus. Tu repars du modèle actuel.',7000);
  else if(r&&r.d==='depot')message('Tu repars des retouches que tu as envoyées.',4000);
  return true;
}
function sortirRetouche(){
  if(!R.on)return;fermerFeuilleR();
  R.on=false;R.g=null;R.apercu=null;document.body.classList.remove('retouche');
  if(R.groupe){scene3.remove(R.groupe);dispose(R.groupe);R.groupe=null;}
  dessinerCalqueR();
  for(const v of cache.values())dispose(v.o);
  cache.clear();S.anim=R.animAvant!==false;
  taille();afficher(S.it,{recentrer:false});
  // la page 3D se refait : une retouche change l'origine du modèle (« Retouché »)
  rafraichir3();
}
// cuit le modèle retouché, pièce par pièce, dans le repère du modèle (au repos, sans animation)
function construireRetouche(){
  const B=R.base,res=appliquer(B.parts,R.v,B.c2),mn0=[1e9,1e9,1e9],mx0=[-1e9,-1e9,-1e9];R.objets=new Map();R.cuits=[];if(!R.b0)R.b0=new Map();let tris=0;
  res.forEach((q,pi)=>{const bo=Object.assign({},B.bo,q.p.bake||{},{origin:[0,0,0]}),ck=cuire(q.items,bo,q.p.b.seed||1);tris+=ck.tris;R.cuits.push(ck);
    q.ids.forEach((id,j)=>{const g=ck.rg[j],C=ck.ch[g.key],mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
      if(C)for(let i=g.a*3;i<g.b*3;i+=3)for(let a=0;a<3;a++){const x=C.p[i+a];if(x<mn[a])mn[a]=x;if(x>mx[a])mx[a]=x;}
      for(let a=0;a<3;a++){if(mn[a]<mn0[a])mn0[a]=mn[a];if(mx[a]>mx0[a])mx0[a]=mx[a];}
      R.objets.set(id,{id,part:q.p.name,pi,ck,key:g.key,a:g.a,b:g.b,base:q.bases[j],it:q.items[j],mn,mx,tri:(g.b-g.a)/3});});});
  R.tris=tris;R.taille=Math.max(.5,Math.hypot(mx0[0]-mn0[0],mx0[1]-mn0[1],mx0[2]-mn0[2])||1);
  // un monde vierge sans pièce (étape 5, 12-nouveau.js) : une taille de 2 m, les formes ajoutées font 24 cm
  if(!(R.taille<1e6))R.taille=4;
  if(R.sel&&!(R.objets.has(R.sel)&&R.objets.get(R.sel).tri)){R.sel=null;R.pts.clear();}
  majMaillages();
}
const centreDe=o=>[(o.mn[0]+o.mx[0])/2,(o.mn[1]+o.mx[1])/2,(o.mn[2]+o.mx[2])/2];
// la pièce jumelle de l'autre côté (miroir gauche/droite, axe X) : même nombre de triangles, boîte englobante symétrique ; la pièce elle-même si elle est centrée
// la place d'origine d'un point (avant retouches) pour une pièce du code ; sa place actuelle pour un ajout
function pos0(o,u){return o.id[0]==='+'?posPoint(o,etatVivant(o.id),u):ap(o.base.m,soudure(o.base.shape).U[u]);}
function boite0(o){if(o.id[0]==='+')return[o.mn,o.mx];let b=R.b0.get(o.id);if(!b){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],n=soudure(o.base.shape).U.length;
  for(let u=0;u<n;u++){const P=pos0(o,u);for(let a=0;a<3;a++){if(P[a]<mn[a])mn[a]=P[a];if(P[a]>mx[a])mx[a]=P[a];}}b=[mn,mx];R.b0.set(o.id,b);}return b;}
// la pièce jumelle de l'autre côté (miroir gauche/droite, axe X), d'après le modèle d'origine (même forme, boîte symétrique) ; elle-même si elle est centrée.
// Les ajouts se cherchent une jumelle parmi les ajouts, à leur place actuelle.
function miroirDe(id){const a=R.objets.get(id);if(!a||!a.tri)return null;const aj=id[0]==='+',[amn,amx]=boite0(a),tol=R.taille*2e-3+1e-4,mn=[-amx[0],amn[1],amn[2]],mx=[-amn[0],amx[1],amx[2]],nv=a.base.shape.v.length;
  const ecart=o=>{const[omn,omx]=boite0(o);return Math.max(Math.abs(omn[0]-mn[0]),Math.abs(omx[0]-mx[0]),Math.abs(omn[1]-mn[1]),Math.abs(omx[1]-mx[1]),Math.abs(omn[2]-mn[2]),Math.abs(omx[2]-mx[2]));};
  if(ecart(a)<=tol)return id;let best=null,bd=tol;for(const o of R.objets.values()){if(o===a||!o.tri||o.base.shape.v.length!==nv||(o.id[0]==='+')!==aj)continue;const d=ecart(o);if(d<=bd){bd=d;best=o.id;}}return best;}
// les pièces qui bougent ensemble : la pièce choisie, et sa jumelle si le miroir est mis
const idsVivants=()=>R.sel?(R.selM&&R.selM!==R.sel?[R.sel,R.selM]:[R.sel]):[];
// le modèle à l'écran : le reste du modèle (sans la pièce choisie), et la pièce choisie à part, qu'on peut bouger en direct
function majMaillages(){
  if(R.groupe){scene3.remove(R.groupe);dispose(R.groupe);}
  R.selM=R.sel&&R.miroir?miroirDe(R.sel):null;
  const g=new THREE.Group(),ids=idsVivants();R.vivants=[];
  for(const ck of R.cuits)for(const key in ck.ch){const C=ck.ch[key],coupe=ids.map(i=>R.objets.get(i)).filter(o=>o&&o.ck===ck&&o.key===key&&o.b>o.a);
    let p=C.p;if(coupe.length){p=p.slice();for(const o of coupe)p.fill(0,o.a*3,o.b*3);}
    if(p.length)g.add(maille(p,C.n,C.c,key));
    for(const o of coupe){const m=maille(C.p.slice(o.a*3,o.b*3),C.n.slice(o.a*3,o.b*3),C.c.slice(o.a*3,o.b*3),key);g.add(m);R.vivants.push({o,m});}}
  g.scale.setScalar(R.base.sc);scene3.add(g);R.groupe=g;markDirty();
}
function maille(p,n,c,key){const me=new THREE.Mesh(K.geo({p,n,c}),K.MAT[key]||K.MAT.m);if(key==='m'||key==='s'){me.castShadow=true;me.receiveShadow=true;}return me;}
// où en est une pièce (pendant un geste : sa position provisoire) : matrice M et points déplacés pts
function etatVivant(id){const t=R.apercu&&R.apercu.get(id);if(t)return t;const e=R.v.pieces[id]||{},o=R.objets.get(id);return{M:e.M||o.base.m,pts:e.pts||{}};}
const posPoint=(o,e,u)=>{const U=soudure(o.base.shape).U[u],d=e.pts[u];return ap(e.M,d?v3.add(U,d):U);};
// pendant un geste : on recalcule seulement les sommets des pièces qui bougent (les couleurs et les nuances ne changent pas)
function apercu(temp){
  for(const w of R.vivants){const o=w.o,ga=w.m.geometry.attributes,P=ga.position.array,N=ga.normal.array,C=o.ck.ch[o.key],t=temp&&temp.get(o.id);
    if(!t){P.set(C.p.subarray(o.a*3,o.b*3));N.set(C.n.subarray(o.a*3,o.b*3));}
    else{const src=o.ck.src[o.key],sh=o.base.shape,sw=soudure(sh),M=t.M,pts=t.pts||{};
      for(let k=o.a,j=0;k<o.b;k++,j+=3){const s=src[k],d=pts[sw.idx[s]],x=sh.v[s*3]+(d?d[0]:0),y=sh.v[s*3+1]+(d?d[1]:0),z=sh.v[s*3+2]+(d?d[2]:0);
        P[j]=M[0]*x+M[1]*y+M[2]*z+M[3];P[j+1]=M[4]*x+M[5]*y+M[6]*z+M[7];P[j+2]=M[8]*x+M[9]*y+M[10]*z+M[11];}
      for(let j=0;j+8<P.length;j+=9){const ux=P[j+3]-P[j],uy=P[j+4]-P[j+1],uz=P[j+5]-P[j+2],vx=P[j+6]-P[j],vy=P[j+7]-P[j+1],vz=P[j+8]-P[j+2];let fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;const l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;
        for(let q=0;q<9;q+=3){N[j+q]=fx;N[j+q+1]=fy;N[j+q+2]=fz;}}}
    ga.position.needsUpdate=true;ga.normal.needsUpdate=true;}
  markDirty();
}

// ---------------------------------------------------------------- la caméra vue du code : projeter un point, lancer un rayon depuis le doigt
function camBase(){majCam();const p=[cam.position.x,cam.position.y,cam.position.z],f=v3.nz(v3.sub([vue.tx,vue.ty,vue.tz],p)),r=v3.nz(v3.cr(f,[0,1,0])),u=v3.cr(r,f),w=cv.clientWidth||1,h=cv.clientHeight||1;
  return{p,f,r,u,th:Math.tan(cam.fov*Math.PI/360),w,h,asp:w/h};}
// un point du modèle → [x, y, profondeur] en pixels de la vue 3D (null s'il est derrière la caméra)
function versEcran(B,P){const d=v3.sub(v3.sc(P,R.base.sc),B.p),z=v3.dot(d,B.f);if(z<1e-4)return null;return[(v3.dot(d,B.r)/(z*B.th*B.asp)+1)/2*B.w,(1-v3.dot(d,B.u)/(z*B.th))/2*B.h,z];}
function rayon(B,x,y){const sx=x/B.w*2-1,sy=1-y/B.h*2;return{o:v3.sc(B.p,1/R.base.sc),d:v3.nz(v3.add(B.f,v3.add(v3.sc(B.r,sx*B.th*B.asp),v3.sc(B.u,sy*B.th))))};}
function boiteTouchee(r,mn,mx,tmax){let t0=0,t1=tmax;for(let a=0;a<3;a++){const d=r.d[a],o=r.o[a];if(Math.abs(d)<1e-12){if(o<mn[a]||o>mx[a])return false;continue;}let ta=(mn[a]-o)/d,tb=(mx[a]-o)/d;if(ta>tb){const q=ta;ta=tb;tb=q;}if(ta>t0)t0=ta;if(tb<t1)t1=tb;if(t0>t1)return false;}return true;}
function triTouche(r,P,i){const ax=P[i],ay=P[i+1],az=P[i+2],e1x=P[i+3]-ax,e1y=P[i+4]-ay,e1z=P[i+5]-az,e2x=P[i+6]-ax,e2y=P[i+7]-ay,e2z=P[i+8]-az,d=r.d,
  hx=d[1]*e2z-d[2]*e2y,hy=d[2]*e2x-d[0]*e2z,hz=d[0]*e2y-d[1]*e2x,a=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(a)<1e-12)return-1;const f=1/a,sx=r.o[0]-ax,sy=r.o[1]-ay,sz=r.o[2]-az,u=f*(sx*hx+sy*hy+sz*hz);if(u<0||u>1)return-1;
  const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=f*(d[0]*qx+d[1]*qy+d[2]*qz);if(v<0||u+v>1)return-1;return f*(e2x*qx+e2y*qy+e2z*qz);}
// la pièce sous le doigt (x, y : pixels dans la vue 3D)
function viser(x,y){const B=camBase(),r=rayon(B,x,y);let best=null,bt=1e18;
  for(const o of R.objets.values()){if(!o.tri||!boiteTouchee(r,o.mn,o.mx,bt))continue;const P=o.ck.ch[o.key].p;for(let i=o.a*3;i<o.b*3;i+=9){const t=triTouche(r,P,i);if(t>1e-6&&t<bt){bt=t;best=o.id;}}}
  return best;}
// le point de la pièce choisie le plus proche du doigt (à 30 px au plus)
function viserPoint(x,y){if(!R.sel)return null;const B=camBase(),o=R.objets.get(R.sel),e=etatVivant(R.sel);let best=null,bd=30*30;
  soudure(o.base.shape).U.forEach((_,u)=>{const s=versEcran(B,posPoint(o,e,u));if(!s)return;const dd=(s[0]-x)**2+(s[1]-y)**2;if(dd<bd){bd=dd;best=u;}});return best;}

// ---------------------------------------------------------------- les gestes (appelés par 07-gestes.js) : toucher = choisir, glisser un doigt = l'outil
function posDoigt(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];}
const outilActif=()=>R.outil!=='vue'&&R.sel&&(R.mode==='objet'||R.pts.size>0);
function retoucheDown(e){const[x,y]=posDoigt(e);
  if(ptrs.size===1)R.g={id:e.pointerId,x0:x,y0:y,t0:performance.now(),bouge:false,multi:false,xf:null,txt:''};
  else if(R.g){R.g.multi=true;if(R.g.xf){R.g.xf=null;R.apercu=null;apercu(null);majInfoR();}}}
// renvoie true si le geste est pris par l'outil (sinon, un doigt tourne la vue)
function retoucheGlisse(e){const g=R.g;if(!g||g.multi||e.pointerId!==g.id)return false;const[x,y]=posDoigt(e),dx=x-g.x0,dy=y-g.y0;
  if(!g.bouge&&Math.hypot(dx,dy)>8){g.bouge=true;if(outilActif()){g.xf=debutXf();if(g.xf){g.xf.x0=g.x0;g.xf.y0=g.y0;}}}
  if(g.xf){majXf(g.xf,dx,dy);return true;}
  return!g.bouge&&outilActif();}
function retoucheUp(e){const g=R.g;if(!g||e.pointerId!==g.id)return;R.g=null;
  if(g.xf&&!g.multi){finXf(g.xf);return;}
  if(!g.bouge&&!g.multi&&performance.now()-g.t0<600){const[x,y]=posDoigt(e);toucherR(x,y);}}
function toucherR(x,y){
  if(R.mode==='points'&&R.sel){const u=viserPoint(x,y);if(u!==null){if(R.pts.has(u))R.pts.delete(u);else R.pts.add(u);majBarresR();return;}}
  const id=viser(x,y);
  if(!id){if(R.mode==='points'&&R.pts.size)R.pts.clear();else{R.sel=null;R.pts.clear();majMaillages();}majBarresR();return;}
  if(id!==R.sel){R.sel=id;R.pts.clear();majMaillages();}
  majBarresR();
}
// le début d'un geste d'outil : on garde l'état de départ des pièces qui bougent
function debutXf(){
  const ids=idsVivants();if(!ids.length)return null;
  const A=R.sel,o=R.objets.get(A),g={ids,M0:new Map(),pts0:new Map(),B:camBase(),Bm:ids[1]||null};
  for(const id of ids){const e=etatVivant(id);g.M0.set(id,e.M.slice());g.pts0.set(id,JSON.parse(JSON.stringify(e.pts||{})));}
  if(R.mode==='points'){const eA={M:g.M0.get(A),pts:g.pts0.get(A)};g.P=[...R.pts].map(u=>({id:A,u,P:posPoint(o,eA,u)}));
    g.c=v3.sc(g.P.reduce((s,q)=>v3.add(s,q.P),[0,0,0]),1/g.P.length);
    if(R.miroir){const T=g.Bm||(R.selM===A?A:null);if(T){const oT=R.objets.get(T),eT={M:g.M0.get(T),pts:g.pts0.get(T)},nT=soudure(oT.base.shape).U.length,tol=R.taille*2e-3+1e-4;
      for(const q of g.P){const P0=pos0(o,q.u),mp=[-P0[0],P0[1],P0[2]];let w=-1,bd=tol;for(let u=0;u<nT;u++){const P=pos0(oT,u),d=Math.max(Math.abs(P[0]-mp[0]),Math.abs(P[1]-mp[1]),Math.abs(P[2]-mp[2]));if(d<=bd){bd=d;w=u;}}
        if(w<0)continue;if(T===A&&w===q.u){q.centre=true;continue;}if(T===A&&R.pts.has(w))continue;q.jum={id:T,u:w,P:posPoint(oT,eT,w)};}}}}
  else{g.c=centreDe(o);if(g.Bm){const aj=A[0]==='+',mA=aj?g.M0.get(A):o.base.m,mB=aj?g.M0.get(g.Bm):R.objets.get(g.Bm).base.m,iv=inv34(mA);g.X=iv?K.mul(iv,K.mul(MX,mB)):null;}}
  g.s0=versEcran(g.B,g.c);return g;
}
const signe=(v,d=2)=>(v>0?'+':v<0?'−':'')+fr(Math.abs(v),d);
// pendant le geste : dx, dy = le chemin du doigt depuis le début (pixels)
function majXf(g,dx,dy){
  const B=g.B,ax=R.axe?AXES[R.axe]:null,out=new Map();let Q=null,txt='';
  if(R.outil==='bouge'){let t;
    if(ax){const s0=versEcran(B,g.c),s1=versEcran(B,v3.add(g.c,v3.sc(ax,1/R.base.sc)));let k=0;if(s0&&s1){const vx=s1[0]-s0[0],vy=s1[1]-s0[1],l2=vx*vx+vy*vy;if(l2>1)k=(dx*vx+dy*vy)/l2/R.base.sc;}
      k=Math.round(k*100)/100;t=v3.sc(ax,k);txt='Déplacer '+R.axe.toUpperCase()+' : '+signe(k)+' m';}
    else{const z=g.s0?g.s0[2]:vue.d,mpp=2*z*B.th/B.h/R.base.sc;t=v3.add(v3.sc(B.r,dx*mpp),v3.sc(B.u,-dy*mpp));txt='Déplacer : '+fr(Math.hypot(t[0],t[1],t[2]),2)+' m';}
    Q=mT(t);}
  else if(R.outil==='tourne'){const a=ax||AXES.y,af=v3.dot(a,B.f);let ang;
    // axe tourné vers soi : le doigt tourne autour de la pièce, comme une molette ; sinon, glisser en travers de l'axe
    if(Math.abs(af)>.5&&g.s0){const c0=g.s0,t0=Math.atan2(g.y0-c0[1],g.x0-c0[0]);let dt=Math.atan2(g.y0+dy-c0[1],g.x0+dx-c0[0])-t0;dt=Math.atan2(Math.sin(dt),Math.cos(dt));ang=dt*(af<0?-1:1);}
    else{const w=v3.cr(a,v3.sc(B.f,-1)),wx=v3.dot(w,B.r),wy=v3.dot(w,B.u);ang=Math.abs(wx)>=Math.abs(wy)?dx*.01*(wx<0?-1:1):-dy*.01*(wy<0?-1:1);}
    const deg=Math.round(ang*180/Math.PI/5)*5;
    Q=autour(g.c,mRot(a,deg*Math.PI/180));txt='Tourner autour de '+(R.axe||'y').toUpperCase()+' : '+deg+'°';}
  else if(R.outil==='taille'){const f=Math.max(.05,Math.min(20,Math.round(Math.exp((dx-dy)*.005)*20)/20)),s=R.axe?[R.axe==='x'?f:1,R.axe==='y'?f:1,R.axe==='z'?f:1]:[f,f,f];
    txt='Taille'+(R.axe?' '+R.axe.toUpperCase():'')+' : ×'+fr(f,2);
    if(R.mode==='points'||!R.axe)Q=autour(g.c,mS(s));
    else{const A=R.sel,M0=g.M0.get(A),iv=inv34(M0);if(iv){const MA=K.mul(M0,autour(ap(iv,g.c),mS(s)));out.set(A,{M:MA,pts:g.pts0.get(A)});if(g.Bm&&g.X)out.set(g.Bm,{M:K.mul(MX,K.mul(MA,g.X)),pts:g.pts0.get(g.Bm)});}}}
  if(Q&&R.mode==='objet'){const MA=K.mul(Q,g.M0.get(R.sel));out.set(R.sel,{M:MA,pts:g.pts0.get(R.sel)});if(g.Bm&&g.X)out.set(g.Bm,{M:K.mul(MX,K.mul(MA,g.X)),pts:g.pts0.get(g.Bm)});}
  if(Q&&R.mode==='points'){const nv=new Map();
    const pts=id=>{let q=nv.get(id);if(!q){q=JSON.parse(JSON.stringify(g.pts0.get(id)));nv.set(id,q);}return q;};
    const bouge=(id,u,P,P2)=>{const iv=inv34(g.M0.get(id));if(!iv)return;const q=pts(id),d=ap3(iv,v3.sub(P2,P)),o=q[u]||[0,0,0];q[u]=[o[0]+d[0],o[1]+d[1],o[2]+d[2]];};
    // la jumelle : son point va exactement en miroir du point bougé
    const place=(id,u,P2)=>{const iv=inv34(g.M0.get(id));if(!iv)return;const U=soudure(R.objets.get(id).base.shape).U[u];pts(id)[u]=v3.sub(ap(iv,P2),U);};
    for(const q of g.P){const P2=ap(Q,q.P);if(q.centre)P2[0]=0;bouge(q.id,q.u,q.P,P2);if(q.jum)place(q.jum.id,q.jum.u,[-P2[0],P2[1],P2[2]]);}
    for(const[id,pts]of nv)out.set(id,{M:g.M0.get(id),pts});}
  R.apercu=out;if(R.g)R.g.txt=txt;g.txt=txt;apercu(out);majInfoR();
}
function finXf(g){const out=R.apercu;R.apercu=null;if(!out||!out.size){apercu(null);majInfoR();return;}
  changer(()=>{for(const[id,t]of out){const e=R.v.pieces[id]||(R.v.pieces[id]={});if(R.mode==='objet')e.M=arrM(t.M);else{const p={};for(const u in t.pts)p[u]=t.pts[u].map(x=>arr(x));e.pts=p;}}});}

// ---------------------------------------------------------------- les changements : historique (annuler, rétablir), enregistrement sur le téléphone
function changer(fn){R.hist.push(JSON.stringify(R.v));if(R.hist.length>80)R.hist.shift();R.redo=[];fn();nettoyer();construireRetouche();sauverR();majBarresR();}
function nettoyer(){for(const id in R.v.pieces){const e=R.v.pieces[id];if(e.pts&&!Object.keys(e.pts).length)delete e.pts;if(e.c===undefined||e.c===null)delete e.c;if(!Object.keys(e).length)delete R.v.pieces[id];}}
function annulerR(){if(!R.hist.length)return;R.redo.push(JSON.stringify(R.v));R.v=JSON.parse(R.hist.pop());construireRetouche();sauverR();majBarresR();message('Annulé.',1200);}
function retablirR(){if(!R.redo.length)return;R.hist.push(JSON.stringify(R.v));R.v=JSON.parse(R.redo.pop());construireRetouche();sauverR();majBarresR();message('Rétabli.',1200);}
// page : l'île du modèle (pour « Modifiés », 12-modifs.js)
function sauverR(){const B=R.base,t=RET.local[B.k]||(RET.local[B.k]={cle:B.k,nom:B.it.n,variantes:{}});t.page=PAGE;
  if(videR(R.v))delete t.variantes[B.vr];else t.variantes[B.vr]={empreinte:B.emp,ctx:B.ctx,quand:new Date().toISOString(),pieces:R.v.pieces,ajouts:R.v.ajouts};
  if(!Object.keys(t.variantes).length)delete RET.local[B.k];
  if(!sauverLocal())message('Le téléphone n’a plus de place pour garder tes retouches.',6000);}

// ---------------------------------------------------------------- les actions sur la pièce choisie
const nomPiece=id=>{if(!id)return'';if(id[0]==='+')return'Ajout '+(+id.slice(1)+1);const i=id.lastIndexOf(':'),p=id.slice(0,i);return'Pièce '+(+id.slice(i+1)+1)+(p!=='body'?' (partie « '+p+' »)':'');};
function couleurActuelle(id){const e=R.v.pieces[id],o=R.objets.get(id);const c=e&&e.c!==undefined?couleurDe(e.c,R.base.c2):o.base.o.c===undefined?0xffffff:o.base.o.c;return'#'+K.hex(c).toString(16).padStart(6,'0');}
function nouvelId(){let n=0;for(const a of R.v.ajouts){const k=+a.id.slice(1);if(k>=n)n=k+1;}return'+'+n;}
function baseAjout(id){if(id[0]!=='+')return{de:id};const a=R.v.ajouts.find(q=>q.id===id);return a&&a.de?{de:a.de}:{forme:a?a.forme:'cube'};}
function colorerR(c){const ids=idsVivants();if(!ids.length)return;changer(()=>{for(const id of ids){const e=R.v.pieces[id]||(R.v.pieces[id]={});if(c===null)delete e.c;else e.c=c;}});fermerFeuilleR();}
function copierR(){const A=R.sel;if(!A)return;const o=R.objets.get(A),e=R.v.pieces[A]||{},M=e.M||o.base.m,B=camBase(),dec=v3.sc(B.r,Math.max(.08,Math.hypot(o.mx[0]-o.mn[0],o.mx[1]-o.mn[1],o.mx[2]-o.mn[2])*.6)),id=nouvelId();
  R.sel=id;R.pts.clear();
  changer(()=>{R.v.ajouts.push(Object.assign({id,part:o.part},baseAjout(A),{m:arrM(K.mul(mT(dec),M))}));const ne={};if(e.c!==undefined)ne.c=e.c;if(e.pts)ne.pts=JSON.parse(JSON.stringify(e.pts));if(Object.keys(ne).length)R.v.pieces[id]=ne;});
  R.outil='bouge';majBarresR();message('Copie faite, à côté. Glisse un doigt pour la placer.',3000);}
function supprimerR(){const ids=idsVivants();if(!ids.length)return;R.sel=null;R.pts.clear();
  changer(()=>{for(const id of ids){if(id[0]==='+'){R.v.ajouts=R.v.ajouts.filter(a=>a.id!==id);delete R.v.pieces[id];}else(R.v.pieces[id]||(R.v.pieces[id]={})).x=1;}});
  message(ids.length>1?'Les deux pièces sont supprimées (miroir).':'Pièce supprimée. ↶ pour la retrouver.',2500);}
function ajouterForme(f){const B=camBase(),o=R.sel&&R.objets.get(R.sel),T=Math.max(.12,R.taille*.06),q=FORMES[f][2]||{};
  let c=o?centreDe(o):[vue.tx/R.base.sc,vue.ty/R.base.sc,vue.tz/R.base.sc];if(o)c=v3.add(c,v3.sc(B.r,Math.hypot(o.mx[0]-o.mn[0],o.mx[1]-o.mn[1],o.mx[2]-o.mn[2])*.5+T));
  const col=q.c||(o?couleurActuelle(R.sel):'#cfd5dc'),part=o?o.part:R.base.parts[0].name,partM=o&&R.selM&&R.selM!==R.sel?R.objets.get(R.selM).part:part,id=nouvelId(),id2='+'+(+id.slice(1)+1);
  // le verre d'œil se pose dans le creux de l'œil choisi (et de sa jumelle, miroir mis), à la même place
  const mOeil=k=>{const a=k&&k[0]==='+'&&R.v.ajouts.find(z=>z.id===k);return a&&a.forme==='oeil'?((R.v.pieces[k]||{}).M||a.m).slice():null;},dans=f==='verre'?mOeil(R.sel):null;
  // une forme asymétrique (l'œil) a sa pointe vers l'extérieur : retournée si elle est à gauche (x < 0), sa jumelle en miroir
  const sx=q.asym&&c[0]<0?-1:1,m1=dans||arrM(K.mul(mT(c),mS([sx*T,T,T]))),
    m2=dans?(R.miroir&&R.selM&&R.selM!==R.sel?mOeil(R.selM):null):R.miroir&&Math.abs(c[0])>T*.6?arrM(K.mul(mT([-c[0],c[1],c[2]]),mS([(q.asym?-sx:1)*T,T,T]))):null;
  R.sel=id;R.pts.clear();
  changer(()=>{R.v.ajouts.push({id,part,forme:f,m:m1});R.v.pieces[id]={c:col};if(m2){R.v.ajouts.push({id:id2,part:partM,forme:f,m:m2});R.v.pieces[id2]={c:col};}});
  fermerFeuilleR();R.outil=dans?'vue':'bouge';majBarresR();
  message(dans?'Verre posé dans l’œil'+(m2?' et dans sa jumelle':'')+'. Couleur pour le changer.':FORMES[f][0]+' ajouté'+(f==='boule'||f==='pierre'||f==='pyramide'?'e':'')+'. Glisse un doigt pour le placer.'+(f==='oeil'?' Ensuite : Forme → Verre d’œil, pour son verre.':''),f==='oeil'?4500:3000);}
function toutRemettreR(){if(videR(R.v)){fermerFeuilleR();return;}R.sel=null;R.pts.clear();changer(()=>{R.v={pieces:{},ajouts:[]};});fermerFeuilleR();message('Le modèle est revenu comme avant (↶ pour annuler).',3000);}

// ---------------------------------------------------------------- l'interface : barres, messages, feuilles (couleur, forme, plus, envoi)
function message(t,ms=2500){R.msg=t;R.msgT=performance.now()+ms;majInfoR();setTimeout(majInfoR,ms+40);}
function aideOutil(){if(R.mode==='points'&&!R.pts.size)return'touche les points à bouger';return{vue:'touche une autre pièce, ou choisis un outil',bouge:'glisse un doigt pour déplacer',tourne:'glisse un doigt pour tourner',taille:'glisse vers le haut pour agrandir'}[R.outil];}
function majInfoR(){if(!R.on)return;let t;
  if(R.msg&&performance.now()<R.msgT)t=R.msg;
  else if(R.g&&R.g.xf&&R.g.txt)t=R.g.txt;
  else if(!R.sel)t=R.mode==='points'?'Points : touche d’abord une pièce pour la choisir.':'Touche une pièce pour la choisir.';
  else{const o=R.objets.get(R.sel);t=nomPiece(R.sel)+' · '+nb(o.tri)+' triangle'+(o.tri>1?'s':'');
    if(R.mode==='points')t+=' · '+R.pts.size+' point'+(R.pts.size>1?'s':'')+' choisi'+(R.pts.size>1?'s':'')+' sur '+soudure(o.base.shape).U.length;
    if(R.miroir)t+=R.selM&&R.selM!==R.sel?' · miroir : '+nomPiece(R.selM):R.selM===R.sel?' · pièce centrée':' · pas de jumelle';
    t+=' — '+aideOutil();}
  $('#edinfo').textContent=t;markDirty();}
function majBarresR(){
  for(const b of document.querySelectorAll('#edoutils [data-o]'))b.classList.toggle('on',b.dataset.o===R.outil);
  for(const b of document.querySelectorAll('#edoutils [data-a]'))b.classList.toggle('on',b.dataset.a===R.axe);
  for(const b of document.querySelectorAll('#edmode [data-m]'))b.classList.toggle('on',b.dataset.m===R.mode);
  $('#edmiroir').classList.toggle('on',R.miroir);
  $('#edannule').disabled=!R.hist.length;$('#edrefait').disabled=!R.redo.length;
  const pts=R.mode==='points';for(const b of document.querySelectorAll('#edactions .objet'))b.hidden=pts;for(const b of document.querySelectorAll('#edactions .points'))b.hidden=!pts;
  for(const id of['#edcoul','#edcopie','#edsuppr'])$(id).disabled=!R.sel;$('#edtout').disabled=$('#edaucun').disabled=!R.sel;
  majInfoR();
}
function feuilleR(titre,remplir){$('#edstitre').textContent=titre;const c=$('#edscorps');c.innerHTML='';remplir(c);$('#edsheet').hidden=false;c.scrollTop=0;}
function fermerFeuilleR(){$('#edsheet').hidden=true;}
function texteR(c,html,cls){const d=document.createElement('div');d.className=cls||'mode';d.innerHTML=html;c.appendChild(d);return d;}
function nuancier(c,titre,liste){const h=document.createElement('b');h.className='titreN';h.textContent=titre;c.appendChild(h);const g=document.createElement('div');g.className='nuancier';
  for(const[val,hex,nom]of liste){const b=document.createElement('button');b.style.background=hex;b.title=nom;b.setAttribute('aria-label',nom);b.addEventListener('click',()=>colorerR(val));g.appendChild(b);}c.appendChild(g);}
function ouvrirCouleur(){if(!R.sel)return;feuilleR('Couleur de la pièce',c=>{
  c.appendChild(bouton('Couleur d’origine',false,()=>colorerR(null)));
  const it=R.base.it;if(it.t==='hero'||it.t==='arme'||it.t==='el'){const P=K.EL[R.base.c2.el]||K.EL.feu;nuancier(c,'Couleurs de l’élément (suivent l’élément choisi)',[['main','principale'],['dark','sombre'],['deep','profonde'],['light','claire'],['glow','lumière']].map(q=>['el:'+q[0],hexc(P[q[0]]),q[1]]));}
  nuancier(c,'La palette du jeu',Object.keys(K.PAL).map(k=>[hexc(K.PAL[k]),hexc(K.PAL[k]),k]));
  const l=document.createElement('label');l.className='autre';l.innerHTML='<span>Autre couleur…</span>';const i=document.createElement('input');i.type='color';i.value=couleurActuelle(R.sel);
  i.addEventListener('change',()=>colorerR(i.value));l.appendChild(i);c.appendChild(l);});}
function ouvrirFormes(){feuilleR('Ajouter une forme',c=>{for(const f in FORMES)c.appendChild(bouton(FORMES[f][0],false,()=>ajouterForme(f)));
  texteR(c,'Elle apparaît à côté de la pièce choisie (ou au centre de la vue), de la couleur de cette pièce. Ensuite : Déplacer, Tourner, Taille.'+(R.miroir?' Miroir mis : une deuxième forme apparaît de l’autre côté.':'')+
    ' L’œil a sa pointe vers l’extérieur ; place-le, puis, l’œil choisi, « Verre d’œil » pose son verre dans le creux.');});}
// étape 10 : chaque ligne a son icône (au trait, comme les feuilles de la page 3D) ; « Comment ça marche » se déplie au toucher
function ligneR(c,ic,t,fn,cls){const b=bouton('',false,fn,cls);b.append(ico(ic),cree('span','',t));c.appendChild(b);return b;}
function ouvrirPlusR(){feuilleR('Retouches',c=>{
  ligneR(c,'envoi','Envoyer mes retouches à mon Claude',envoyerR,'bleu');
  ligneR(c,'cible','Recentrer la vue',()=>{recentrerVue();fermerFeuilleR();});
  ligneR(c,'annuler','Tout remettre comme avant',toutRemettreR,'rouge');
  texteR(c,'<details><summary>Comment ça marche</summary><ol><li>Touche une pièce : elle s’entoure d’orange. En mode <b>Points</b>, touche ses points (ronds blancs).</li><li>Choisis un outil (Déplacer, Tourner, Taille) et glisse un doigt. X, Y, Z bloquent un axe (Y = la hauteur). Un doigt sur l’outil Vue : tourner autour ; deux doigts : zoom.</li><li><b>Miroir</b> : la pièce jumelle de l’autre côté bouge pareil.</li><li>Tes retouches restent sur ce téléphone, même si tu fermes l’appli. « Envoyer » les donne à ton Claude, qui les recopie dans le vrai modèle.</li></ol></details>');
  texteR(c,'<b>Ce modèle</b><div>'+esc(R.base.it.n)+' · '+esc(R.base.vr==='-'?'une seule version':R.base.vr.replace(/&/g,' · '))+'<br>'+nb(R.tris)+' triangles · '+Object.keys(R.v.pieces).length+' pièce(s) retouchée(s) · '+R.v.ajouts.length+' ajout(s)</div>','infos');});}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LIEN_RETOUCHES=LIEN_DESSIN.replace(/\/images$/,'/retouches');
// le fichier envoyé : toutes les variantes retouchées de ce modèle, avec pour chaque pièce sa place d'origine (pour la retrouver dans le code)
function exportR(){const B=R.base,t=RET.local[B.k];if(!t)return null;
  const d={atelier:'retouches',v:1,cle:B.k,nom:B.it.n,page:location.pathname.split('/').pop()||'index.html',quand:new Date().toISOString(),aide:'Fait dans le mode Retoucher de l’Atelier : voir dessin/LISEZMOI.md § 11.',variantes:{}};
  // un monde vierge (étape 5, 12-nouveau.js) : un nouveau modèle, toutes ses pièces sont des ajouts ; sa catégorie
  if(B.it.vierge){d.vierge=true;d.categorie=categorieCourte(categorieBase(B.it)).nom;d.aide='Un monde vierge fait dans l’Atelier (Nouveau modèle) : en faire une nouvelle proposition, voir dessin/LISEZMOI.md § 11.';}
  for(const vr in t.variantes){const v=t.variantes[vr],detail={};let parts=null;
    try{const c2=Object.assign({},v.ctx);c2.P=K.EL[c2.el]||K.EL.feu;parts=piecesDe(MODELS[B.k](c2));}catch(_){}
    if(parts&&empreinte(parts)===v.empreinte){const orig=new Map();for(const p of parts)p.b.items.forEach((it,i)=>orig.set(p.name+':'+i,it));
      for(const id in v.pieces){const it=orig.get(id),e=v.pieces[id];if(!it)continue;detail[id]={avant:{trs:enTrs(it.m),c:'#'+K.hex(it.o.c===undefined?0xffffff:it.o.c).toString(16).padStart(6,'0'),triangles:it.shape.v.length/9,points:soudure(it.shape).U.length}};
        if(e.M)detail[id].apres={trs:enTrs(e.M)};}
      for(const a of v.ajouts||[]){const e=v.pieces[a.id]||{};detail[a.id]={ajout:a.de?'copie de '+a.de:'forme '+a.forme,apres:{trs:enTrs(e.M||a.m)}};}}
    d.variantes[vr]=Object.assign({},v,{detail});}
  return d;}
function telecharger(nom,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nom;a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}
function envoyerR(){const d=exportR();if(!d){feuilleR('Envoyer à ton Claude',c=>texteR(c,'Pas encore de retouche sur ce modèle : rien à envoyer.'));return;}
  const nom=d.cle+'.json';telecharger(nom,new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));
  feuilleR('Dernière étape : la page d’envoi',c=>{texteR(c,'<b>'+esc(nom)+'</b> est dans les Téléchargements de ton téléphone.<ol><li>Touche « Ouvrir la page d’envoi » (dossier <b>retouches</b>).</li><li>Touche « choose your files » et prends <b>'+esc(nom)+'</b> dans Téléchargements.</li><li>En bas de la page, touche « Commit changes ».</li><li>Dis à ton Claude : « j’ai envoyé des retouches ». Il les recopie dans le vrai modèle.</li></ol>');
    const a=document.createElement('a');a.className='lien';a.id='edlien';a.href=LIEN_RETOUCHES;a.target='_blank';a.rel='noopener';a.innerHTML='<span>Ouvrir la page d’envoi</span><span>&#8599;</span>';c.appendChild(a);
    texteR(c,'Tes retouches restent aussi sur ce téléphone.','infos');});}

// ---------------------------------------------------------------- le calque par-dessus la vue 3D : arêtes de la pièce choisie (orange), ses points, les axes
function dessinerCalqueR(){
  const c=$('#edcv');if(!c)return;const w=cv.clientWidth||1,h=cv.clientHeight||1,dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);if(!R.on||!R.sel||!R.objets.has(R.sel))return;
  const B=camBase();let centre=null;
  idsVivants().forEach((id,i)=>{const o=R.objets.get(id);if(!o)return;const e=etatVivant(id),sw=soudure(o.base.shape),E=sw.U.map((_,u)=>versEcran(B,posPoint(o,e,u)));
    x.strokeStyle=i?'rgba(255,196,110,.75)':'#ff9d1a';x.lineWidth=i?1.2:1.8;x.setLineDash(i?[5,4]:[]);x.beginPath();
    for(let k=0;k<sw.A.length;k+=2){const a=E[sw.A[k]],b=E[sw.A[k+1]];if(!a||!b)continue;x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);}x.stroke();x.setLineDash([]);
    if(i===0){if(R.mode==='points'){let n=0,s=[0,0,0];E.forEach((p,u)=>{if(!p)return;const on=R.pts.has(u);if(on){n++;s=v3.add(s,posPoint(o,e,u));}x.beginPath();x.arc(p[0],p[1],on?7:5,0,7);x.fillStyle=on?'#ff9d1a':'#fff';x.fill();x.lineWidth=1.6;x.strokeStyle='#1a1d22';x.stroke();});centre=n?v3.sc(s,1/n):null;}
      else{const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];sw.U.forEach((_,u)=>{const P=posPoint(o,e,u);for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],P[a]);mx[a]=Math.max(mx[a],P[a]);}});centre=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];}}});
  // les axes de l'outil, au centre de ce qui bouge : X rouge, Y vert (la hauteur), Z bleu ; pour Taille d'une pièce, ses axes à elle
  if(R.outil==='vue'||!centre)return;const s0=versEcran(B,centre);if(!s0)return;const L=s0[2]*.11/R.base.sc,e=etatVivant(R.sel);
  const loc=R.outil==='taille'&&R.mode==='objet',actif=R.axe||(R.outil==='tourne'?'y':null);
  for(const[a,col]of[['x','#ff5c5c'],['y','#5fd35f'],['z','#5aa0ff']]){let d=AXES[a];if(loc)d=v3.nz(ap3(e.M,d));const s1=versEcran(B,v3.add(centre,v3.sc(d,L)));if(!s1)continue;
    const on=actif===a;x.strokeStyle=col;x.globalAlpha=actif&&!on?.45:1;x.lineWidth=on?4:2;x.beginPath();x.moveTo(s0[0],s0[1]);x.lineTo(s1[0],s1[1]);x.stroke();
    x.fillStyle=col;x.font='bold 13px system-ui,sans-serif';x.fillText(a.toUpperCase(),s1[0]+4,s1[1]-4);x.globalAlpha=1;}
  x.beginPath();x.arc(s0[0],s0[1],4,0,7);x.fillStyle='#fff';x.fill();
}

// ---------------------------------------------------------------- les boutons du mode Retoucher
$('#edfini').addEventListener('click',sortirRetouche);
$('#edannule').addEventListener('click',annulerR);
$('#edrefait').addEventListener('click',retablirR);
$('#edplus').addEventListener('click',ouvrirPlusR);
for(const b of document.querySelectorAll('#edoutils [data-o]'))b.addEventListener('click',()=>{R.outil=b.dataset.o;majBarresR();});
for(const b of document.querySelectorAll('#edoutils [data-a]'))b.addEventListener('click',()=>{R.axe=R.axe===b.dataset.a?null:b.dataset.a;majBarresR();});
for(const b of document.querySelectorAll('#edmode [data-m]'))b.addEventListener('click',()=>{R.mode=b.dataset.m;R.pts.clear();if(R.mode==='points'&&!R.sel)message('Touche d’abord une pièce, puis ses points.',3000);majBarresR();});
$('#edmiroir').addEventListener('click',()=>{R.miroir=!R.miroir;majMaillages();majBarresR();if(R.miroir&&R.sel&&!R.selM)message('Cette pièce n’a pas de jumelle de l’autre côté.',2500);});
$('#edcoul').addEventListener('click',ouvrirCouleur);
$('#edcopie').addEventListener('click',copierR);
$('#edsuppr').addEventListener('click',supprimerR);
$('#edforme').addEventListener('click',ouvrirFormes);
$('#edtout').addEventListener('click',()=>{if(!R.sel)return;soudure(R.objets.get(R.sel).base.shape).U.forEach((_,u)=>R.pts.add(u));majBarresR();});
$('#edaucun').addEventListener('click',()=>{R.pts.clear();majBarresR();});
$('#edsferme').addEventListener('click',fermerFeuilleR);
$('#edsfond').addEventListener('click',fermerFeuilleR);

// pour dessin/test-retouche.js : l'état du mode Retoucher (lu sans rien changer), où sont les pièces et les points à l'écran, et la vérification de cuire()
function testRetouche(){return{entrer:entrerRetouche,sortir:sortirRetouche,
  etat:()=>({on:R.on,outil:R.outil,axe:R.axe,mode:R.mode,miroir:R.miroir,sel:R.sel,selM:R.selM,pts:[...R.pts],v:R.v?JSON.parse(JSON.stringify(R.v)):null,hist:R.hist.length,redo:R.redo.length,
    tris:R.tris,objets:R.objets.size,info:$('#edinfo').textContent,feuille:!$('#edsheet').hidden,vr:R.base&&R.base.vr}),
  // les pièces visibles (le doigt posé sur leur centre les touche), avec leur centre à l'écran, en pixels de la page ; les plus grandes d'abord, max au plus
  visibles:(max=60)=>{const B=camBase(),r=cv.getBoundingClientRect(),l=[];
    const os=[...R.objets.values()].filter(o=>o.tri).sort((a,b)=>Math.hypot(b.mx[0]-b.mn[0],b.mx[1]-b.mn[1],b.mx[2]-b.mn[2])-Math.hypot(a.mx[0]-a.mn[0],a.mx[1]-a.mn[1],a.mx[2]-a.mn[2])).slice(0,max);
    for(const o of os){const s=versEcran(B,centreDe(o));if(!s||s[0]<24||s[1]<24||s[0]>B.w-24||s[1]>B.h-24)continue;if(viser(s[0],s[1])===o.id)l.push({id:o.id,x:r.left+s[0],y:r.top+s[1],tri:o.tri,jumelle:miroirDe(o.id)});}return l;},
  // le canal d'une pièce ('m' ombré, 'g' sans ombre) et sa couleur la plus sombre (0 à 1)
  canal:id=>{const o=R.objets.get(id);if(!o)return null;const C=o.ck.ch[o.key].c;let mn=1;for(let i=o.a*3;i<o.b*3;i++)mn=Math.min(mn,C[i]);return{ch:o.key,min:mn};},
  centre:id=>{const o=R.objets.get(id);if(!o)return null;const e=etatVivant(id),P=soudure(o.base.shape).U.map((_,u)=>posPoint(o,e,u));return[0,1,2].map(a=>(Math.min(...P.map(p=>p[a]))+Math.max(...P.map(p=>p[a])))/2);},
  points:()=>{if(!R.sel)return[];const B=camBase(),r=cv.getBoundingClientRect(),o=R.objets.get(R.sel),e=etatVivant(R.sel);
    return soudure(o.base.shape).U.map((_,u)=>{const P=posPoint(o,e,u),s=versEcran(B,P);return s?{u,x:r.left+s[0],y:r.top+s[1],P}:null;}).filter(Boolean);},
  // cuire() doit donner exactement les mêmes sommets, normales et couleurs que K.bake, partie par partie
  verifCuisson:()=>{if(!R.base)return{ok:false,detail:'pas en mode Retoucher'};let n=0;
    for(const p of R.base.parts){const bo=Object.assign({},R.base.bo,p.bake||{},{origin:[0,0,0]}),a=p.b.bake(bo),b=cuire(p.b.items,bo,p.b.seed||1);
      if(a.tris!==b.tris)return{ok:false,detail:p.name+' : '+a.tris+' / '+b.tris+' triangles'};
      for(const key in a.ch)for(const f of['p','n','c']){const x=a.ch[key][f],y=b.ch[key]&&b.ch[key][f];if(!y||x.length!==y.length)return{ok:false,detail:p.name+' '+key+' '+f+' : tailles'};for(let i=0;i<x.length;i++)if(x[i]!==y[i])return{ok:false,detail:p.name+' '+key+' '+f+'['+i+'] : '+x[i]+' / '+y[i]};n+=x.length;}}
    return{ok:true,nombres:n,parties:R.base.parts.length,graines:R.base.parts.map(p=>p.b.seed)};},
  depot:d=>{RET.depot=d||{};for(const v of cache.values())dispose(v.o);cache.clear();},
  local:()=>JSON.parse(JSON.stringify(RET.local)),
  exporter:()=>exportR(),
  oublier:()=>{RET.local={};sauverLocal();for(const v of cache.values())dispose(v.o);cache.clear();}};}
