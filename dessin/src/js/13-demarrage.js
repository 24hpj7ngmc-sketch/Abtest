// Démarrage : événements de fenêtre, l'interface de test window.VIS, l'accueil (13-accueil.js), premier modèle, boucle de dessin.
// window.VIS.afficher(cle, {lvl, el, arme, cote, sel}) affiche un modèle ; window.VIS.erreurs liste les erreurs (utilisé par dessin/test.js) ;
// window.VIS.retouche : le mode Retoucher, pour dessin/test-retouche.js ; window.VIS.studio : le Studio, pour dessin/test-studio.js.
window.addEventListener('resize',()=>{taille();});
window.addEventListener('orientationchange',()=>setTimeout(()=>{taille();if(SC.on)cadrerScene(true);else if(CP.on)recentrerComparer();else recentrerVue();},250));
// window.VIS.scene, .comparer, .rangement, .accueil, .vue2 : les outils du 02/12 (l'accueil refait le 03/12), et .modifs, .origine, .ordre,
// .ecran (l'étape 2 du 03/12), .page3 (la page 3D, l'étape 3), pour dessin/test-outils.js ; window.VIS.poser(t) : la pose
// de l'animation à l'instant t (pour des captures image par image) ; window.VIS.empreinte() : l'empreinte du modèle affiché (dessin/vignettes.js
// refait la vignette d'un modèle quand elle change) ; window.VIS.serrer() : la vue au plus près de tout le modèle (pour sa vignette).
window.VIS={carte:{CIL,ecran:ecranIle,viser:viserIle,plein:pleinIle,hauteur:hauteurIle},carnet:{CARNET,message:messageIdee},studio:{SM,verifs:verificationsStudio,collisions:collisionsStudio,messageJeu:messageJeuStudio,recette:recetteStudio,parties:partiesValidesStudio,fichiersConcept:fichiersConceptStudio,versions:lireVersionsStudio,garder:garderVersionStudio,resultatOp:resultatOpStudio,groupesOp:groupesOpStudio,triangles:trianglesStudio2,code:codeModeleStudio,projeter:projeterStudio,pieces:piecesStudio,ajouter:ajouterPieceStudio,majModele:majModeleStudio,STU,lire:lireStudio,carte:carteStudio,ouvrir:ouvrirStudio,fermer:fermerStudio,ouvert:studioOuvert,etape:ouvrirEtapeStudio,message:messageClaudeStudio,maj:majStudio,ETAPES:ETAPES_STUDIO},cat:CAT,tous:TOUS,afficher,erreurs,etat:S,vue,get info(){return sceneInfo;},recentrer:recentrerVue,poser:t=>{S.t=t;for(const o of courant)K.pose(o,t,0,1);markDirty();},empreinte:empreinteVue,serrer:(z=1)=>{const b=vue.boite;if(!b)return;const c=[0,1,2].map(a=>(b.mn[a]+b.mx[a])/2);vue.tx=c[0];vue.ty=c[1];vue.tz=c[2];vue.d=distanceBoite(b,vue.az,vue.el,cv.clientWidth/Math.max(1,cv.clientHeight))*z;markDirty();},boiteEcran:()=>{majCam();const b=CADRE3.on&&CADRE3.b||vue.boite;if(!b)return null;const az=vue.az*Math.PI/180,el=vue.el*Math.PI/180,dir=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],dr=[Math.cos(az),0,-Math.sin(az)],up=[dir[1]*dr[2]-dir[2]*dr[1],dir[2]*dr[0]-dir[0]*dr[2],dir[0]*dr[1]-dir[1]*dr[0]],w=cv.clientWidth,h=cv.clientHeight,tv=Math.tan(cam.fov*Math.PI/360),th=tv*w/Math.max(1,h),t=[vue.tx,vue.ty,vue.tz],pt=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<8;i++){const q=[0,1,2].map(a=>((i>>a)&1?b.mx[a]:b.mn[a])-t[a]),z=vue.d-pt(q,dir),x=(pt(q,dr)/(z*th)+1)*w/2,y=(1-pt(q,up)/(z*tv))*h/2;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}return{x:x0,y:y0,w:x1-x0,h:y1-y0,W:w,H:h};},photo:()=>{majCam();if(renderer)renderer.render(scene3,cam);return cv.toDataURL('image/png');},retouche:testRetouche(),
  scene:{SC,SCST,entrer:entrerScene,sortir:sortirScene,ajouter:ajouterAScene,courante:sceneCourante,synchroniser,boite:boiteScene,viser:viserSc},
  comparer:{CP,entrer:entrerComparer,sortir:sortirComparer,versions:versionsDecodees,mettre:mettreEtape},
  rangement:{RG,LST,vignettes,vignetteDe,vigDepot,ouvrir:(k,o)=>ouvrirModele(parCle(k),o||{recentrer:true}),CHG,basculerFav,nouveauProjet,basculerProjet,projetDe,supprimerProjet,mettreStatut},accueil:{ACC,ouvrir:ouvrirAccueil,fermer:fermerAccueil,page:allerPageAcc,liste:ouvrirListeAcc,nb:nbModeles},
  modifs:{DATES:DATES_DEPOT,liste:modifications,PL,charger:chargerPlanche},
  // l'étape 7 (12-avancees.js) : les Dernières avancées de l'accueil ; premieres, montrer, remettre : pour dessin/vignettes.js --versions
  avancees:{liste:avancees,PREM:PREMIERES_DEPOT,premieres:premieresVersions,montrer:montrerPremiere,remettre:remettrePremiere},origine:{ORIGINES,parcoursModele,parcoursDe},ordre:ORDRE,ecran:{ECRAN,courant:ecranCourant},vue2:{VUE,FOND,FONDS,allerVue,pleinEcran},
  page3:{P3,CADRE3,categories:categories3,suite:suite3,voisin,taille:taille3,appliquer:appliquerTaille3,remplir:remplir3,chercher:ouvrirRecherche3,
    // l'étape 4 (12-page3d.js, 12-volet.js) : la vitrine et l'éditeur, le volet, ses réglages gardés, Récemment, les retouches de ce téléphone
    ED,VITRINE,ouvrirEditeur,fermerEditeur,repere:()=>repere.visible,VOLET,TU,ORDRE,AJOUTS,RET,aller:allerPageVolet3,rafraichir:rafraichir3,
    projet:choisirProjet3,changerCategorie:p=>changerCategorie(entreeDe(parCle(p))),oublier:()=>TOUS.forEach(i=>{delete i.cat0;delete i.catChamp;delete i.catIcone;})},
  // l'étape 5 (12-lots.js, 12-nouveau.js) : « Tout » et les lots des autres îles, le Nouveau modèle, les fiches en attente
  tout:{LOT,charger:chargerLot,entrees:entreesTout,nb:nbTout,choisir:choisirTout3},nouveau:{FICHES,VIERGES,feuille:feuilleNouveauModele,remplacer:remplacerFichesFaites,ouvrirFiche}};
