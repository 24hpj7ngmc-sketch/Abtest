// La caméra qui tourne autour du modèle : recentrer, placer, taille de l'écran.
function azDefaut(){return S.it&&S.it.az!==undefined?S.it.az:28;}
// o (facultatif) : { az, el, zoom, aspect } à la place de ceux du modèle affiché (une scène, un panneau de « Comparer »)
function recentrerVue(o){
  o=o&&typeof o==='object'?o:{};
  const aspect=o.aspect||Math.max(.2,cv.clientWidth/Math.max(1,cv.clientHeight));
  const z=o.zoom||(S.it&&S.it.zoom>0&&o.az===undefined?S.it.zoom:1);
  vue.az=o.az!==undefined?o.az:azDefaut();vue.el=o.el!==undefined?o.el:S.it&&S.it.el!==undefined?S.it.el:18;vue.d=vue.R*recul(aspect)*1.02*z;
  vue.tx=vue.cx;vue.ty=vue.cy;vue.tz=vue.cz;
  // étape 6 : la vitrine de la page 3D cadre le modèle serré (12-page3d.js)
  if(o.az===undefined&&!o.zoom){const dv=reculVitrine3(aspect);if(dv>0)vue.d=dv;}
  markDirty();
  if(!o.aspect&&cv.clientWidth&&cv.clientHeight)aspectVue=aspect;
}
// la distance (pour un rayon de 1) qui fait tenir le modèle dans une vue de cette forme (largeur / hauteur)
function recul(aspect){const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*aspect);return 1/Math.sin(Math.min(vf,hf)/2);}
// la forme de la vue au dernier cadrage (0 : pas encore)
let aspectVue=0;
function majCam(){
  suivreVitrine3();
  const az=vue.az*Math.PI/180,el=vue.el*Math.PI/180;
  const px=vue.tx+Math.sin(az)*Math.cos(el)*vue.d,py=vue.ty+Math.sin(el)*vue.d,pz=vue.tz+Math.cos(az)*Math.cos(el)*vue.d;
  cam.position.set(px,sol.visible?Math.max(.12,py):py,pz);
  cam.near=Math.max(.01,vue.d*.01);cam.far=Math.max(400,vue.d*40+vue.R*8);cam.updateProjectionMatrix();
  cam.lookAt(vue.tx,vue.ty,vue.tz);
  if(cam.updateMatrixWorld)cam.updateMatrixWorld(true);
  if(cam.matrixWorldInverse&&cam.matrixWorldInverse.copy)cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
}
function taille(){
  // étape 5 : la vitrine dans ce qui défile (portrait, sur la page) ou dans la grille (12-page3d.js)
  placer3();
  const w=cv.clientWidth||1,h=cv.clientHeight||1;
  if(renderer)renderer.setSize(w,h,false);
  // la vue change de forme (plein écran, vitrine de la page 3D) : le modèle garde sa place dans le cadre, sinon un modèle en longueur
  // sort par les côtés quand la petite vue large devient haute et étroite (Comparer cadre ses panneaux lui-même)
  if(cv.clientWidth&&cv.clientHeight){
    const a=Math.max(.2,w/h);
    if(aspectVue&&Math.abs(a-aspectVue)>.01&&vue.d>0&&!CP.on&&!CADRE3.on)vue.d*=recul(a)/recul(aspectVue);
    aspectVue=a;
  }
  cam.aspect=w/h;cam.updateProjectionMatrix();markDirty();
  // une vue très petite se resserre (12-page3d.js)
  majCompact3();
}
function markDirty(){dirty=true;}

