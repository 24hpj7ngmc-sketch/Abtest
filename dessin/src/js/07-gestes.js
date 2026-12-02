// Les gestes : un doigt tourne, deux doigts zooment et déplacent ; souris : glisser, molette, clic droit.
// En mode Retoucher (12-retouche.js), toucher choisit une pièce ou un point, et un doigt qui glisse sert l'outil choisi (déplacer, tourner, taille).
// Dans une scène (12-scenes.js), toucher choisit un modèle, et un doigt qui glisse le déplace, le monte, le tourne ou change sa taille.
const ptrs=new Map();let dernier=null;
cv.addEventListener('pointerdown',e=>{
  try{cv.setPointerCapture(e.pointerId);}catch(_){}
  ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button,sh:e.shiftKey});
  dernier=mesure();
  if(R.on)retoucheDown(e);
  else if(SC.on)sceneDown(e);
  VUE.toucher();
});
function mesure(){
  const p=[...ptrs.values()];if(!p.length)return null;
  const cx=p.reduce((s,q)=>s+q.x,0)/p.length,cy=p.reduce((s,q)=>s+q.y,0)/p.length;
  const dist=p.length>1?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0;
  return{n:p.length,cx,cy,dist};
}
function deplacer(dx,dy){
  const k=2*vue.d*Math.tan(cam.fov*Math.PI/360)/Math.max(1,cv.clientHeight);
  const az=vue.az*Math.PI/180,el=vue.el*Math.PI/180;
  const dr=[Math.cos(az),0,-Math.sin(az)],up=[-Math.sin(el)*Math.sin(az),Math.cos(el),-Math.sin(el)*Math.cos(az)];
  vue.tx+=(-dx*dr[0]+dy*up[0])*k;vue.ty+=(dy*up[1])*k;vue.tz+=(-dx*dr[2]+dy*up[2])*k;
}
cv.addEventListener('pointermove',e=>{
  const p=ptrs.get(e.pointerId);if(!p)return;
  p.x=e.clientX;p.y=e.clientY;
  const m=mesure();if(!m||!dernier)return;
  if(m.n===1){
    if(R.on&&retoucheGlisse(e)){dernier=m;markDirty();return;}
    if(SC.on&&sceneGlisse(e)){dernier=m;markDirty();return;}
    const dx=m.cx-dernier.cx,dy=m.cy-dernier.cy;
    if(p.b===2||p.sh)deplacer(dx,dy);
    else{vue.az-=dx*.45;vue.el+=dy*.35;const lim=sol.visible?85:89;vue.el=Math.max(sol.visible?-8:-89,Math.min(lim,vue.el));}
  }else if(m.n>=2&&dernier.n>=2&&dernier.dist>0){
    vue.d=Math.max(vue.R*.08,Math.min(vue.R*30,vue.d*dernier.dist/Math.max(1,m.dist)));
    deplacer(m.cx-dernier.cx,m.cy-dernier.cy);
  }
  dernier=m;markDirty();
});
const fin=e=>{const etait=ptrs.delete(e.pointerId);dernier=mesure();if(R.on&&etait)retoucheUp(e);else if(SC.on&&etait)sceneUp(e);};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{e.preventDefault();vue.d=Math.max(vue.R*.08,Math.min(vue.R*30,vue.d*Math.exp(e.deltaY*(e.ctrlKey?.01:.0015))));markDirty();},{passive:false});
cv.addEventListener('dblclick',()=>{if(SC.on)cadrerScene(true);else if(CP.on)recentrerComparer();else if(!R.on)recentrerVue();});
// pas de zoom de la page sur iPhone : seulement sur le canvas (aucun écouteur global)
for(const ev of['gesturestart','gesturechange','gestureend'])cv.addEventListener(ev,e=>e.preventDefault());

