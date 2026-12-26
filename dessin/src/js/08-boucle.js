// La boucle de dessin : on redessine quand ça bouge ou quand l'animation joue. « Comparer » (12-comparer.js) dessine ses panneaux lui-même ;
// juste après le dessin d'un modèle, sa vignette (11-ranger.js) ; la caméra qui glisse ou tourne toute seule (12-vue.js).
let tPrec=0;
function boucle(now){
  requestAnimationFrame(boucle);
  const dt=Math.min(.1,(now-tPrec)/1000||0);tPrec=now;
  // (l'Accueil et la Bibliothèque couvrent la vue : l'animation attend, seul un vrai changement est dessiné)
  if(S.anim&&!accOuvert()){S.t+=dt;for(const o of courant)K.pose(o,S.t,0,1);dirty=true;}
  animerVue(dt);
  // le Direct (12-direct.js) dessine sa scène à lui
  if(DI.on){boucleDirect(now);return;}
  // le Studio (12-studio.js) couvre la vue : rien à dessiner dessous, sauf son éditeur 3D (12-studio2-modele.js)
  if(studioOuvert()){dessinerModeleStudio();return;}
  if(!dirty||!renderer)return;
  dirty=false;
  if(CP.on){rendreComparer();return;}
  majCam();renderer.render(scene3,cam);placeEtiqs();
  if(VIG.attente)prendreVignette();
  if(R.on)dessinerCalqueR();
}

