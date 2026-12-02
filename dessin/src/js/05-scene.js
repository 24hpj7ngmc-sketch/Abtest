// afficher() : choisit un modèle et construit la scène (modèles côte à côte, repère, emprise, textes, étiquettes).
function afficher(id,opts={}){
  const it=typeof id==='string'?parCle(id):id;
  if(!it)throw new Error('modèle inconnu dans le catalogue : '+id);
  const change=S.it!==it;
  S.it=it;
  if(change){
    S.lvl=1;S.el=it.el0||'feu';S.arme=0;S.cote=!!it.ex;S.sel={};S.ref=it.ref!==0;S.emp=false;
    for(const s of it.sel||[])S.sel[s.id]=s.vals[0][0];
  }
  if(opts.lvl!==undefined)S.lvl=+opts.lvl;
  if(opts.el!==undefined)S.el=opts.el;
  if(opts.arme!==undefined)S.arme=opts.arme?1:0;
  if(opts.cote!==undefined)S.cote=!!opts.cote&&it.t==='bat';
  if(opts.sel)Object.assign(S.sel,opts.sel);
  construireDock();
  construireScene(change||opts.recentrer===true);
  if(opts.nohash!==true)ecrireHash();
  return sceneInfo;
}
function construireScene(recentrer){
  const it=S.it;
  for(const o of courant)scene3.remove(o);
  courant=[];$('#etiqs').innerHTML='';sceneInfo=null;
  const msg=$('#msg');msg.style.display='none';
  $('#nom').textContent=it.n;
  let recs=[];
  try{
    const k=cleModele(it);
    // ✏️ devant le nom : on voit la proposition du dessinateur, pas la version du jeu
    if(PROP.has(k)&&!S.jeu)$('#nom').textContent='✏️ '+it.n;
    const niveaux=S.cote&&it.t==='bat'?Array.from({length:it.nmax||6},(_,i)=>i+1):[S.lvl];
    recs=niveaux.map(l=>({l,r:fabrique(k,ctxPour(it,l))}));
    // 🛠 devant le nom : le modèle est montré avec les retouches du dessinateur (mode Retoucher)
    if(recs.some(q=>q.r.ret==='local'||q.r.ret==='depot'))$('#nom').textContent='🛠 '+$('#nom').textContent;
  }catch(e){
    erreurs.push(it.id+' : '+(e&&e.message||e));
    msg.textContent='Ce modèle ne s’affiche pas : '+(e&&e.message||e);msg.style.display='block';
    S.stats='';sceneInfo={erreur:String(e&&e.message||e)};markDirty();return;
  }
  // écart entre les modèles côte à côte : la plus grande largeur
  let larg=0,prof=0,haut=0;
  for(const q of recs){larg=Math.max(larg,q.r.max[0]-q.r.min[0]);prof=Math.max(prof,q.r.max[2]-q.r.min[2]);haut=Math.max(haut,q.r.max[1]-q.r.min[1]);}
  const ec=recs.length>1?(it.ex?larg*1.15:Math.max(larg*1.08,larg+2)):0;
  const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  recs.forEach((q,i)=>{
    const x=(i-(recs.length-1)/2)*ec;q.x=x;
    q.r.o.position.set(x,0,0);K.pose(q.r.o,S.t,0,1);scene3.add(q.r.o);courant.push(q.r.o);
    for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],q.r.min[a]+(a===0?x:0));mx[a]=Math.max(mx[a],q.r.max[a]+(a===0?x:0));}
  });
  const taille=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
  // repère de 1,70 m : à droite du modèle
  repere.visible=S.ref;repere.position.set(mx[0]+Math.max(.6,taille*.05)+.25,.85,0);
  if(S.ref){mx[0]=Math.max(mx[0],repere.position.x+.25);}
  // la boîte de tout ce qui est montré, repère compris (VIS.serrer : les vignettes de dessin/vignettes.js)
  vue.boite={mn:mn.slice(),mx:mx.slice()};if(S.ref){vue.boite.mx[1]=Math.max(mx[1],1.75);vue.boite.mn[1]=Math.min(mn[1],0);}
  // emprise : un anneau posé au sol, au rayon donné par le jeu
  emprise.visible=!!(S.emp&&it.r);
  if(it.r){const rr=it.r;emprise.scale.set(rr,rr,1);emprise.position.set(0,.04,0);}
  const sansSol=it.sol===0;
  sol.visible=!sansSol;scene3.background=new THREE.Color(FOND.couleur(sansSol));
  const cx=(mn[0]+mx[0])/2,cy=(mn[1]+mx[1])/2,cz=(mn[2]+mx[2])/2;
  const R=.5*Math.hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]);
  sol.scale.setScalar(Math.max(160,taille*3));
  scene3.fog.near=Math.max(120,taille*4);scene3.fog.far=Math.max(480,taille*12);
  const sc=Math.max(12,taille*1.6);
  sun.target.position.set(cx,0,cz);sun.position.set(cx+SUN.x*200,SUN.y*200,cz+SUN.z*200);
  {const c=sun.shadow.camera;c.left=-sc;c.right=sc;c.top=sc;c.bottom=-sc;c.near=1;c.far=Math.max(460,taille*6);if(c.updateProjectionMatrix)c.updateProjectionMatrix();}
  Object.assign(vue,{cx,cy,cz,R:R*1.06});
  if(recentrer||recs.length>1&&sceneInfoPrev!==recs.length)recentrerVue(true);
  sceneInfoPrev=recs.length;
  // textes
  const tris=recs.map(q=>q.r.tris);
  const dim=recs.length>1?null:[recs[0].r.max[0]-recs[0].r.min[0],recs[0].r.max[1]-recs[0].r.min[1],recs[0].r.max[2]-recs[0].r.min[2]];
  let txt;
  if(recs.length>1){const z=recs[recs.length-1].r;txt='Triangles par '+(it.ex?'exemplaire':'niveau')+' : '+recs.map((q,i)=>(i+1)+' : '+nb(tris[i])).join(' · ')+'\nTaille ('+(it.ex?'n° ':'niv. ')+recs.length+') : '+fr(z.max[0]-z.min[0])+' × '+fr(z.max[1]-z.min[1])+' × '+fr(z.max[2]-z.min[2])+' m';}
  if(recs.length===1)txt=nb(tris[0])+' triangles\nlargeur '+fr(dim[0])+' m · hauteur '+fr(dim[1])+' m · profondeur '+fr(dim[2])+' m';
  S.stats=txt;majPlus();
  const etqs=recs.length>1?recs.map((q,i)=>({x:q.x,y:q.r.max[1]+.4,z:0,t:(it.ex?'N° ':'Niv. ')+(i+1)})):[];
  if(S.ref)etqs.push({x:repere.position.x,y:1.95,z:0,t:'1,70 m'});
  window.__etq=etqs;buildEtiqs(etqs);
  sceneInfo={tris:tris[0],trisNiveaux:tris,taille:dim,groupe:it.groupe,cle:cleModele(it),retouche:recs[0].r.ret||null,cel:!!recs[0].r.o.userData.cel};
  // rangement (11-ranger.js) : le modèle va dans « Récents » ; sa vignette, s'il est montré avec ses réglages de départ
  noterRecent(it);if(recentrer)demanderVignette(it,tris[0]);
  markDirty();
}
let sceneInfoPrev=0;
function buildEtiqs(l){const c=$('#etiqs');c.innerHTML='';l.forEach(q=>{const d=document.createElement('div');d.className='etiq';d.textContent=q.t;c.appendChild(d);q.el=d;});}
function placeEtiqs(){
  const l=window.__etq||[];if(!l.length)return;const w=cv.clientWidth,h=cv.clientHeight,v=new THREE.Vector3();
  for(const q of l){v.set(q.x,q.y,q.z).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
    const ok=v.z>-1&&v.z<1;q.el.style.display=ok?'':'none';q.el.style.left=((v.x+1)/2*w)+'px';q.el.style.top=((1-v.y)/2*h)+'px';}
}

