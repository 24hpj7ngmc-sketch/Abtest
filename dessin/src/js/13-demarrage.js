// Démarrage : événements de fenêtre, l'interface de test window.VIS, premier modèle, boucle de dessin.
// window.VIS.afficher(cle, {lvl, el, arme, cote, sel}) affiche un modèle ; window.VIS.erreurs liste les erreurs (utilisé par dessin/test.js) ;
// window.VIS.retouche : le mode Retoucher, pour dessin/test-retouche.js.
window.addEventListener('resize',()=>{taille();});
window.addEventListener('orientationchange',()=>setTimeout(()=>{taille();recentrerVue();},250));
window.VIS={cat:CAT,tous:TOUS,afficher,erreurs,etat:S,vue,get info(){return sceneInfo;},recentrer:recentrerVue,photo:()=>{majCam();if(renderer)renderer.render(scene3,cam);return cv.toDataURL('image/png');},retouche:testRetouche()};
taille();
const h0=lireHash()||lireHash(dernierSauve());
const premier=h0?h0.it:(TOUS.find(i=>!estSupprime(i))||TOUS[0]);
try{afficher(premier,h0?Object.assign({},h0.opts):{recentrer:true,nohash:true});}catch(e){erreurs.push(String(e.message));}
if(!h0){S.anim=true;}
taille();recentrerVue();
// l'aide : 3 secondes au tout premier lancement seulement
try{if(!localStorage.getItem('atelier.aide')){localStorage.setItem('atelier.aide','1');const a=$('#aide');a.style.opacity=1;setTimeout(()=>{a.style.opacity=0;},3000);}}catch(_){}
requestAnimationFrame(boucle);
