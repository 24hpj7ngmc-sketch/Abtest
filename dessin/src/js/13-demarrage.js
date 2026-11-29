// Démarrage : événements de fenêtre, l'interface de test window.VIS, premier modèle, boucle de dessin.
// window.VIS.afficher(cle, {lvl, el, arme, cote, sel}) affiche un modèle ; window.VIS.erreurs liste les erreurs (utilisé par dessin/test.js).
window.addEventListener('resize',()=>{taille();});
window.addEventListener('orientationchange',()=>setTimeout(()=>{taille();recentrerVue();},250));
window.VIS={cat:CAT,tous:TOUS,afficher,erreurs,etat:S,vue,get info(){return sceneInfo;},recentrer:recentrerVue,photo:()=>{majCam();if(renderer)renderer.render(scene3,cam);return cv.toDataURL('image/png');}};
taille();
const h0=lireHash();
const premier=h0?h0.it:TOUS[0];
try{afficher(premier,h0?Object.assign({},h0.opts):{recentrer:true,nohash:true});}catch(e){erreurs.push(String(e.message));}
if(!h0){S.anim=true;}
taille();recentrerVue();
setTimeout(()=>{$('#aide').style.opacity=0;},5000);
requestAnimationFrame(boucle);
