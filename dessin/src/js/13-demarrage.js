// Démarrage : événements de fenêtre, l'interface de test window.VIS, l'accueil (13-accueil.js), premier modèle, boucle de dessin.
// window.VIS.afficher(cle, {lvl, el, arme, cote, sel}) affiche un modèle ; window.VIS.erreurs liste les erreurs (utilisé par dessin/test.js) ;
// window.VIS.retouche : le mode Retoucher, pour dessin/test-retouche.js.
window.addEventListener('resize',()=>{taille();});
window.addEventListener('orientationchange',()=>setTimeout(()=>{taille();if(SC.on)cadrerScene(true);else if(CP.on)recentrerComparer();else recentrerVue();},250));
// window.VIS.scene, .comparer, .rangement, .accueil, .vue2 : les outils du 02/12, pour dessin/test-outils.js ; window.VIS.poser(t) : la pose
// de l'animation à l'instant t (pour des captures image par image).
window.VIS={cat:CAT,tous:TOUS,afficher,erreurs,etat:S,vue,get info(){return sceneInfo;},recentrer:recentrerVue,poser:t=>{S.t=t;for(const o of courant)K.pose(o,t,0,1);markDirty();},photo:()=>{majCam();if(renderer)renderer.render(scene3,cam);return cv.toDataURL('image/png');},retouche:testRetouche(),
  scene:{SC,SCST,entrer:entrerScene,sortir:sortirScene,ajouter:ajouterAScene,courante:sceneCourante,synchroniser,boite:boiteScene,viser:viserSc},
  comparer:{CP,entrer:entrerComparer,sortir:sortirComparer,versions:versionsDecodees,mettre:mettreEtape},
  rangement:{RG,LST,vignettes,basculerFav,nouveauDossier,basculerDossier,mettreStatut},accueil:{ouvrir:ouvrirAccueil,fermer:fermerAccueil},vue2:{VUE,FOND,allerVue,pleinEcran}};
taille();
const h0=lireHash()||lireHash(dernierSauve());
const premier=h0?h0.it:(TOUS.find(i=>!estSupprime(i))||TOUS[0]);
// l'accueil : au démarrage de l'appli (une fois par lancement), sauf si l'adresse vise un modèle
let accueilAuDepart=false;
try{accueilAuDepart=!lireHash()&&!sessionStorage.getItem('atelier.accueil');sessionStorage.setItem('atelier.accueil','vu');}catch(_){}
const demarrer=()=>{
  try{afficher(premier,h0?Object.assign({},h0.opts):{recentrer:true,nohash:true});}catch(e){erreurs.push(String(e.message));}
  if(!h0){S.anim=true;}
  taille();recentrerVue();majRail();
  if(!$('#accueil').hidden)remplirAccueil();
};
// avec l'accueil, il s'affiche d'abord ; le modèle se prépare juste derrière (un gros modèle prend une ou deux secondes)
if(accueilAuDepart){ACC.premier=premier;ouvrirAccueil();requestAnimationFrame(()=>setTimeout(demarrer,30));}else demarrer();
// l'aide : 3 secondes au tout premier lancement seulement
try{if(!localStorage.getItem('atelier.aide')){localStorage.setItem('atelier.aide','1');const a=$('#aide');a.style.opacity=1;setTimeout(()=>{a.style.opacity=0;},3000);}}catch(_){}
requestAnimationFrame(boucle);
