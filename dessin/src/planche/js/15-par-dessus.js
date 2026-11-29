// « Dessiner par-dessus » : le 📷 de l'Atelier a déposé sa capture dans IndexedDB (passagePrendre, 03-stockage.js) et ouvert planche.html?calque=1.
// On en fait un nouveau dessin : la capture devient un calque de référence (à moitié transparent, pas envoyé à Frédéric), en mode Transformer
// pour la placer ; après « Valider », on dessine sur « Calque 1 », au-dessus.
async function parDessus(){
  let v=null;try{v=await passagePrendre()}catch(e){}
  if(!v||!v.blob){toast('Aucune capture reçue de l’Atelier.');return}
  let bm;try{bm=await toBitmap(v.blob)}catch(e){toast('Impossible de lire la capture.');return}
  // la feuille a la taille de la capture, 2048 px au plus de côté
  const k=Math.min(1,2048/Math.max(bm.width,bm.height)),W=Math.max(16,Math.round(bm.width*k)),Hh=Math.max(16,Math.round(bm.height*k)),nom=String(v.nom||'Modèle').slice(0,40);
  if(D)freeDoc();
  const d={id:uid(),W,H:Hh,bg:null,info:{titre:('Par-dessus : '+nom).slice(0,60),dossier:String(v.dossier||nom).slice(0,40),posture:String(v.posture||'par-dessus').slice(0,40),statut:'brouillon',note:''},layers:[],version:0,created:0,auteur:'',known:new Set(),nameN:1};
  D=d;const R=makeLayer('Référence : '+nom);R.ref=true;R.opacity=.5;R.ctx.imageSmoothingQuality='high';R.ctx.drawImage(bm,0,0,W,Hh);if(bm.close)bm.close();
  d.layers.push(R,makeLayer('Calque 1'));
  showView('ed');setupDoc(d);$('#busy').hidden=false;$('#busy').textContent='Préparation…';
  E.unsaved=true;await save({silent:true});
  if(D!==d)return;$('#busy').hidden=true;
  D.active=R;D.apresT=d.layers[1];renderLayers();setTool('transform');
  toast('Place la référence (glisser, coins, poignée ronde), puis Valider.',4500);
}
// pour dessin/test.js : l'état de Planche, lu sans rien changer
window.PLANCHE={
  get pret(){return APP.loaded},
  etat(){const remplis=L=>{const d=L.ctx.getImageData(0,0,D.W,D.H).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n};
    return{vue:$('#ed').hidden?'galerie':'editeur',outil:E.tool,transforme:!!E.T,nonEnregistre:E.unsaved,annulables:H.i,dessins:APP.items.length,persistDemande:APP.persistDemande,
      dessin:D?{id:D.id,W:D.W,H:D.H,titre:D.info.titre,dossier:D.info.dossier,posture:D.info.posture,statut:D.info.statut,calques:D.layers.map(L=>({nom:L.name,ref:!!L.ref,visible:L.visible,actif:L===D.active,remplis:remplis(L)}))}:null}}
};
