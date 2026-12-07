// « Envoyer à Frédéric » : le même chemin que le bouton « Envoyer un dessin » de l'Atelier (la page d'envoi de fichiers de GitHub).
// Planche enregistre d'abord le PNG sur le téléphone (transparent, sans les calques de référence, recadré au plus près, nommé héros_posture.png),
// puis donne le lien de la page d'envoi, déjà sur le bon dossier de dessin/images/. LIEN_DESSIN est recopié de dessin/src/js/12-plus.js par fabriquer.py.
const LIEN_DESSIN=/*@LIEN_DESSIN@*/;
// étape 9 de l'Atelier pro : les dessins arrivés dans dessin/images/ (« heros/x.png »…), recopiés par fabriquer.py ; un dessin envoyé qui y est
// se dit « Envoyé » sur la page 2D (04-page2d.js)
const IMAGES_DEPOT=new Set(/*@IMAGES@*/);
const SOUS_DOSSIERS=[['heros','Héros'],['batiments','Bâtiments'],['cartes','Cartes'],['divers','Divers']];
const NOMS_HEROS=['braise','roc','sylve','volt','ondine','zephyr'],NOMS_BATIMENTS=['cathedrale','arsenal','musee','maison','taverne','marchand','mine','elements','hall'];
// le sous-dossier proposé : d'après le héros (dossier) du dessin, sinon le dernier choisi
function dossierDevine(info){const d=slug(info.dossier),t=slug(info.titre);if(NOMS_HEROS.some(h=>d.includes(h)))return'heros';if(NOMS_BATIMENTS.some(b=>d.includes(b)))return'batiments';if(/carte|affiche/.test(d+'-'+t))return'cartes';const v=LS.get('envoiDos','divers');return SOUS_DOSSIERS.some(x=>x[0]===v)?v:'divers'}
// le PNG envoyé : transparent, sans les calques masqués ni les calques de référence, recadré au plus près du dessin (null si rien n'est dessiné)
function pngEnvoi(){const c=flatten({bg:false,envoi:true}),bb=contentBox(c.getContext('2d').getImageData(0,0,c.width,c.height));if(!bb){c.width=0;return null}const o=mk(bb.w,bb.h);o.getContext('2d').drawImage(c,-bb.x,-bb.y);c.width=0;return o}
// la fenêtre « Envoyer à Frédéric », le même chemin depuis l'éditeur et depuis la page 2D (étape 9 : le ⋯ d'un dessin) :
// o = { info (titre, dossier, posture), refs (des calques de référence visibles), png() : l'image à envoyer (ou null), marquer(dos, nom) }
async function envoyerChose(o){
  const nom=fileName(o.info)+'.png';
  const dos=await modal({title:'Envoyer à Grand Dieu tout-puissant',html:`<p>Ton dessin part en PNG transparent, recadré au plus près, sous le nom <b>${esc(nom)}</b>${o.refs?' (sans les calques de référence)':''}.</p>
  <div class="fld"><span>Ranger dans dessin/images/</span>${segH('edos',SOUS_DOSSIERS,dossierDevine(o.info),true)}</div>
  <p class="hint">1. Planche enregistre l’image sur ton téléphone (dans Téléchargements).<br>2. Tu ouvres la page d’envoi de GitHub, tu choisis cette image et tu valides.<br>Le nom vient du héros et de la posture (Infos du dessin).</p>`,
    buttons:[{label:'Annuler',value:null},{label:'Enregistrer l’image',cls:'primary',collect:m=>segVal(m,'edos')}]});
  if(!dos)return;LS.set('envoiDos',dos);
  const c=await o.png();if(!c){toast('Le dessin est vide : rien à envoyer.');return}
  const blob=await toBlob(c);c.width=0;
  // le dessin passe « À valider » (et garde le nom du fichier envoyé) ; il reste enregistré sur le téléphone
  await o.marquer(dos,nom);
  await saveFile(nom,blob);
  const url=LIEN_DESSIN+'/'+dos;
  await modal({title:'Dernière étape : la page d’envoi',html:`<p><b>${esc(nom)}</b> est dans les Téléchargements de ton téléphone.</p>
  <ol class="etapes"><li>Touche « Ouvrir la page d’envoi » (dossier <b>${esc(dos)}</b>).</li><li>Touche « choose your files » et prends <b>${esc(nom)}</b> dans Téléchargements.</li><li>En bas de la page, touche « Commit changes ».</li></ol>
  <a class="btn primary envoi" id="lienEnvoi" href="${esc(url)}" target="_blank" rel="noopener">Ouvrir la page d’envoi ↗</a>
  <p class="hint">Ensuite, dis à ton Claude ce que c’est. Le dessin reste aussi ici, sur ton téléphone.</p>`,buttons:[{label:'Fermer',cls:'primary',value:true}]});
}
async function envoyer(){
  if(!D||S.on)return;if(E.T)tCommit();
  await envoyerChose({info:D.info,refs:D.layers.some(L=>L.ref&&L.visible),png:async()=>pngEnvoi(),
    marquer:async(dos,nom)=>{const avant=D.info.statut;D.extra=extraDe(D.extra);const av=D.extra.envoi;D.info.statut='avalider';D.extra.envoi=dos+'/'+nom;renderTitle();E.unsaved=true;
      if(!await save({silent:true})){D.info.statut=avant;D.extra.envoi=av;renderTitle()}}});
}
// depuis la page 2D : le PNG est refait à partir des calques enregistrés (les mêmes règles que pngEnvoi : sans les calques masqués ni ceux de
// référence, recadré au plus près)
async function pngDepuisStock(m){
  const c=mk(m.w,m.h),g=c.getContext('2d');
  for(const k of m.calques){if(!k.visible||k.ref)continue;const bm=await toBitmap(await APP.store.blob(k.asset));g.globalAlpha=k.opacite;g.globalCompositeOperation=k.fusion;g.drawImage(bm,0,0);if(bm.close)bm.close()}
  const bb=contentBox(g.getImageData(0,0,c.width,c.height));if(!bb){c.width=0;return null}
  const o=mk(bb.w,bb.h);o.getContext('2d').drawImage(c,-bb.x,-bb.y);c.width=0;return o}
function envoyerDepuisPage(m){
  if(!APP.store||APP.store.readOnly){toast('Lecture seule.');return}
  return envoyerChose({info:m,refs:m.calques.some(c=>c.ref&&c.visible),png:()=>pngDepuisStock(m).catch(()=>null),
    marquer:async(dos,nom)=>{try{await APP.store.patch(m.id,{statut:'avalider',envoi:dos+'/'+nom,modifieLe:now(),modifiePar:APP.me||''})}catch(e){toast(errMsg(e))}}});
}
