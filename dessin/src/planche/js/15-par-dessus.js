// « Dessiner par-dessus » : le 📷 de l'Atelier a déposé sa capture dans IndexedDB (passagePrendre, 03-stockage.js) et ouvert planche.html?calque=1.
// On en fait un nouveau dessin : la capture devient un calque de référence (à moitié transparent, pas envoyé à Frédéric), en mode Transformer
// pour la placer ; après « Valider », on dessine sur « Calque 1 », au-dessus.
// étape 9 de l'Atelier pro : le même chemin pour une photo (« Nouveau dessin › Partir d'une photo », 04-page2d.js). o = { titre, dossier,
// posture, nomRef (le nom du calque de référence), projet (« p:<id> » : le dessin y est rangé), extra (04-dessins.js, extraDe) }
async function dessinDeReference(blob,o){
  if(!APP.store||APP.store.readOnly){toast('Tu n’as pas les droits pour créer un dessin ici.');return}
  let bm;try{bm=await toBitmap(blob)}catch(e){toast('Impossible de lire l’image.');return}
  // la feuille a la taille de l'image, 2048 px au plus de côté
  const k=Math.min(1,2048/Math.max(bm.width,bm.height)),W=Math.max(16,Math.round(bm.width*k)),Hh=Math.max(16,Math.round(bm.height*k));
  if(D)freeDoc();
  const d={id:uid(),W,H:Hh,bg:okHex(o.fond)?o.fond:null,info:{titre:String(o.titre||'Dessin').slice(0,60),dossier:String(o.dossier||'').slice(0,40),posture:String(o.posture||'').slice(0,40),statut:'brouillon',note:''},extra:extraDe(o.extra),layers:[],version:0,created:0,auteur:'',known:new Set(),nameN:1};
  D=d;P2.cur=d.id;if(o.projet&&o.projet.startsWith('p:'))basculerProjet2(o.projet.slice(2),'d:'+d.id,d.info.titre,true);
  const R=makeLayer('Référence : '+String(o.nomRef||'image').slice(0,40));R.ref=true;R.opacity=.5;R.ctx.imageSmoothingQuality='high';R.ctx.drawImage(bm,0,0,W,Hh);if(bm.close)bm.close();
  d.layers.push(R,makeLayer('Calque 1'));
  showView('ed');setupDoc(d);$('#busy').hidden=false;$('#busy').textContent='Préparation…';
  E.unsaved=true;await save({silent:true});
  if(D!==d)return;$('#busy').hidden=true;
  // (une feuille guide du Studio : elle est déjà à sa place, on dessine tout de suite sur « Calque 1 », la symétrie réglée pour la vue)
  if(o.sansPlacer){D.active=d.layers[1];renderLayers();if(o.sym!==undefined){E.opts.sym=!!o.sym;LS.set('opts',E.opts);ovDirty=true;req()}toast(String(o.mot||'Dessine sur la feuille guide.'),4500);return}
  D.active=R;D.apresT=d.layers[1];renderLayers();setTool('transform');
  toast('Place la référence (glisser, coins, poignée ronde), puis Valider.',4500);
}
async function parDessus(){
  let v=null;try{v=await passagePrendre()}catch(e){}
  if(!v||!v.blob){toast('Aucune capture reçue de l’Atelier.');return}
  // (étape 9) une fiche de l'Atelier (« fiche-… », dessin/src/js/12-nouveau.js) est une photo, pas un modèle 3D ; la vue d'un modèle garde
  // son île (?de=…), sa clé et son nom ; le nom, le projet et la catégorie choisis dans « Nouveau dessin » (04-page2d.js, attente2), s'il y en a
  // le Studio de l'Atelier (étape Concept) : une feuille guide (face, profil ou dos), le dessin reste lié à la création
  if(v.studio&&typeof v.studio==='object'){const s=v.studio,n=String(s.nom||v.nom||'Création').slice(0,40),vn=String(s.vueNom||s.vue||'');
    await dessinDeReference(v.blob,{titre:'Concept · '+n+' · '+vn,dossier:n,posture:String(s.vue||''),nomRef:'feuille guide ('+vn.toLowerCase()+')',projet:'',fond:'#ffffff',sansPlacer:true,sym:s.vue!=='profil',
      mot:s.vue==='profil'?'Dessine le profil sur la feuille guide. « ‹ Terminé » puis l’onglet Studio pour revenir.':'Symétrie allumée : dessine un côté, l’autre suit. « ‹ Terminé » puis l’onglet Studio pour revenir.',extra:{categorie:'',origine:'app',studio:{id:String(s.id),vue:String(s.vue)}}});return}
  const nom=String(v.nom||'Modèle').slice(0,40),photo=String(v.cle||'').startsWith('fiche-'),a=attente2();
  await dessinDeReference(v.blob,{titre:a?a.titre:'Par-dessus : '+nom,dossier:a?a.dossier:String(v.dossier||nom),posture:a?a.posture:String(v.posture||'par-dessus'),nomRef:nom,projet:a?String(a.projet||''):'',
    extra:{categorie:a?a.categorie:'',origine:photo?'main':'app',dessus:photo?null:{page:DE,cle:String(v.cle||''),nom}}});
}
// pour dessin/test.js : l'état de Planche, lu sans rien changer
window.PLANCHE={
  get pret(){return APP.loaded},
  etat(){const remplis=L=>{const d=L.ctx.getImageData(0,0,D.W,D.H).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n};
    return{vue:$('#ed').hidden?'galerie':'editeur',outil:E.tool,transforme:!!E.T,nonEnregistre:E.unsaved,annulables:H.i,dessins:APP.items.length,persistDemande:APP.persistDemande,
      dessin:D?{id:D.id,W:D.W,H:D.H,titre:D.info.titre,dossier:D.info.dossier,posture:D.info.posture,statut:D.info.statut,calques:D.layers.map(L=>({nom:L.name,ref:!!L.ref,visible:L.visible,actif:L===D.active,remplis:remplis(L)}))}:null}}
};
