// La caméra qui tourne autour du modèle : recentrer, placer, taille de l'écran.
function azDefaut(){return S.it&&S.it.az!==undefined?S.it.az:28;}
// o (facultatif) : { az, el, zoom, aspect } à la place de ceux du modèle affiché (une scène, un panneau de « Comparer »)
function recentrerVue(o){
  o=o&&typeof o==='object'?o:{};
  const aspect=o.aspect||Math.max(.2,cv.clientWidth/Math.max(1,cv.clientHeight)),vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*aspect);
  const m=Math.min(vf,hf),z=o.zoom||(S.it&&S.it.zoom>0&&o.az===undefined?S.it.zoom:1);
  vue.az=o.az!==undefined?o.az:azDefaut();vue.el=o.el!==undefined?o.el:S.it&&S.it.el!==undefined?S.it.el:18;vue.d=vue.R/Math.sin(m/2)*1.02*z;
  vue.tx=vue.cx;vue.ty=vue.cy;vue.tz=vue.cz;markDirty();
}
function majCam(){
  const az=vue.az*Math.PI/180,el=vue.el*Math.PI/180;
  const px=vue.tx+Math.sin(az)*Math.cos(el)*vue.d,py=vue.ty+Math.sin(el)*vue.d,pz=vue.tz+Math.cos(az)*Math.cos(el)*vue.d;
  cam.position.set(px,sol.visible?Math.max(.12,py):py,pz);
  cam.near=Math.max(.01,vue.d*.01);cam.far=Math.max(400,vue.d*40+vue.R*8);cam.updateProjectionMatrix();
  cam.lookAt(vue.tx,vue.ty,vue.tz);
  if(cam.updateMatrixWorld)cam.updateMatrixWorld(true);
  if(cam.matrixWorldInverse&&cam.matrixWorldInverse.copy)cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
}
function taille(){
  const w=cv.clientWidth||1,h=cv.clientHeight||1;
  if(renderer)renderer.setSize(w,h,false);
  cam.aspect=w/h;cam.updateProjectionMatrix();markDirty();
  // une vue très petite se resserre (12-page3d.js)
  majCompact3();
}
function markDirty(){dirty=true;}

