// Le bouton Photo : capture PNG de la vue (iPhone : nouvel onglet ; ailleurs : téléchargement).
function nomFichier(){return (S.it.id+(S.cote?'-6niveaux':S.it.t==='bat'?'-niveau'+S.lvl:'')+(S.it.t==='hero'||S.it.t==='arme'?'-'+S.el:'')).replace(/[^a-z0-9._-]+/gi,'-').toLowerCase()+'.png';}
function photo(){
  if(!renderer)return;
  let fen=null;
  if(ios)fen=window.open('','_blank');
  majCam();renderer.render(scene3,cam);
  const url=cv.toDataURL('image/png');
  if(ios&&fen){
    fen.document.write('<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;background:#14171c;color:#fff;font:16px system-ui;text-align:center"><p style="padding:10px">Appui long sur l’image, puis « Enregistrer dans Photos ».</p><img style="width:100%" src="'+url+'"></body>');
    fen.document.close();
  }else{
    const a=document.createElement('a');a.href=url;a.download=nomFichier();document.body.appendChild(a);a.click();a.remove();
  }
}

