// La boucle de dessin : on redessine quand ça bouge ou quand l'animation joue.
let tPrec=0;
function boucle(now){
  requestAnimationFrame(boucle);
  const dt=Math.min(.1,(now-tPrec)/1000||0);tPrec=now;
  if(S.anim){S.t+=dt;for(const o of courant)K.pose(o,S.t,0,1);dirty=true;}
  if(!dirty||!renderer)return;
  dirty=false;majCam();renderer.render(scene3,cam);placeEtiqs();
  if(R.on)dessinerCalqueR();
}