// l'empreinte du modèle affiché : toutes ses géométries (positions, couleurs) et leur place
function empreinteVue(){
  let h=0;const m=v=>{h=(Math.imul(h,31)+Math.round(v*1e4))|0;};
  for(const o of courant){o.updateMatrixWorld(true);o.traverse(n=>{if(!n.isMesh||!n.geometry)return;const a=n.geometry.attributes;for(const x of a.position.array)m(x);if(a.color)for(const x of a.color.array)m(x);for(const x of n.matrixWorld.elements)m(x);});}
  return (h>>>0).toString(36)+'.'+(sceneInfo&&sceneInfo.tris||0);
}
// la page 3D (12-page3d.js) : l'en-tête en haut, la taille de la vue (avant de régler la caméra)
placerEntete();appliquerTaille3();
taille();
// en arrivant d'une autre île (allerA, 11-liste.js) : ce qu'il faut rouvrir (« accueil:<page> » : une page de
// l'accueil, par exemple « accueil:liste », la liste « Mes modèles » de cette île quand on a touché son projet ; « scene:<id> » ;
// « p3 » : la page 3D, volet en page 1, quand on a touché cette île dans le volet d'une autre : 12-volet.js)
let ouvrirDepart='';
try{ouvrirDepart=sessionStorage.getItem('atelier.ouvrir')||'';sessionStorage.setItem('atelier.ouvrir','');}catch(_){}
// après un rechargement : l'écran où l'on était (12-ecran.js), avec son modèle (l'adresse gardée) et l'angle de la vue
const EC=ouvrirDepart?null:lireEcran();
const h0=lireHash()||(EC&&EC.h?lireHash(EC.h.slice(1)):null)||lireHash(dernierSauve());
const premier=h0?h0.it:(TOUS.find(i=>!estSupprime(i)&&!estSorti(refM(i)))||TOUS[0]);
// l'accueil : à une nouvelle ouverture de l'appli (rien de gardé dans sessionStorage), sauf si l'adresse vise un modèle ; après un
// rechargement, seulement si l'on y était
let accueilAuDepart=false;
try{accueilAuDepart=EC?EC.e==='accueil':!lireHash()&&!sessionStorage.getItem('atelier.accueil');sessionStorage.setItem('atelier.accueil','vu');}catch(_){}
if(EC&&EC.e==='accueil'){ACC.page=PAGES_ACC[EC.p]?EC.p:'accueil';ACC.filtre=String(EC.f||'tout');ACC.q=String(EC.q||'');ACC.tri=TRIS.some(t=>t[0]===EC.tri)?EC.tri:'nom';}
// le Direct (12-direct.js) : l'adresse #direct, la 2D (« Direct » de Planche) ou un rechargement sur cet onglet ; pas d'accueil avant
const directDepart=location.hash==='#direct'||ouvrirDepart==='direct'||!!(EC&&EC.e==='direct');
if(directDepart)accueilAuDepart=false;
// le Studio (12-studio.js) : l'adresse #studio, la 2D (« Studio » de Planche) ou un rechargement sur cet onglet
const studioDepart=!directDepart&&(location.hash==='#studio'||ouvrirDepart==='studio'||!!(EC&&EC.e==='studio'));
if(studioDepart)accueilAuDepart=false;
if(ouvrirDepart.startsWith('accueil:')){accueilAuDepart=true;ACC.page=ANCIENS_ACC[ouvrirDepart.slice(8)]||ouvrirDepart.slice(8)||'accueil';ACC.filtre='tout';}
const demarrer=()=>{
  try{afficher(premier,h0?Object.assign({},h0.opts):{recentrer:true,nohash:true});}catch(e){erreurs.push(String(e.message));}
  if(!h0){S.anim=true;}
  taille();recentrerVue();majRail();
  // l'éditeur, s'il était ouvert (avant l'angle gardé : la vue a déjà sa taille d'éditeur)
  if(EC&&EC.ed&&EC.e!=='accueil'){ouvrirEditeur(EC.e!=='3d');recentrerVue();}
  if(EC)remettreAngle(EC);
  if(!$('#accueil').hidden)rafraichirAcc();
  // la page 3D : son volet et sa liste (après un rechargement : la même catégorie, au même endroit ; arrivé d'une autre île par le volet :
  // la page 1 du volet) ; l'éditeur, s'il était ouvert
  demarrer3(EC,ouvrirDepart==='p3');
  // étape 5 : « Ouvrir » sur un modèle d'une autre île, dans « Tout » : l'éditeur s'ouvre ici sur ce modèle (12-page3d.js)
  if(ouvrirDepart==='ed'){ouvrirEditeur();recentrerVue();}
  // un monde vierge créé depuis une autre île pour celle-ci (12-nouveau.js) : Retoucher
  if(ouvrirDepart==='retouche'&&S.it&&S.it.vierge){if(!entrerRetouche())ouvrirEditeur();}
  if(ouvrirDepart.startsWith('scene:')&&scenesIci().some(s=>s.id===ouvrirDepart.slice(6)))entrerScene(ouvrirDepart.slice(6));
  // l'écran d'avant le rechargement
  if(EC&&EC.e==='scene'&&scenesIci().some(s=>s.id===EC.id))entrerScene(EC.id);
  else if(EC&&EC.e==='comparer')entrerComparer();
  else if(EC&&EC.e==='retouche')entrerRetouche();
  if(directDepart)ouvrirDirect();
  if(studioDepart){ouvrirStudio();if(EC&&EC.e==='studio'&&carteStudio(EC.sc)){STU.choisie=EC.sc;if(EC.so)ouvrirEtapeStudio(EC.sc,EC.se);else majStudio();}}
  ECRAN.pret=true;noterEcran();
};
// avec l'accueil, il s'affiche d'abord ; le modèle se prépare juste derrière (un gros modèle prend une ou deux secondes)
if(accueilAuDepart){ACC.premier=premier;ouvrirAccueil(ACC.page);if(EC&&EC.e==='accueil')$(PAGES_ACC[ACC.page]).scrollTop=+EC.y||0;requestAnimationFrame(()=>setTimeout(demarrer,30));}else demarrer();
// l'aide : 3 secondes au tout premier lancement seulement
try{if(!localStorage.getItem('atelier.aide')){localStorage.setItem('atelier.aide','1');const a=$('#aide');a.style.opacity=1;setTimeout(()=>{a.style.opacity=0;},3000);}}catch(_){}
requestAnimationFrame(boucle);
// la mise à jour toute seule (12-a-jour.js) : jamais pendant un geste, sous une feuille ouverte, dans l'éditeur ou un mode, dans une étape du
// Studio, ni devant un film ou un chantier du Direct (en revenant dans l'appli : seulement pas en plein écran)
window.VIS.ajour=AJOUR;
suivreMiseAJour(PAGE,retour=>ECRAN.pret&&!GESTE.qui&&enVitrine3()&&!STU.ouverte&&!DI.plein&&!CIL.plein
  &&!(DI.on&&CH.on&&!retour&&(CH.mode!=='direct'||CH.kVu<CH.G.length||!(CH.fiche&&['fini','enligne'].includes(CH.fiche.etat))))
  &&['#plus','#phmenu','#mmenu','#edsheet','#rpop','#travail','#liste','#voyage'].every(s=>$(s).hidden),noterEcran);
