// Le panneau « Plus » (monte du bas) : en haut, les modes (🎬 scène, ⇆ comparer, 🛠 retoucher, ✏︎ dessiner) et « ajouter à la scène » ;
// puis recentrer, retoucher le modèle (12-retouche.js), animation, repère, emprise, infos, dessiner (Planche), envoyer un dessin, comment ça marche.
// LIEN_DESSIN est aussi recopié dans Planche (bouton « Envoyer à Frédéric ») par fabriquer.py : garder cette ligne telle quelle.
const LIEN_DESSIN='https://github.com/24hpj7ngmc-sketch/Abtest/upload/main/dessin/images';
function ouvrirPlus(){$('#plus').hidden=false;majPlus();}
function fermerPlus(){$('#plus').hidden=true;}
// le sens du modèle : de quel côté est sa façade ou son avant
function sens(it){return it.t==='bat'?'porte et façade côté +Z':(it.az===205||it.az===60)?'l’avant regarde vers −Z':'l’avant regarde vers +Z';}
function majPlus(){
  const c=$('#pcorps');if(!c||$('#plus').hidden||!S.it)return;
  const st=c.scrollTop;c.innerHTML='';const it=S.it;
  // d'où vient ce modèle : son parcours (12-origine.js)
  c.appendChild(blocParcours(parcoursModele(it),'mmparcours'));
  // les modes, en grandes tuiles
  const md=cree('div','modes');
  const tuileM=(t,s,fn,id)=>{const b=bouton('',false,fn);b.appendChild(cree('b','',t));b.appendChild(cree('span','',s));if(id)b.id=id;md.appendChild(b);};
  tuileM('🎬 Scène','plusieurs modèles',()=>entrerScene(),'pscene');
  tuileM('⇆ Comparer','avant · pendant · après',()=>entrerComparer(),'pcomparer');
  c.appendChild(md);
  c.appendChild(bouton('🎬 Ajouter ce modèle à la scène',false,()=>{fermerPlus();ajouterAScene(it,{lvl:S.lvl,el:S.el,arme:S.arme,sel:S.sel});}));
  c.appendChild(bouton('Recentrer la vue',false,()=>{recentrerVue();fermerPlus();}));
  // ajouter le modèle à un projet (11-options.js)
  {const b=bouton('Ajouter au projet…',false,()=>{fermerPlus();ajouterAuProjet(refM(it),it.n);});b.id='pprojet';c.appendChild(b);}
  {const b=bouton('🛠 Retoucher ce modèle (pièces et points)',false,()=>entrerRetouche());b.id='bretouche';b.disabled=!renderer||!!(sceneInfo&&sceneInfo.erreur);c.appendChild(b);}
  // un modèle que le dessinateur propose de changer : comparer avec la version du jeu
  let kp=null;try{kp=cleModele(it);}catch(e){}
  if(kp&&PROP.has(kp)&&typeof MODELS_JEU!=='undefined'&&MODELS_JEU[kp])
    c.appendChild(bouton(S.jeu?'Voir : la version du jeu (toucher pour la proposition ✏️)':'Voir : la proposition ✏️ (toucher pour la version du jeu)',!S.jeu,()=>{S.jeu=!S.jeu;afficher(it,{recentrer:false,nohash:true});majPlus();}));
  c.appendChild(bouton('Animation : '+(S.anim?'oui':'non'),S.anim,()=>{S.anim=!S.anim;markDirty();majPlus();majRail();}));
  c.appendChild(bouton('Repère 1,70 m : '+(S.ref?'oui':'non'),S.ref,()=>{S.ref=!S.ref;afficher(it,{recentrer:false,nohash:true});}));
  if(it.r)c.appendChild(bouton('Emprise au sol : '+(S.emp?'oui':'non'),S.emp,()=>{S.emp=!S.emp;afficher(it,{recentrer:false,nohash:true});}));
  const inf=document.createElement('div');inf.className='infos';
  inf.innerHTML='<b>Infos</b>';
  const l=document.createElement('div');l.textContent=(S.stats||'')+(it.info?'\n'+it.info:'')+'\nSens : '+sens(it)+'\nGroupe : '+it.groupe+(typeof PROPOS_ERR!=='undefined'&&PROPOS_ERR.length?'\nPropositions en erreur : '+PROPOS_ERR.join(' · '):'')+(sceneInfo&&sceneInfo.retouche?'\nRetouches : '+{local:'les tiennes, gardées sur ce téléphone (🛠)',depot:'celles que tu as envoyées (🛠)',ancien:'anciennes, plus appliquées (le modèle a changé)'}[sceneInfo.retouche]:'');inf.appendChild(l);
  c.appendChild(inf);
  if(SUPPR.size)c.appendChild(bouton('🗑 Modèles supprimés ('+SUPPR.size+')',false,ouvrirSupprimes));
  c.appendChild(bouton('✏︎ Dessiner (Planche, dessin 2D)',false,()=>versPlanche()));
  const a=document.createElement('a');a.className='lien';a.href=LIEN_DESSIN;a.target='_blank';a.rel='noopener';a.innerHTML='<span>Envoyer un dessin</span><span>&#8599;</span>';
  c.appendChild(a);
  const m=document.createElement('div');m.className='mode';
  m.innerHTML='<b>Comment ça marche</b><ol><li>Dessine sur papier, ou dans Planche (bouton ✏︎ : tes dessins restent sur le téléphone).</li><li>Envoie la photo (Envoyer un dessin) ou, dans Planche, « Envoyer à Frédéric », et dis à ton Claude quoi en faire.</li><li>Il fabrique le modèle 3D en code. Tu le vois ici dès qu’il l’a publié. Il n’entre dans le jeu que si Frédéric le décide.</li></ol>';
  c.appendChild(m);
  c.scrollTop=st;
}
$('#bplus').addEventListener('click',ouvrirPlus);
$('#bdessin').addEventListener('click',()=>versPlanche());
$('#pferme').addEventListener('click',fermerPlus);
$('#pfond').addEventListener('click',fermerPlus);
