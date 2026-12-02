// Le bouton Photo : capture PNG de la vue (iPhone : nouvel onglet ; ailleurs : téléchargement).
// une scène (12-scenes.js) : « scene-<son nom>.png »
const slug=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase();
function nomFichier(){if(SC.on)return 'scene-'+(slug(sceneCourante().nom)||'atelier')+'.png';return (S.it.id+(S.cote?(S.it.ex?'-'+S.it.ex+'exemplaires':'-6niveaux'):S.it.t==='bat'?(S.it.ex?'-n'+S.lvl:'-niveau'+S.lvl):'')+(S.it.t==='hero'||S.it.t==='arme'?'-'+S.el:'')).replace(/[^a-z0-9._-]+/gi,'-').toLowerCase()+'.png';}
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

// Le menu du 📷 : enregistrer la photo, ou « Dessiner par-dessus » dans Planche (dessin/planche.html).
function ouvrirPhoto(){$('#phmenu').hidden=false;}
function fermerPhoto(){$('#phmenu').hidden=true;}
// ouvrir Planche en gardant la page d'où l'on vient (son bouton « Atelier » y ramène)
function versPlanche(suite){const de=location.pathname.split('/').pop()||'index.html';location.href='planche.html?de='+encodeURIComponent(de)+(suite||'');}
// « Dessiner par-dessus » : la vue passe à Planche par IndexedDB (base atelier-passage, la même que dans dessin/src/planche/js/03-stockage.js)
const PASSAGE={db:'atelier-passage',st:'images',k:'capture'};
function passageDeposer(v){return new Promise((res,rej)=>{const r=indexedDB.open(PASSAGE.db,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(PASSAGE.st))r.result.createObjectStore(PASSAGE.st);};r.onerror=()=>rej(r.error);
  r.onsuccess=()=>{const d=r.result;try{const tx=d.transaction(PASSAGE.st,'readwrite');tx.objectStore(PASSAGE.st).put(v,PASSAGE.k);tx.oncomplete=()=>{d.close();res();};tx.onerror=tx.onabort=()=>{d.close();rej(tx.error);};}catch(e){d.close();rej(e);}};});}
async function dessinerDessus(){
  if(!renderer)return;
  majCam();renderer.render(scene3,cam);
  const bin=atob(cv.toDataURL('image/png').split(',')[1]),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  // le héros ou le bâtiment (sans la précision entre parenthèses) et, pour un bâtiment, son niveau : Planche en fait le nom du fichier envoyé
  const it=S.it,dossier=String(it.n).replace(/\s*\(.*?\)\s*/g,' ').trim()||it.id,posture=it.t==='bat'?(S.cote?(it.ex?it.ex+'-exemplaires':'6-niveaux'):(it.ex?'n'+S.lvl:'niveau'+S.lvl)):'';
  // une scène : dossier « Scènes », posture = le nom de la scène
  const sc=SC.on&&sceneCourante(),q=sc?{nom:'Scène : '+sc.nom,dossier:'Scènes',posture:slug(sc.nom)||'scene',cle:'scene'}:{nom:it.n,dossier,posture,cle:it.id};
  try{await passageDeposer({blob:new Blob([u],{type:'image/png'}),nom:q.nom,dossier:q.dossier,posture:q.posture,cle:q.cle,quand:Date.now()});}
  catch(e){erreurs.push('Dessiner par-dessus : '+(e&&e.message||e));fermerPhoto();const m=$('#msg');m.textContent='Impossible de passer la vue à Planche sur ce navigateur.';m.style.display='block';setTimeout(()=>{m.style.display='none';},3000);return;}
  versPlanche('&calque=1');
}
$('#phferme').addEventListener('click',fermerPhoto);
$('#phfond').addEventListener('click',fermerPhoto);
$('#phsave').addEventListener('click',()=>{fermerPhoto();photo();});
$('#phdessus').addEventListener('click',()=>dessinerDessus());
